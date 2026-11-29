import React from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App.jsx";

import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/componentes.css";
import "./styles/paginas.css";

// HashRouter evita errores 404 al recargar una ruta en un bucket S3 estático
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
);
