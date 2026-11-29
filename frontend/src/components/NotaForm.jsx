import { useState } from "react";

// onGuardar debe devolver true si la nota se guardó, para limpiar el campo
export default function NotaForm({ onGuardar }) {
  const [texto, setTexto] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    if (!texto.trim()) return;
    setGuardando(true);
    const guardada = await onGuardar(texto.trim());
    setGuardando(false);
    if (guardada) setTexto("");
  }

  return (
    <form className="nota-form" onSubmit={enviar}>
      <label htmlFor="nota-nueva" className="campo__etiqueta">
        Nueva nota
      </label>
      <textarea
        id="nota-nueva"
        className="campo"
        rows={4}
        maxLength={2000}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Una idea, una cita o lo que sentiste al leerlo"
      />
      <button
        type="submit"
        className="boton boton--primario"
        disabled={guardando || !texto.trim()}
      >
        {guardando ? "Guardando…" : "Guardar nota"}
      </button>
    </form>
  );
}
