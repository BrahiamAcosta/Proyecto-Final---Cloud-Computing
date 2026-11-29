import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listarLibros } from "../services/librosService.js";
import { plural } from "../utils/libro.js";
import BarraBusqueda from "../components/BarraBusqueda.jsx";
import Estante from "../components/Estante.jsx";
import Mensaje from "../components/Mensaje.jsx";

export default function BibliotecaPage() {
  const [libros, setLibros] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [soloFavoritos, setSoloFavoritos] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    setCargando(true);

    // Debounce
    const espera = setTimeout(
      () => {
        listarLibros({ q: busqueda.trim(), soloFavoritos })
          .then((respuesta) => {
            if (!activo) return;
            setLibros(respuesta.libros);
            setError("");
          })
          .catch((e) => activo && setError(e.message))
          .finally(() => activo && setCargando(false));
      },
      busqueda ? 300 : 0,
    );

    return () => {
      activo = false;
      clearTimeout(espera);
    };
  }, [busqueda, soloFavoritos]);

  const hayFiltros = busqueda.trim() !== "" || soloFavoritos;
  const favoritos = libros.filter((l) => l.favorito).length;
  const resumen =
    cargando && libros.length === 0
      ? ""
      : hayFiltros
        ? plural(libros.length, "resultado", "resultados")
        : `${plural(libros.length, "libro leído", "libros leídos")}, ${plural(
            favoritos,
            "favorito",
            "favoritos",
          )}`;

  return (
    <section className="biblioteca">
      <div className="biblioteca__encabezado">
        <h1>Mi biblioteca</h1>
        <p className="biblioteca__resumen" aria-live="polite">
          {resumen}
        </p>
      </div>

      <BarraBusqueda
        busqueda={busqueda}
        onBusqueda={setBusqueda}
        soloFavoritos={soloFavoritos}
        onSoloFavoritos={setSoloFavoritos}
      />

      {error && <Mensaje tipo="error">{error}</Mensaje>}
      {cargando && libros.length === 0 && !error && (
        <Mensaje>Cargando tu biblioteca…</Mensaje>
      )}

      {libros.length > 0 && <Estante libros={libros} />}

      {!cargando && !error && libros.length === 0 && (
        <div className="vacio">
          {hayFiltros ? (
            <p>
              No encontramos libros con esos filtros. Cambia la búsqueda o
              muestra todos.
            </p>
          ) : (
            <>
              <p>
                Tu biblioteca está vacía. Agrega el primer libro que hayas
                leído.
              </p>
              <Link to="/libros/nuevo" className="boton boton--primario">
                Agregar libro
              </Link>
            </>
          )}
        </div>
      )}
    </section>
  );
}
