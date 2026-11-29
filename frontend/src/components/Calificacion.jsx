export default function Calificacion({ valor = 0 }) {
  if (!valor) {
    return <span className="calificacion calificacion--vacia">Sin calificar</span>;
  }
  return (
    <span
      className="calificacion"
      role="img"
      aria-label={`Calificación: ${valor} de 5`}
    >
      {"★".repeat(valor)}
      {"☆".repeat(5 - valor)}
    </span>
  );
}
