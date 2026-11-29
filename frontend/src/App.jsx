import { Routes, Route } from "react-router-dom";
import Header from "./components/Header.jsx";
import BibliotecaPage from "./pages/BibliotecaPage.jsx";
import LibroDetallePage from "./pages/LibroDetallePage.jsx";
import LibroFormPage from "./pages/LibroFormPage.jsx";
import NoEncontradaPage from "./pages/NoEncontradaPage.jsx";

export default function App() {
  return (
    <div>
      <Header />
      <main className="contenedor principal">
        <Routes>
          <Route path="/" element={<BibliotecaPage />} />
          <Route path="/libros/nuevo" element={<LibroFormPage />} />
          <Route path="/libros/:id" element={<LibroDetallePage />} />
          <Route path="/libros/:id/editar" element={<LibroFormPage />} />
          <Route path="*" element={<NoEncontradaPage />} />
        </Routes>
      </main>
    </div>
  );
}
