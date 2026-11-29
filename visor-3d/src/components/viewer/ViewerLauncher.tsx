"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CameraView } from "./Viewer3D";
import type { ModelDimensions } from "./Model";
import ViewerControls from "./ViewerControls";
import ViewMenu from "./ViewMenu";

const Viewer3D = dynamic(() => import("./Viewer3D"), {
  ssr: false,
  loading: () => <div className="grid min-h-[300px] place-items-center text-[#a1a1a1]">Preparando visor…</div>,
});

const primaryButton = "cursor-pointer rounded border border-[#f2ca50] bg-[#f2ca50] px-[17px] py-3 font-[var(--font-jetbrains-mono)] text-xs font-medium text-[#3c2f00] transition-[background,transform,box-shadow] duration-[180ms] hover:-translate-y-px hover:bg-[#ffe088] hover:shadow-[inset_0_1px_0_rgba(255,255,255,.25)] motion-reduce:transition-none";
const dimensionFormatter = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 3 });

export default function ViewerLauncher() {
  const [active, setActive] = useState(false);
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [error, setError] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [dimensions, setDimensions] = useState<ModelDimensions | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [viewRequest, setViewRequest] = useState<{ view: CameraView } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [openMenu, setOpenMenu] = useState<"views" | "controls" | null>(null);
  const viewerRef = useRef<HTMLElement>(null);

  const handleModelReady = useCallback((modelDimensions: ModelDimensions) => {
    setDimensions(modelDimensions);
    setModelReady(true);
  }, []);

  const handleModelError = useCallback(() => {
    setModelReady(false);
    setDimensions(null);
    setAutoRotate(false);
    setOpenMenu(null);
    setError(true);
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(document.fullscreenElement === viewerRef.current);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (!viewerRef.current) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await viewerRef.current.requestFullscreen();
    } catch {
      // Fullscreen may be unavailable in embedded or restricted browser contexts.
    }
  }, []);

  return (
    <main className="mx-auto w-[min(1120px,calc(100%_-_40px))] pt-[62px] pb-9 max-[760px]:w-[min(620px,calc(100%_-_24px))] max-[760px]:pt-[34px]">
      <header className="mb-7 ml-1 max-[760px]:mb-5">
        <div className="font-[var(--font-jetbrains-mono)] text-[10px] font-medium tracking-[0.05em] text-[#f2ca50]">VISOR DE PRODUCTO · FASE 1</div>
        <h1 className="mt-2.5 mb-1.5 font-[var(--font-space-grotesk)] text-[30px] font-bold sm:text-[43px]">Visor 3D</h1>
        <p className="m-0 text-sm text-[#a1a1a1]">Explora el modelo desde cualquier ángulo.</p>
      </header>

      {!active ? (
        <section className="flex min-h-[470px] flex-col items-center justify-center rounded-md border border-[#ffffff10] bg-[linear-gradient(145deg,#1c1b1b,#131313)] px-6 py-[50px] text-center">
          <div className="mb-[25px] grid h-[70px] w-[70px] place-items-center rounded-md border border-[#d4af3740] bg-[#d4af3718] text-[38px] text-[#f2ca50]" aria-hidden="true">◇</div>
          <h2 className="mt-0 mb-2 font-[var(--font-space-grotesk)] text-[23px] font-bold">Modelo de calibración</h2>
          <p className="mt-0 mb-[25px] text-sm text-[#a1a1a1]">El modelo se cargará únicamente cuando abras el visor.</p>
          <button className={primaryButton} onClick={() => { setError(false); setActive(true); }}>
            Cargar modelo 3D <span className="ml-3.5" aria-hidden="true">→</span>
          </button>
        </section>
      ) : (
        <section className="group overflow-hidden rounded-md border border-[#ffffff10] bg-[#1a1a1a] shadow-[0_25px_90px_rgba(0,0,0,.28)] [&:fullscreen]:flex [&:fullscreen]:h-full [&:fullscreen]:w-full [&:fullscreen]:flex-col [&:fullscreen]:rounded-none [&:fullscreen]:border-0 [&:fullscreen]:bg-[#0d0d0d]" ref={viewerRef} aria-label="Visor del modelo 3D">
          <div className="flex min-h-[76px] items-center justify-between border-b border-[#ffffff10] bg-[#1c1b1b] px-[22px] py-4">
            <div>
              <span className="font-[var(--font-jetbrains-mono)] text-[9px] font-medium tracking-[0.05em] text-[#d0c5af]"><i className="mr-[7px] mb-px inline-block h-1.5 w-1.5 rounded-full bg-[#f2ca50]" /> MODELO 3D</span>
              <h2 className="mt-[5px] mb-0 font-[var(--font-space-grotesk)] text-[15px] font-semibold">Cubo de calibración</h2>
            </div>
            <span className="rounded-sm border border-[#4d4635] px-[9px] py-1.5 font-[var(--font-jetbrains-mono)] text-[10px] text-[#d0c5af]">GLB</span>
          </div>
          <div className="relative h-[min(62vh,590px)] min-h-[360px] bg-[#131313] group-[&:fullscreen]:h-auto group-[&:fullscreen]:flex-1 max-[760px]:h-[55vh] max-[760px]:min-h-[340px]">
            <Viewer3D
              wireframe={wireframe}
              autoRotate={autoRotate}
              resetSignal={resetSignal}
              viewRequest={viewRequest}
              onReady={handleModelReady}
              onError={handleModelError}
            />
            <ViewMenu
              disabled={!modelReady || error}
              open={openMenu === "views"}
              onToggle={() => setOpenMenu((value) => value === "views" ? null : "views")}
              onSelect={(view) => setViewRequest({ view })}
            />
            <ViewerControls
              disabled={!modelReady || error}
              open={openMenu === "controls"}
              onToggle={() => setOpenMenu((value) => value === "controls" ? null : "controls")}
              autoRotate={autoRotate}
              onAutoRotateChange={() => setAutoRotate((value) => !value)}
              wireframe={wireframe}
              onWireframeChange={() => setWireframe((value) => !value)}
              onReset={() => { setAutoRotate(false); setWireframe(false); setViewRequest(null); setResetSignal((value) => value + 1); }}
              onFullscreen={toggleFullscreen}
              isFullscreen={isFullscreen}
            />
            {error && (
              <div className="absolute inset-0 z-30 grid place-items-center bg-[#0d0d0dcc] p-5 backdrop-blur-[16px]" role="alertdialog" aria-modal="true" aria-labelledby="model-error-title">
                <div className="w-[min(400px,100%)] rounded-md border border-[#ffffff14] bg-[#201f1f] px-[26px] py-[30px] text-center shadow-[0_20px_70px_rgba(0,0,0,.4)]">
                  <div className="mx-auto mb-4 grid h-9 w-9 place-items-center rounded-full border border-[#ffb4ab59] font-bold text-[#ffb4ab]" aria-hidden="true">!</div>
                  <h3 className="mt-0 mb-[9px] font-[var(--font-space-grotesk)] text-lg font-bold" id="model-error-title">No hay modelo 3D para visualizar</h3>
                  <p className="mt-0 mb-5 text-[13px] leading-[1.55] text-[#a1a1a1]">No se ha podido encontrar o cargar el modelo. Comprueba el archivo e inténtalo de nuevo.</p>
                  <button className={primaryButton} onClick={() => { setError(false); setActive(false); }}>
                    Volver a intentar
                  </button>
                </div>
              </div>
            )}
          </div>
          <footer className="flex min-h-[69px] items-center justify-between gap-3.5 border-t border-[#ffffff10] bg-[#1c1b1b] py-3 pr-4 pl-[22px] max-[760px]:flex-col max-[760px]:items-stretch max-[760px]:p-3">
            <p className="m-0 text-[11px] text-[#a1a1a1] max-[760px]:text-center max-[760px]:text-[10px] max-[760px]:leading-[1.6]"><span className="mr-[7px] text-[#f2ca50]" aria-hidden="true">↔</span> Arrastra para rotar <b className="mx-[5px] text-[#66615a]">·</b> Rueda o pellizca para zoom <b className="mx-[5px] text-[#66615a]">·</b> Mayús + arrastrar para desplazar</p>
            {dimensions && !error && (
              <dl className="grid w-full max-w-[290px] grid-cols-3 gap-x-3 max-[760px]:max-w-none" aria-label="Dimensiones del modelo">
                <div className="min-w-0"><dt className="font-[var(--font-jetbrains-mono)] text-[10px] text-[#a1a1a1]">Ancho</dt><dd className="m-0 break-all font-[var(--font-jetbrains-mono)] text-[13px] font-medium tabular-nums text-[#e5e2e1]">{dimensionFormatter.format(dimensions.width)} mm</dd></div>
                <div className="min-w-0"><dt className="font-[var(--font-jetbrains-mono)] text-[10px] text-[#a1a1a1]">Largo</dt><dd className="m-0 break-all font-[var(--font-jetbrains-mono)] text-[13px] font-medium tabular-nums text-[#e5e2e1]">{dimensionFormatter.format(dimensions.depth)} mm</dd></div>
                <div className="min-w-0"><dt className="font-[var(--font-jetbrains-mono)] text-[10px] text-[#a1a1a1]">Alto</dt><dd className="m-0 break-all font-[var(--font-jetbrains-mono)] text-[13px] font-medium tabular-nums text-[#e5e2e1]">{dimensionFormatter.format(dimensions.height)} mm</dd></div>
              </dl>
            )}
          </footer>
        </section>
      )}
      <p className="mx-1 mt-[18px] mb-0 text-center text-[11px] text-[#a1a1a1]">La pieza se representa localmente en tu navegador.</p>
    </main>
  );
}
