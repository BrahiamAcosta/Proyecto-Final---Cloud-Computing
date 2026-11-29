const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

async function solicitar(ruta, { method = "GET", body } = {}) {
  if (!API_URL) {
    throw new Error(
      "Falta la variable VITE_API_URL. Créala en el archivo .env y reinicia Vite.",
    );
  }

  let respuesta;
  try {
    respuesta = await fetch(API_URL + ruta, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      "No pudimos conectar con el servidor. Revisa tu conexión y la URL de la API.",
    );
  }

  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok)
    throw new Error(datos.error || `Error ${respuesta.status}`);
  return datos;
}

// ---------- libros ----------
export function listarLibros({ q = "", soloFavoritos = false } = {}) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (soloFavoritos) params.set("favoritos", "true");
  const consulta = params.toString();
  return solicitar("/libros" + (consulta ? `?${consulta}` : ""));
}

export const obtenerLibro = (id) => solicitar(`/libros/${id}`);

export const crearLibro = (datos) =>
  solicitar("/libros", { method: "POST", body: datos });

export const actualizarLibro = (id, datos) =>
  solicitar(`/libros/${id}`, { method: "PUT", body: datos });

export const marcarFavorito = (id, favorito) =>
  solicitar(`/libros/${id}/favorito`, { method: "PATCH", body: { favorito } });

export const eliminarLibro = (id) =>
  solicitar(`/libros/${id}`, { method: "DELETE" });

// ---------- notas de lectura ----------
export const agregarNota = (id, texto) =>
  solicitar(`/libros/${id}/notas`, { method: "POST", body: { texto } });

export const editarNota = (id, notaId, texto) =>
  solicitar(`/libros/${id}/notas/${notaId}`, {
    method: "PUT",
    body: { texto },
  });

export const eliminarNota = (id, notaId) =>
  solicitar(`/libros/${id}/notas/${notaId}`, { method: "DELETE" });
