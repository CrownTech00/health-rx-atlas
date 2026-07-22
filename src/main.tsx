import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { BrowserRouter } from "react-router-dom";

// Silence third-party browser extension errors (like MetaMask)
const silenceExtensionErrors = (event: ErrorEvent | PromiseRejectionEvent) => {
  const isExtensionError = 
    (event instanceof ErrorEvent && (
      event.message?.includes('MetaMask') || 
      event.filename?.includes('chrome-extension://') ||
      event.error?.stack?.includes('chrome-extension://')
    )) ||
    (event instanceof PromiseRejectionEvent && (
      event.reason?.message?.includes('MetaMask') ||
      event.reason?.stack?.includes('chrome-extension://') ||
      String(event.reason)?.includes('MetaMask')
    ));

  if (isExtensionError) {
    event.preventDefault();
    event.stopPropagation();
    return true;
  }
  return false;
};

window.addEventListener('error', silenceExtensionErrors, true);
window.addEventListener('unhandledrejection', silenceExtensionErrors, true);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);