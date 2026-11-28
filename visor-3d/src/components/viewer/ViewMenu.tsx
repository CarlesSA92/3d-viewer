"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import type { CameraView } from "./Viewer3D";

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
    <div className="absolute top-1/2 left-0 z-20 flex -translate-y-1/2 items-center">
      <nav id="camera-views" className="max-h-[min(320px,85vh)] w-[168px] overflow-y-auto rounded-r-md border border-l-0 border-[#cfdceb33] bg-[#151e28] px-2 py-2.5 shadow-[5px_8px_24px_rgba(0,0,0,0.2)]" aria-label="Vistas del modelo" hidden={!expanded}>
        <h3 className="mx-2 mt-[3px] mb-2 text-[11px] font-bold text-[#a5b7c6]">Vistas</h3>
        {views.map(({ view, label }) => (
          <button key={view} type="button" className="block min-h-[38px] w-full cursor-pointer rounded-sm border-0 bg-transparent p-2 text-left text-xs text-[#e1e8ed] hover:bg-[#263440] focus-visible:bg-[#263440]" onClick={() => onSelect(view)}>{label}</button>
        ))}
      </nav>
      <button
        type="button"
        className="grid h-[52px] w-11 cursor-pointer place-items-center rounded-r-md border border-l-0 border-[#617486] bg-[#2b3c4b] p-0 text-white hover:bg-[#3a5061] focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-[#b9d9e9] disabled:cursor-default disabled:opacity-50"
        aria-label={expanded ? "Ocultar vistas" : "Mostrar vistas"}
        title={expanded ? "Ocultar vistas" : "Mostrar vistas"}
        aria-expanded={expanded}
        aria-controls="camera-views"
        disabled={disabled}
        onClick={() => setOpen((value) => !value)}
      >
        <ChevronRight className={`transition-transform duration-[180ms] motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`} size={20} aria-hidden="true" />
      </button>
    </div>
  );
}