import { Link } from "react-router-dom";

export default function Header() {
  return (
    <header className="cabecera">
      <div className="contenedor cabecera__interior">
        <Link to="/" className="cabecera__marca">
          Biblioteca
        </Link>
        <Link to="/libros/nuevo" className="boton boton--primario">
          Agregar libro
        </Link>
      </div>
    </header>
  );
}
