import React from "react";
import { createRoot } from "react-dom/client";
import EmiCalculator from "./EmiCalculator.jsx";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <main className="page">
      <EmiCalculator />
    </main>
  </React.StrictMode>
);
