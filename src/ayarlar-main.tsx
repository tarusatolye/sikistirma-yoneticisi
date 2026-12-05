import React from "react";
import ReactDOM from "react-dom/client";
import "./ayarlar-kabuk.css"; // kabuk CSS → kit CSS → ayarlar.css (sıra o dosyada)
import { SettingsPage } from "./SettingsPage";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <SettingsPage />
  </React.StrictMode>
);
