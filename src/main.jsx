import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";
import { RouterProvider, useRouter } from "./router.jsx";
import { CapabilityShareEntry } from "./pages/CapabilityShare.jsx";
import { capabilityShareEntry } from "./content/capability-share.js";
import "./styles.css";
import "./pages.css";
import "./pages2.css";
import "./design-system/styles.css";
import "./design-system/business.css";
import "./design-system/calibrated.css";

function WorkspaceEntry() {
  const { path } = useRouter();
  return path === capabilityShareEntry ? <CapabilityShareEntry /> : <App />;
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <RouterProvider>
      <WorkspaceEntry />
    </RouterProvider>
  </React.StrictMode>,
);
