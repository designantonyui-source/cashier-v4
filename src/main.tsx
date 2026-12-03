import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./index.css"
import App from "./App.tsx"
import { ScenarioExplorer } from "./scenario-explorer.tsx"
import { ThemeProvider } from "@/components/theme-provider.tsx"

const widgetOnly = new URLSearchParams(window.location.search).get("widget") === "1"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {widgetOnly ? (
      <ThemeProvider defaultTheme="dark" storageKey="cashier-theme">
        <div className="cashier-ds min-h-svh">
          <App />
        </div>
      </ThemeProvider>
    ) : (
      <ScenarioExplorer />
    )}
  </StrictMode>
)
