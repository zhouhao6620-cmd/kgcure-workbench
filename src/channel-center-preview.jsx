import React from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider, useRouter } from "./router.jsx";
import ChannelCenter from "./pages/channel-center/ChannelCenter.jsx";
import "./design-system/tokens.css";
import "./pages/channel-center/channel-preview.css";

function Preview() {
  const { query } = useRouter();
  const demo = query.get("demo");
  return <ChannelCenter key={demo} demo={demo} original={false} />;
}

createRoot(document.getElementById("root")).render(<RouterProvider><Preview /></RouterProvider>);
