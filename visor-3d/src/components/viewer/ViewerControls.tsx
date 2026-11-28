"use client";

interface ViewerControlsProps {
  wireframe: boolean;
  onWireframeChange: () => void;
  onReset: () => void;
  onFullscreen: () => void;
  isFullscreen: boolean;
}

const controlButton = "min-h-[35px] cursor-pointer whitespace-nowrap rounded-md border border-[#cfdceb1f] bg-[#18212b] px-2.5 py-[7px] text-[11px] text-[#d3dce5] hover:border-[#b9d9e973] hover:bg-[#243442] hover:text-[#eff8fc] max-[760px]:flex-auto";

export default function ViewerControls({
  wireframe,
  onWireframeChange,
  onReset,
  onFullscreen,
  isFullscreen,
}: ViewerControlsProps) {
  return (
    <div className="flex items-center justify-end gap-[7px] max-[760px]:flex-wrap max-[760px]:justify-center" aria-label="Controles del visor">
      <button className={`${controlButton} ${wireframe ? "border-[#b9d9e973] bg-[#243442] text-[#eff8fc]" : ""}`} onClick={onWireframeChange} aria-pressed={wireframe}>
        {wireframe ? "Wireframe activo" : "Mostrar wireframe"}
      </button>
      <button className={controlButton} onClick={onReset}>Restablecer vista</button>
      <button className={controlButton} onClick={onFullscreen}>
        {isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
      </button>
    </div>
  );
}
