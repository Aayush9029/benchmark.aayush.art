import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import CultureBenchPage from "./CultureBenchPage.tsx";
import "../../index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <CultureBenchPage />
  </StrictMode>
);
