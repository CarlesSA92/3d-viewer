"use client";

interface ViewerControlsProps {
  wireframe: boolean;
  onWireframeChange: () => void;
  onReset: () => void;
  onFullscreen: () => void;
  isFullscreen: boolean;
}

export default function ViewerControls({
  wireframe,
  onWireframeChange,
  onReset,
  onFullscreen,
  isFullscreen,
}: ViewerControlsProps) {
  return (
    <div className="viewer-toolbar" aria-label="Controles del visor">
      <button className={wireframe ? "control-button is-active" : "control-button"} onClick={onWireframeChange} aria-pressed={wireframe}>
        {wireframe ? "Wireframe activo" : "Mostrar wireframe"}
      </button>
      <button className="control-button" onClick={onReset}>Restablecer vista</button>
      <button className="control-button" onClick={onFullscreen}>
        {isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
      </button>
    </div>
  );
}
