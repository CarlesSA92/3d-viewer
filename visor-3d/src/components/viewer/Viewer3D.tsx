"use client";

import { Component, Suspense, useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import Model from "./Model";

const MODEL_URL = "/models/test.glb";

class ModelErrorBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface Viewer3DProps {
  onError: () => void;
  wireframe: boolean;
  resetSignal: number;
}

export default function Viewer3D({ onError, wireframe, resetSignal }: Viewer3DProps) {
  const viewerRoot = useRef<HTMLDivElement>(null);
  const controls = useRef<OrbitControlsImpl>(null);
  const [cameraDistance, setCameraDistance] = useState<number | null>(null);
  const [modelRadius, setModelRadius] = useState<number | null>(null);
  const [modelReady, setModelReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const onModelReady = useCallback((radius: number) => {
    setModelRadius(radius);
    setModelReady(true);
  }, []);

  useEffect(() => {
    const root = viewerRoot.current;
    if (!root || modelRadius === null) return;
    const updateDistance = () => {
      if (!root.clientWidth || !root.clientHeight) return;
      const aspect = root.clientWidth / root.clientHeight;
      const halfFov = Math.atan(Math.tan(Math.PI / 8) * Math.min(aspect, 1));
      setCameraDistance(Math.max((modelRadius * 1.15) / Math.sin(halfFov), 1));
    };
    const observer = new ResizeObserver(updateDistance);
    observer.observe(root);
    updateDistance();
    return () => observer.disconnect();
  }, [modelRadius]);

  useEffect(() => {
    if (cameraDistance === null || !controls.current) return;
    controls.current.object.position.set(0, 0, cameraDistance);
    controls.current.target.set(0, 0, 0);
    controls.current.update();
  }, [cameraDistance]);

  const resetView = useCallback(() => {
    if (!controls.current || cameraDistance === null) return;
    controls.current.target.set(0, 0, 0);
    controls.current.object.position.set(0, 0, cameraDistance);
    controls.current.update();
  }, [cameraDistance]);

  // The parent increments resetSignal to return camera and target to their initial values.
  const previousResetSignal = useRef(resetSignal);
  useEffect(() => {
    if (previousResetSignal.current !== resetSignal) {
      previousResetSignal.current = resetSignal;
      resetView();
    }
  }, [resetSignal, resetView]);

  return (
    <div className="viewer-canvas-root" ref={viewerRoot}>
    <Canvas
      camera={{ position: [0, 0, 4], fov: 45, near: 0.01, far: 10000 }}
      dpr={[1, 1.75]}
      shadows
      onError={() => {
        setFailed(true);
        onError();
      }}
      onCreated={({ gl }) => {
        gl.setClearColor("#111820");
      }}
    >
      <color attach="background" args={["#111820"]} />
      <ambientLight intensity={1.25} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} castShadow />
      <directionalLight position={[-4, 2, -3]} intensity={0.8} />
      {!failed && (
        <ModelErrorBoundary onError={() => { setFailed(true); onError(); }}>
          <Suspense fallback={null}>
            <Model url={MODEL_URL} wireframe={wireframe} onReady={onModelReady} />
          </Suspense>
        </ModelErrorBoundary>
      )}
      <OrbitControls
        ref={controls}
        makeDefault
        target={[0, 0, 0]}
        enableRotate
        enablePan
        enableZoom
        minDistance={cameraDistance === null ? 0.15 : Math.max(cameraDistance * 0.35, 0.15)}
        maxDistance={cameraDistance === null ? 100 : cameraDistance * 1.65}
        minPolarAngle={0}
        maxPolarAngle={Math.PI}
        zoomSpeed={0.8}
        panSpeed={0.8}
      />
    </Canvas>
    {!modelReady && !failed && <div className="viewer-loading-overlay" role="status">Cargando modelo…</div>}
    </div>
  );
}
