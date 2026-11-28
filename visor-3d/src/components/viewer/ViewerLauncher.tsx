"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import type { CameraView } from "./Viewer3D";
import ViewerControls from "./ViewerControls";
import ViewMenu from "./ViewMenu";

const Viewer3D = dynamic(() => import("./Viewer3D"), {
  ssr: false,
  loading: () => <div className="viewer-placeholder">Preparando visor…</div>,
});

export default function ViewerLauncher() {
  const [active, setActive] = useState(false);
  const [wireframe, setWireframe] = useState(false);
  const [error, setError] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [viewRequest, setViewRequest] = useState<{ view: CameraView } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const viewerRef = useRef<HTMLElement>(null);

  const handleModelReady = useCallback(() => setModelReady(true), []);

  const toggleFullscreen = useCallback(async () => {
    if (!viewerRef.current) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await viewerRef.current.requestFullscreen();
      setIsFullscreen(Boolean(document.fullscreenElement));
    } catch {
      // Fullscreen may be unavailable in embedded or restricted browser contexts.
    }
  }, []);

  return (
    <main className="page-shell">
      <header className="page-heading">
        <div className="eyebrow">VISOR DE PRODUCTO · FASE 1</div>
        <h1>Visor 3D</h1>
        <p>Explora el modelo desde cualquier ángulo.</p>
      </header>

      {!active ? (
        <section className="launch-card">
          <div className="launch-icon" aria-hidden="true">◇</div>
          <h2>Modelo de calibración</h2>
          <p>El modelo se cargará únicamente cuando abras el visor.</p>
          <button className="primary-button" onClick={() => { setError(false); setActive(true); }}>
            Cargar modelo 3D <span aria-hidden="true">→</span>
          </button>
        </section>
      ) : (
        <section className="viewer-frame" ref={viewerRef} aria-label="Visor del modelo 3D">
          <div className="viewer-header">
            <div>
              <span className="model-status"><i /> MODELO 3D</span>
              <h2>Cubo de calibración</h2>
            </div>
            <span className="format-tag">GLB</span>
          </div>
          <div className="canvas-wrap">
            <Viewer3D
              wireframe={wireframe}
              resetSignal={resetSignal}
              viewRequest={viewRequest}
              onReady={handleModelReady}
              onError={() => { setModelReady(false); setError(true); }}
            />
            <ViewMenu disabled={!modelReady || error} onSelect={(view) => setViewRequest({ view })} />
            {error && (
              <div className="error-overlay" role="alertdialog" aria-modal="true" aria-labelledby="model-error-title">
                <div className="error-card">
                  <div className="error-icon" aria-hidden="true">!</div>
                  <h3 id="model-error-title">No hay modelo 3D para visualizar</h3>
                  <p>No se ha podido encontrar o cargar el modelo. Comprueba el archivo e inténtalo de nuevo.</p>
                  <button className="primary-button" onClick={() => { setError(false); setActive(false); }}>
                    Volver a intentar
                  </button>
                </div>
              </div>
            )}
          </div>
          <footer className="viewer-footer">
            <p className="interaction-hint"><span aria-hidden="true">↔</span> Arrastra para rotar <b>·</b> Rueda o pellizca para zoom <b>·</b> Mayús + arrastrar para desplazar</p>
            <ViewerControls
              wireframe={wireframe}
              onWireframeChange={() => setWireframe((value) => !value)}
              onReset={() => { setViewRequest(null); setResetSignal((value) => value + 1); }}
              onFullscreen={toggleFullscreen}
              isFullscreen={isFullscreen}
            />
          </footer>
        </section>
      )}
      <p className="page-note">La pieza se representa localmente en tu navegador.</p>
    </main>
  );
}
