import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { authService } from "./lib/services/authService";

// Inicializar el servicio de autenticación
authService.initialize();

ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode><App /></React.StrictMode>
);