export default function BarraBusqueda({
  busqueda,
  onBusqueda,
  soloFavoritos,
  onSoloFavoritos,
}) {
  return (
    <div className="barra">
      <input
        type="search"
        className="campo barra__busqueda"
        placeholder="Busca por título o autor"
        aria-label="Buscar por título o autor"
        value={busqueda}
        onChange={(e) => onBusqueda(e.target.value)}
      />
      <div className="segmentos" role="group" aria-label="Mostrar">
        <button
          type="button"
          className="segmentos__opcion"
          aria-pressed={!soloFavoritos}
          onClick={() => onSoloFavoritos(false)}
        >
          Todos
        </button>
        <button
          type="button"
          className="segmentos__opcion"
          aria-pressed={soloFavoritos}
          onClick={() => onSoloFavoritos(true)}
        >
          Favoritos
        </button>
      </div>
    </div>
  );
}
