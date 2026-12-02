import { createRoot } from "react-dom/client";
import "@fontsource/shrikhand/latin-400.css";
import "@fontsource-variable/big-shoulders-display";
import "@fontsource-variable/figtree";
import "./styles.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(<App />);
