import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  obtenerLibro,
  marcarFavorito,
  eliminarLibro,
  agregarNota,
  editarNota,
  eliminarNota,
} from "../services/librosService.js";
import { fechaLarga } from "../utils/libro.js";
import Portada from "../components/Portada.jsx";
import Calificacion from "../components/Calificacion.jsx";
import BotonFavorito from "../components/BotonFavorito.jsx";
import NotasLista from "../components/NotasLista.jsx";
import NotaForm from "../components/NotaForm.jsx";
import Mensaje from "../components/Mensaje.jsx";

export default function LibroDetallePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [libro, setLibro] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    let activo = true;
    setCargando(true);
    obtenerLibro(id)
      .then((resultado) => activo && setLibro(resultado))
      .catch((e) => activo && setError(e.message))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [id]);

  // Ejecuta una acción de la API y muestra el error si falla; devuelve null en ese caso
  async function ejecutar(accion) {
    setError("");
    try {
      return await accion();
    } catch (e) {
      setError(e.message);
      return null;
    }
  }

  async function alternarFavorito() {
    setOcupado(true);
    const actualizado = await ejecutar(() => marcarFavorito(id, !libro.favorito));
    if (actualizado) setLibro(actualizado);
    setOcupado(false);
  }

  async function eliminar() {
    const confirmado = window.confirm(
      `¿Eliminar “${libro.titulo}” de tu biblioteca? Esta acción no se puede deshacer.`
    );
    if (!confirmado) return;
    setOcupado(true);
    const eliminado = await ejecutar(async () => {
      await eliminarLibro(id);
      return true;
    });
    if (eliminado) navigate("/");
    else setOcupado(false);
  }

  async function guardarNota(texto) {
    const actualizado = await ejecutar(() => agregarNota(id, texto));
    if (actualizado) setLibro(actualizado);
    return Boolean(actualizado);
  }

  async function guardarEdicion(notaId, texto) {
    const actualizado = await ejecutar(() => editarNota(id, notaId, texto));
    if (actualizado) setLibro(actualizado);
    return Boolean(actualizado);
  }

  async function quitarNota(notaId) {
    const actualizado = await ejecutar(() => eliminarNota(id, notaId));
    if (actualizado) setLibro(actualizado);
  }

  if (cargando) return <Mensaje>Cargando libro…</Mensaje>;

  if (!libro) {
    return (
      <>
        <Mensaje tipo="error">{error || "No encontramos este libro."}</Mensaje>
        <Link to="/" className="enlace">Volver a la biblioteca</Link>
      </>
    );
  }

  return (
    <article>
      <Link to="/" className="enlace volver">Volver a la biblioteca</Link>

      <div className="detalle">
        <Portada libro={libro} />

        <div className="detalle__info">
          <h1>{libro.titulo}</h1>
          <p className="detalle__autor">{libro.autor}</p>

          <dl className="datos">
            {libro.genero && (<><dt>Género</dt><dd>{libro.genero}</dd></>)}
            {libro.anio && (<><dt>Publicado en</dt><dd>{libro.anio}</dd></>)}
            {libro.paginas && (<><dt>Páginas</dt><dd>{libro.paginas}</dd></>)}
            {libro.fechaLectura && (<><dt>Terminado el</dt><dd>{fechaLarga(libro.fechaLectura)}</dd></>)}
            <dt>Calificación</dt>
            <dd><Calificacion valor={libro.calificacion} /></dd>
          </dl>

          {error && <Mensaje tipo="error">{error}</Mensaje>}

          <div className="detalle__acciones">
            <BotonFavorito favorito={libro.favorito} onAlternar={alternarFavorito} deshabilitado={ocupado} />
            <Link to={`/libros/${libro.id}/editar`} className="boton boton--secundario">
              Editar información
            </Link>
            <button type="button" className="boton boton--peligro" onClick={eliminar} disabled={ocupado}>
              Eliminar libro
            </button>
          </div>
        </div>
      </div>

      <section className="notas" aria-labelledby="titulo-notas">
        <h2 id="titulo-notas">Notas de lectura</h2>
        <NotasLista notas={libro.notas} onEditar={guardarEdicion} onEliminar={quitarNota} />
        <NotaForm onGuardar={guardarNota} />
      </section>
    </article>
  );
}
