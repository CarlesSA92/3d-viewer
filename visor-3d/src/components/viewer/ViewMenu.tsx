"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import type { CameraView } from "./Viewer3D";
import "./ViewMenu.css";

const views: { view: CameraView; label: string }[] = [
  { view: "front", label: "Frontal" },
  { view: "back", label: "Trasera" },
  { view: "left", label: "Lateral izquierda" },
  { view: "right", label: "Lateral derecha" },
  { view: "top", label: "Superior" },
  { view: "bottom", label: "Inferior" },
];

export default function ViewMenu({ disabled, onSelect }: { disabled: boolean; onSelect: (view: CameraView) => void }) {
  const [open, setOpen] = useState(false);
  const expanded = open && !disabled;

  return (
    <div className="view-menu">
      <nav id="camera-views" className="view-menu-panel" aria-label="Vistas del modelo" hidden={!expanded}>
        <h3>Vistas</h3>
        {views.map(({ view, label }) => (
          <button key={view} type="button" onClick={() => onSelect(view)}>{label}</button>
        ))}
      </nav>
      <button
        type="button"
        className="view-menu-toggle"
        aria-label={expanded ? "Ocultar vistas" : "Mostrar vistas"}
        title={expanded ? "Ocultar vistas" : "Mostrar vistas"}
        aria-expanded={expanded}
        aria-controls="camera-views"
        disabled={disabled}
        onClick={() => setOpen((value) => !value)}
      >
        <ChevronRight className={expanded ? "view-menu-arrow is-open" : "view-menu-arrow"} size={20} aria-hidden="true" />
      </button>
    </div>
  );
}