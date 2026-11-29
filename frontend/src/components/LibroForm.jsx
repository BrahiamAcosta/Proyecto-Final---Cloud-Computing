import { useState } from "react";
import CalificacionInput from "./CalificacionInput.jsx";

const VACIO = {
  titulo: "",
  autor: "",
  genero: "",
  anio: "",
  paginas: "",
  fechaLectura: "",
  calificacion: 0,
  nota: "",
};

const aEstado = (libro) =>
  libro
    ? {
        titulo: libro.titulo,
        autor: libro.autor,
        genero: libro.genero ?? "",
        anio: libro.anio ?? "",
        paginas: libro.paginas ?? "",
        fechaLectura: libro.fechaLectura ?? "",
        calificacion: libro.calificacion ?? 0,
        nota: "",
      }
    : VACIO;

const entero = (valor) => (valor === "" ? undefined : Number(valor));

export default function LibroForm({ inicial, conNota, textoBoton, guardando, onGuardar, onCancelar }) {
  const [campos, setCampos] = useState(() => aEstado(inicial));

  const cambiar = (nombre) => (e) =>
    setCampos((previo) => ({ ...previo, [nombre]: e.target.value }));

  function enviar(e) {
    e.preventDefault();
    onGuardar({
      titulo: campos.titulo.trim(),
      autor: campos.autor.trim(),
      genero: campos.genero.trim() || undefined,
      anio: entero(campos.anio),
      paginas: entero(campos.paginas),
      fechaLectura: campos.fechaLectura || undefined,
      calificacion: campos.calificacion || undefined,
      nota: conNota ? campos.nota.trim() || undefined : undefined,
    });
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <div>
        <label htmlFor="titulo" className="campo__etiqueta">Título</label>
        <input id="titulo" className="campo" required maxLength={200} value={campos.titulo} onChange={cambiar("titulo")} />
      </div>

      <div>
        <label htmlFor="autor" className="campo__etiqueta">Autor</label>
        <input id="autor" className="campo" required maxLength={120} value={campos.autor} onChange={cambiar("autor")} />
      </div>

      <div className="formulario__fila">
        <div>
          <label htmlFor="genero" className="campo__etiqueta">Género</label>
          <input id="genero" className="campo" maxLength={60} value={campos.genero} onChange={cambiar("genero")} />
        </div>
        <div>
          <label htmlFor="anio" className="campo__etiqueta">Año de publicación</label>
          <input id="anio" type="number" min="0" max="2100" className="campo" value={campos.anio} onChange={cambiar("anio")} />
        </div>
        <div>
          <label htmlFor="paginas" className="campo__etiqueta">Páginas</label>
          <input id="paginas" type="number" min="1" max="20000" className="campo" value={campos.paginas} onChange={cambiar("paginas")} />
        </div>
      </div>

      <div className="formulario__fila">
        <div>
          <label htmlFor="fechaLectura" className="campo__etiqueta">Fecha en que lo terminaste</label>
          <input id="fechaLectura" type="date" className="campo" value={campos.fechaLectura} onChange={cambiar("fechaLectura")} />
        </div>
        <div>
          <span className="campo__etiqueta">Calificación</span>
          <CalificacionInput
            valor={campos.calificacion}
            onCambio={(n) => setCampos((previo) => ({ ...previo, calificacion: n }))}
          />
        </div>
      </div>

      {conNota && (
        <div>
          <label htmlFor="nota" className="campo__etiqueta">Nota de lectura (opcional)</label>
          <textarea id="nota" className="campo" rows={4} maxLength={2000} value={campos.nota} onChange={cambiar("nota")} placeholder="Una idea, una cita o lo que sentiste al leerlo" />
        </div>
      )}

      <div className="formulario__acciones">
        <button type="submit" className="boton boton--primario" disabled={guardando}>
          {guardando ? "Guardando…" : textoBoton}
        </button>
        <button type="button" className="boton boton--secundario" onClick={onCancelar} disabled={guardando}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
