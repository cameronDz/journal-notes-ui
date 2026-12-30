import { createRoot } from "react-dom/client";
import App from "./app";

// index.html has the anchor element.
createRoot(document.getElementById("app-anchor-tag")!).render(<App />);
