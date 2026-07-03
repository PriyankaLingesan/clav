import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { SettingsProvider } from "./context/SettingsContext";
import { SaveProvider } from "./context/SaveContext";
import { CompanionProvider } from "./context/CompanionContext";
import "./styles/index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SettingsProvider>
      <SaveProvider>
        <CompanionProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </CompanionProvider>
      </SaveProvider>
    </SettingsProvider>
  </StrictMode>
);
