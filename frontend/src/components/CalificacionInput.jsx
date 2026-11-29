export default function CalificacionInput({ valor, onCambio }) {
  return (
    <div className="estrellas" role="group" aria-label="Calificación">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className="estrellas__boton"
          aria-pressed={valor === n}
          aria-label={`${n} ${n === 1 ? "estrella" : "estrellas"}`}
          onClick={() => onCambio(valor === n ? 0 : n)}
        >
          {n <= valor ? "★" : "☆"}
        </button>
      ))}
    </div>
  );
}
