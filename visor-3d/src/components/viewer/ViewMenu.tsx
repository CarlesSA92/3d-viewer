"use client";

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

export default function ViewMenu({ disabled, open, onToggle, onSelect }: { disabled: boolean; open: boolean; onToggle: () => void; onSelect: (view: CameraView) => void }) {
  const expanded = open && !disabled;

  return (
    <div className="absolute top-1/2 left-0 z-20 flex -translate-y-1/2 items-center">
      <nav id="camera-views" className="max-h-[min(320px,85vh)] w-[168px] overflow-y-auto rounded-r-sm border border-l-0 border-[#ffffff1a] bg-[#201f1fdd] px-2 py-2.5 shadow-[5px_8px_24px_rgba(0,0,0,0.2)] backdrop-blur-[16px]" aria-label="Vistas del modelo" hidden={!expanded}>
        <h3 className="mx-2 mt-[3px] mb-2 font-[var(--font-jetbrains-mono)] text-[11px] font-medium text-[#d0c5af]">Vistas</h3>
        {views.map(({ view, label }) => (
          <button key={view} type="button" className="block min-h-[38px] w-full cursor-pointer rounded-sm border-0 bg-transparent p-2 text-left text-xs text-[#e5e2e1] hover:bg-[#2a2a2a] focus-visible:bg-[#2a2a2a]" onClick={() => onSelect(view)}>{label}</button>
        ))}
      </nav>
      <button
        type="button"
        className="grid h-[52px] w-11 cursor-pointer place-items-center rounded-r-sm border border-l-0 border-[#4d4635] bg-[#353534] p-0 text-[#f2ca50] hover:bg-[#474746] focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-[#f2ca50] disabled:cursor-default disabled:opacity-50"
        aria-label={expanded ? "Ocultar vistas" : "Mostrar vistas"}
        title={expanded ? "Ocultar vistas" : "Mostrar vistas"}
        aria-expanded={expanded}
        aria-controls="camera-views"
        disabled={disabled}
        onClick={onToggle}
      >
        <ChevronRight className={`transition-transform duration-[180ms] motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`} size={20} aria-hidden="true" />
      </button>
    </div>
  );
}