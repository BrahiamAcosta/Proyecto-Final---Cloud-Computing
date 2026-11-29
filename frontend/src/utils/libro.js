const hash = (texto) => {
  let h = 0;
  for (const c of texto) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
};

// Cada libro conserva siempre el mismo tono (los colores viven en tokens.css)
export const tonoDe = (id) => hash(id) % 8;

// El ancho del lomo depende de las páginas; el alto varía de forma estable por libro
export function dimensionesLomo(libro) {
  const h = hash(libro.id);
  const alto = 170 + (Math.floor(h / 8) % 66);
  const paginas = libro.paginas || 280;
  const ancho = Math.min(66, Math.max(36, Math.round(28 + paginas / 10)));
  return { alto, ancho, tono: h % 8 };
}

export function fechaLarga(valor) {
  if (!valor) return "";
  const solaFecha = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
  const fecha = solaFecha
    ? new Date(Number(solaFecha[1]), Number(solaFecha[2]) - 1, Number(solaFecha[3]))
    : new Date(valor);
  return fecha.toLocaleDateString("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export const plural = (n, singular, pluralTexto) =>
  `${n} ${n === 1 ? singular : pluralTexto}`;
