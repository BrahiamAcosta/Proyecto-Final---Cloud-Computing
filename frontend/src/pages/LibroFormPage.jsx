import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { obtenerLibro, crearLibro, actualizarLibro } from "../services/librosService.js";
import LibroForm from "../components/LibroForm.jsx";
import Mensaje from "../components/Mensaje.jsx";

// Sirve para agregar (/libros/nuevo) y para editar (/libros/:id/editar)
export default function LibroFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editando = Boolean(id);

  const [libro, setLibro] = useState(null);
  const [cargando, setCargando] = useState(editando);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return undefined;
    let activo = true;
    obtenerLibro(id)
      .then((resultado) => activo && setLibro(resultado))
      .catch((e) => activo && setError(e.message))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [id]);

  async function guardar(datos) {
    setGuardando(true);
    setError("");
    try {
      const resultado = editando
        ? await actualizarLibro(id, datos)
        : await crearLibro(datos);
      navigate(`/libros/${resultado.id}`);
    } catch (e) {
      setError(e.message);
      setGuardando(false);
    }
  }

  const volver = () => navigate(editando ? `/libros/${id}` : "/");

  if (cargando) return <Mensaje>Cargando libro…</Mensaje>;

  if (editando && !libro) {
    return (
      <>
        <Mensaje tipo="error">{error || "No encontramos este libro."}</Mensaje>
        <Link to="/" className="enlace">Volver a la biblioteca</Link>
      </>
    );
  }

  return (
    <section className="pagina-formulario">
      <h1>{editando ? "Editar libro" : "Agregar libro"}</h1>
      {error && <Mensaje tipo="error">{error}</Mensaje>}
      <LibroForm
        inicial={libro}
        conNota={!editando}
        textoBoton={editando ? "Guardar cambios" : "Agregar a mi biblioteca"}
        guardando={guardando}
        onGuardar={guardar}
        onCancelar={volver}
      />
    </section>
  );
}
