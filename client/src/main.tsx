import { createRoot } from "react-dom/client";
import { BrowserRouter as Router } from "react-router-dom";
import "./index.css";
import App from "./App.tsx";
import {
  CommandLineProvider,
  ConfigProvider,
  ThemeProvider,
} from "./shared/context";
import { TypingProvider } from "./modules/typing/context";

createRoot(document.getElementById("root")!).render(
  <ConfigProvider>
    <ThemeProvider>
      <TypingProvider>
        <Router>
          <CommandLineProvider>
            <App />
          </CommandLineProvider>
        </Router>
      </TypingProvider>
    </ThemeProvider>
  </ConfigProvider>,
);
