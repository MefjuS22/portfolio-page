import { createRoot } from "react-dom/client";
import App from "./App";

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("Root element #root not found");
}

// Prerender puts markup in #root for crawlers; client mount replaces with the React tree.
createRoot(rootEl).render(<App />);
