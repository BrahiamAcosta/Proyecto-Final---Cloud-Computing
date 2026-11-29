import { tonoDe } from "../utils/libro.js";

export default function Portada({ libro }) {
  return (
    <div className="portada" data-tono={tonoDe(libro.id)} aria-hidden="true">
      <span className="portada__titulo">{libro.titulo}</span>
      <span className="portada__autor">{libro.autor}</span>
    </div>
  );
}
