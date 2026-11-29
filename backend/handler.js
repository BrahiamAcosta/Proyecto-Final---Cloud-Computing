"use strict";

const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
  ScanCommand,
  UpdateCommand,
  DeleteCommand,
} = require("@aws-sdk/lib-dynamodb");
const { randomUUID } = require("crypto");

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}), {
  marshallOptions: { removeUndefinedValues: true },
});
const TABLA = process.env.LIBROS_TABLE;
const EXISTE = "attribute_exists(id)";

// ---------- utilidades ----------
const responder = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

const leerBody = (event) => {
  try {
    return event.body ? JSON.parse(event.body) : null;
  } catch {
    return null;
  }
};

const idValido = (valor) =>
  typeof valor === "string" && /^[\w-]{8,64}$/.test(valor);

// Quita los campos auxiliares de búsqueda antes de responder
const publico = ({ tituloLower, autorLower, ...resto }) => resto;

const texto = (valor, max) => {
  if (typeof valor !== "string") return undefined;
  return valor.trim().slice(0, max) || undefined;
};

// undefined si no viene, NaN si viene pero no es válido
const numero = (valor, min, max) => {
  if (valor === undefined || valor === null || valor === "") return undefined;
  return Number.isInteger(valor) && valor >= min && valor <= max ? valor : NaN;
};

const ahora = () => new Date().toISOString();
const nuevaNota = (contenido) => ({
  id: randomUUID(),
  texto: contenido,
  fecha: ahora(),
});

// Valida y normaliza los datos de un libro (sirve para crear y para editar)
function validarLibro(body) {
  if (!body || typeof body !== "object") {
    return { error: "El cuerpo debe ser JSON válido" };
  }
  const titulo = texto(body.titulo, 200);
  const autor = texto(body.autor, 120);
  if (!titulo || !autor)
    return { error: "El título y el autor son obligatorios" };

  const numeros = {
    anio: numero(body.anio, 0, 2100),
    paginas: numero(body.paginas, 1, 20000),
    calificacion: numero(body.calificacion, 0, 5),
  };
  for (const [campo, valor] of Object.entries(numeros)) {
    if (Number.isNaN(valor)) return { error: `El campo ${campo} no es válido` };
  }

  let fechaLectura;
  if (body.fechaLectura) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(body.fechaLectura)) {
      return { error: "fechaLectura debe tener el formato AAAA-MM-DD" };
    }
    fechaLectura = body.fechaLectura;
  }

  return {
    datos: {
      titulo,
      autor,
      genero: texto(body.genero, 60),
      ...numeros,
      fechaLectura,
      tituloLower: titulo.toLowerCase(),
      autorLower: autor.toLowerCase(),
    },
  };
}

const obtener = async (id) =>
  (await db.send(new GetCommand({ TableName: TABLA, Key: { id } }))).Item;

const guardarNotas = async (id, notas) => {
  const { Attributes } = await db.send(
    new UpdateCommand({
      TableName: TABLA,
      Key: { id },
      UpdateExpression: "SET notas = :n, actualizado = :f",
      ConditionExpression: EXISTE,
      ExpressionAttributeValues: { ":n": notas, ":f": ahora() },
      ReturnValues: "ALL_NEW",
    }),
  );
  return Attributes;
};

// Valida el id de la ruta y captura errores
const manejar = (fn) => async (event) => {
  try {
    const id = event?.pathParameters?.id;
    if (id !== undefined && !idValido(id)) {
      return responder(400, { error: "Identificador de libro inválido" });
    }
    return await fn(event);
  } catch (error) {
    if (error.name === "ConditionalCheckFailedException") {
      return responder(404, { error: "Libro no encontrado" });
    }
    console.error("Error no controlado:", error);
    return responder(500, { error: "Error interno del servidor" });
  }
};

// ---------- libros ----------
module.exports.listarLibros = manejar(async (event) => {
  const params = event.queryStringParameters || {};
  const q = (params.q || "").trim().toLowerCase();
  const soloFavoritos = params.favoritos === "true";

  const filtros = [];
  const valores = {};
  if (q) {
    filtros.push("(contains(tituloLower, :q) OR contains(autorLower, :q))");
    valores[":q"] = q;
  }
  if (soloFavoritos) {
    filtros.push("favorito = :v");
    valores[":v"] = true;
  }

  const consulta = { TableName: TABLA };
  if (filtros.length) {
    consulta.FilterExpression = filtros.join(" AND ");
    consulta.ExpressionAttributeValues = valores;
  }

  const libros = [];
  let ultimaClave;
  do {
    const { Items = [], LastEvaluatedKey } = await db.send(
      new ScanCommand({ ...consulta, ExclusiveStartKey: ultimaClave }),
    );
    libros.push(...Items);
    ultimaClave = LastEvaluatedKey;
  } while (ultimaClave);

  libros.sort((a, b) => a.titulo.localeCompare(b.titulo, "es"));
  return responder(200, { total: libros.length, libros: libros.map(publico) });
});

module.exports.obtenerLibro = manejar(async (event) => {
  const libro = await obtener(event.pathParameters.id);
  if (!libro) return responder(404, { error: "Libro no encontrado" });
  return responder(200, publico(libro));
});

module.exports.crearLibro = manejar(async (event) => {
  const body = leerBody(event);
  const { datos, error } = validarLibro(body);
  if (error) return responder(400, { error });

  const notaInicial = texto(body.nota, 2000);
  const marca = ahora();
  const libro = {
    id: randomUUID(),
    ...datos,
    favorito: false,
    notas: notaInicial ? [nuevaNota(notaInicial)] : [],
    creado: marca,
    actualizado: marca,
  };

  await db.send(
    new PutCommand({
      TableName: TABLA,
      Item: libro,
      ConditionExpression: "attribute_not_exists(id)",
    }),
  );
  return responder(201, publico(libro));
});

// PUT: reemplaza la información del libro; conserva favorito y notas
module.exports.actualizarLibro = manejar(async (event) => {
  const { datos, error } = validarLibro(leerBody(event));
  if (error) return responder(400, { error });

  const existente = await obtener(event.pathParameters.id);
  if (!existente) return responder(404, { error: "Libro no encontrado" });

  const libro = {
    id: existente.id,
    ...datos,
    favorito: existente.favorito === true,
    notas: existente.notas || [],
    creado: existente.creado,
    actualizado: ahora(),
  };

  await db.send(
    new PutCommand({
      TableName: TABLA,
      Item: libro,
      ConditionExpression: EXISTE,
    }),
  );
  return responder(200, publico(libro));
});

module.exports.marcarFavorito = manejar(async (event) => {
  const body = leerBody(event);
  if (!body || typeof body.favorito !== "boolean") {
    return responder(400, { error: "Se requiere favorito (true o false)" });
  }

  const { Attributes } = await db.send(
    new UpdateCommand({
      TableName: TABLA,
      Key: { id: event.pathParameters.id },
      UpdateExpression: "SET favorito = :f, actualizado = :a",
      ConditionExpression: EXISTE,
      ExpressionAttributeValues: { ":f": body.favorito, ":a": ahora() },
      ReturnValues: "ALL_NEW",
    }),
  );
  return responder(200, publico(Attributes));
});

module.exports.eliminarLibro = manejar(async (event) => {
  await db.send(
    new DeleteCommand({
      TableName: TABLA,
      Key: { id: event.pathParameters.id },
      ConditionExpression: EXISTE,
    }),
  );
  return responder(200, { mensaje: "Libro eliminado" });
});

// ---------- notas de lectura ----------
module.exports.agregarNota = manejar(async (event) => {
  const contenido = texto(leerBody(event)?.texto, 2000);
  if (!contenido)
    return responder(400, { error: "La nota no puede estar vacía" });

  const { Attributes } = await db.send(
    new UpdateCommand({
      TableName: TABLA,
      Key: { id: event.pathParameters.id },
      UpdateExpression:
        "SET notas = list_append(if_not_exists(notas, :vacia), :nueva), actualizado = :f",
      ConditionExpression: EXISTE,
      ExpressionAttributeValues: {
        ":vacia": [],
        ":nueva": [nuevaNota(contenido)],
        ":f": ahora(),
      },
      ReturnValues: "ALL_NEW",
    }),
  );
  return responder(201, publico(Attributes));
});

module.exports.editarNota = manejar(async (event) => {
  const { id, notaId } = event.pathParameters;
  const contenido = texto(leerBody(event)?.texto, 2000);
  if (!contenido)
    return responder(400, { error: "La nota no puede estar vacía" });

  const libro = await obtener(id);
  if (!libro) return responder(404, { error: "Libro no encontrado" });

  const notas = libro.notas || [];
  if (!notas.some((n) => n.id === notaId)) {
    return responder(404, { error: "Nota no encontrada" });
  }
  const nuevas = notas.map((n) =>
    n.id === notaId ? { ...n, texto: contenido, editada: ahora() } : n,
  );
  return responder(200, publico(await guardarNotas(id, nuevas)));
});

module.exports.eliminarNota = manejar(async (event) => {
  const { id, notaId } = event.pathParameters;

  const libro = await obtener(id);
  if (!libro) return responder(404, { error: "Libro no encontrado" });

  const notas = libro.notas || [];
  const nuevas = notas.filter((n) => n.id !== notaId);
  if (nuevas.length === notas.length) {
    return responder(404, { error: "Nota no encontrada" });
  }
  return responder(200, publico(await guardarNotas(id, nuevas)));
});
