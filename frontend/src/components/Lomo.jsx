import { Link } from "react-router-dom";
import { dimensionesLomo } from "../utils/libro.js";

// Un libro de pie en el estante: el ancho refleja las páginas y la cinta dorada marca un favorito
export default function Lomo({ libro }) {
  const { ancho, alto, tono } = dimensionesLomo(libro);
  const descripcion = `${libro.titulo}, de ${libro.autor}${
    libro.favorito ? ", favorito" : ""
  }`;

  return (
    <li className="estante__casilla">
      <Link
        to={`/libros/${libro.id}`}
        className="lomo"
        data-tono={tono}
        style={{ "--ancho": `${ancho}px`, "--alto": `${alto}px` }}
        aria-label={descripcion}
        title={`${libro.titulo} – ${libro.autor}`}
      >
        {libro.favorito && <span className="lomo__cinta" aria-hidden="true" />}
        <span className="lomo__titulo">{libro.titulo}</span>
      </Link>
    </li>
  );
}
