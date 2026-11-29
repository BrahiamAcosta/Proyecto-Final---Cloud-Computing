export default function BotonFavorito({ favorito, onAlternar, deshabilitado }) {
  return (
    <button
      type="button"
      className={`boton boton--secundario${favorito ? " boton--activo" : ""}`}
      onClick={onAlternar}
      disabled={deshabilitado}
    >
      <span aria-hidden="true">{favorito ? "★" : "☆"}</span>
      {favorito ? "Quitar de favoritos" : "Marcar como favorito"}
    </button>
  );
}
