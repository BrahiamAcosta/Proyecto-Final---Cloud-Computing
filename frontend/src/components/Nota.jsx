import { useState } from "react";
import { fechaLarga } from "../utils/libro.js";

export default function Nota({ nota, onEditar, onEliminar }) {
  const [editando, setEditando] = useState(false);
  const [texto, setTexto] = useState(nota.texto);
  const [guardando, setGuardando] = useState(false);

  async function guardar(e) {
    e.preventDefault();
    if (!texto.trim()) return;
    setGuardando(true);
    const guardada = await onEditar(nota.id, texto.trim());
    setGuardando(false);
    if (guardada) setEditando(false);
  }

  function cancelar() {
    setTexto(nota.texto);
    setEditando(false);
  }

  function eliminar() {
    if (window.confirm("¿Eliminar esta nota? Esta acción no se puede deshacer.")) {
      onEliminar(nota.id);
    }
  }

  if (editando) {
    return (
      <li className="nota">
        <form onSubmit={guardar} className="nota__edicion">
          <label htmlFor={`nota-${nota.id}`} className="visualmente-oculto">
            Editar nota
          </label>
          <textarea
            id={`nota-${nota.id}`}
            className="campo"
            rows={4}
            maxLength={2000}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
          <div className="nota__acciones">
            <button
              type="submit"
              className="boton boton--primario"
              disabled={guardando || !texto.trim()}
            >
              {guardando ? "Guardando…" : "Guardar cambios"}
            </button>
            <button type="button" className="boton boton--secundario" onClick={cancelar}>
              Cancelar
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="nota">
      <p className="nota__texto">{nota.texto}</p>
      <div className="nota__pie">
        <time dateTime={nota.fecha}>
          {fechaLarga(nota.fecha)}
          {nota.editada ? " (editada)" : ""}
        </time>
        <button type="button" className="enlace" onClick={() => setEditando(true)}>
          Editar
        </button>
        <button type="button" className="enlace enlace--peligro" onClick={eliminar}>
          Eliminar
        </button>
      </div>
    </li>
  );
}
