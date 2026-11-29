import { Link } from "react-router-dom";

export default function NoEncontradaPage() {
  return (
    <section className="vacio">
      <h1>Esta página no existe</h1>
      <p>Revisa la dirección o vuelve a tu biblioteca.</p>
      <Link to="/" className="boton boton--primario">Ir a mi biblioteca</Link>
    </section>
  );
}
