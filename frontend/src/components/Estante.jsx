import Lomo from "./Lomo.jsx";

export default function Estante({ libros }) {
  return (
    <ul className="estante">
      {libros.map((libro) => (
        <Lomo key={libro.id} libro={libro} />
      ))}
    </ul>
  );
}
