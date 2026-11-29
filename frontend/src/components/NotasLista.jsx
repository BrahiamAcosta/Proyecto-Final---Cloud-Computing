import Nota from "./Nota.jsx";

export default function NotasLista({ notas = [], onEditar, onEliminar }) {
  if (notas.length === 0) {
    return <p className="vacio">Aún no hay notas. Escribe la primera aquí abajo.</p>;
  }
  return (
    <ul className="notas__lista">
      {notas.map((nota) => (
        <Nota key={nota.id} nota={nota} onEditar={onEditar} onEliminar={onEliminar} />
      ))}
    </ul>
  );
}
