"use client";

import { ChevronLeft, Grid3X3, Maximize2, Minimize2, RotateCcw, RotateCw } from "lucide-react";

interface ViewerControlsProps {
  disabled: boolean;
  open: boolean;
  onToggle: () => void;
  autoRotate: boolean;
  onAutoRotateChange: () => void;
  wireframe: boolean;
  onWireframeChange: () => void;
  onReset: () => void;
  onFullscreen: () => void;
  isFullscreen: boolean;
}

const controlButton = "flex min-h-[44px] w-full cursor-pointer items-center gap-2 rounded-sm border-0 bg-transparent px-2 text-left text-xs text-[#e5e2e1] hover:bg-[#2a2a2a] focus-visible:bg-[#2a2a2a]";

export default function ViewerControls({
  disabled,
  open,
  onToggle,
  autoRotate,
  onAutoRotateChange,
  wireframe,
  onWireframeChange,
  onReset,
  onFullscreen,
  isFullscreen,
}: ViewerControlsProps) {
  const expanded = open && !disabled;

  return (
    <div className="absolute top-1/2 right-0 z-20 flex -translate-y-1/2 items-center">
      <button
        type="button"
        className="grid h-[52px] w-11 cursor-pointer place-items-center rounded-l-sm border border-r-0 border-[#4d4635] bg-[#353534] p-0 text-[#f2ca50] hover:bg-[#474746] focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-[#f2ca50] disabled:cursor-default disabled:opacity-50"
        aria-label={expanded ? "Ocultar controles" : "Mostrar controles"}
        title={expanded ? "Ocultar controles" : "Mostrar controles"}
        aria-expanded={expanded}
        aria-controls="viewer-controls"
        disabled={disabled}
        onClick={onToggle}
      >
        <ChevronLeft className={`transition-transform duration-[180ms] motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`} size={20} aria-hidden="true" />
      </button>
      <nav id="viewer-controls" className="max-h-[min(320px,85vh)] w-[196px] overflow-y-auto rounded-l-sm border border-r-0 border-[#ffffff1a] bg-[#201f1fdd] px-2 py-2.5 shadow-[-5px_8px_24px_rgba(0,0,0,0.2)] backdrop-blur-[16px]" aria-label="Controles del visor" hidden={!expanded}>
        <h3 className="mx-2 mt-[3px] mb-2 font-[var(--font-jetbrains-mono)] text-[11px] font-medium text-[#d0c5af]">Controles</h3>
        <button type="button" className={controlButton} role="switch" aria-checked={autoRotate} onClick={onAutoRotateChange}>
          <RotateCw size={16} aria-hidden="true" />
          <span className="flex-1">Rotación automática</span>
          <span className={`relative h-4 w-7 shrink-0 rounded-full ${autoRotate ? "bg-[#f2ca50]" : "bg-[#4d4635]"}`} aria-hidden="true"><span className={`absolute top-0.5 h-3 w-3 rounded-full bg-[#131313] transition-transform motion-reduce:transition-none ${autoRotate ? "translate-x-3.5" : "translate-x-0.5"}`} /></span>
        </button>
        <button type="button" className={controlButton} role="switch" aria-checked={wireframe} onClick={onWireframeChange}>
          <Grid3X3 size={16} aria-hidden="true" />
          <span className="flex-1">Wireframe</span>
          <span className={`relative h-4 w-7 shrink-0 rounded-full ${wireframe ? "bg-[#f2ca50]" : "bg-[#4d4635]"}`} aria-hidden="true"><span className={`absolute top-0.5 h-3 w-3 rounded-full bg-[#131313] transition-transform motion-reduce:transition-none ${wireframe ? "translate-x-3.5" : "translate-x-0.5"}`} /></span>
        </button>
        <button type="button" className={controlButton} onClick={onReset}><RotateCcw size={16} aria-hidden="true" />Restablecer vista</button>
        <button type="button" className={controlButton} onClick={onFullscreen}>
          {isFullscreen ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}
          {isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
        </button>
      </nav>
    </div>
  );
}
