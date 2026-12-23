import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { ProvedorDeIdioma } from "./i18n";
import "./estilo.css";

createRoot(document.getElementById("raiz")!).render(
  <StrictMode>
    <ProvedorDeIdioma>
      <App />
    </ProvedorDeIdioma>
  </StrictMode>,
);
