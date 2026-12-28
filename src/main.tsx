import React from "react";
import ReactDOM from "react-dom/client";
import "kalki-ui/styles.css";
import "./index.css";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <div className="kalki-ui min-h-screen">
      <App />
    </div>
  </React.StrictMode>
);
