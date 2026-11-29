"use client";

import { Component, Suspense, useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { DRACOLoader, GLTFLoader, MeshoptDecoder } from "three-stdlib";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { Group } from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { SSAOPass } from "three/addons/postprocessing/SSAOPass.js";
import Model from "./Model";
import type { ModelDimensions } from "./Model";

const MODEL_URL = "/models/test.glb";
const MODEL_MILLIMETERS_PER_UNIT = 1;

export type CameraView = "front" | "back" | "left" | "right" | "top" | "bottom";

const VIEW_DIRECTIONS: Record<CameraView, [number, number, number]> = {
  front: [0, 0, 1],
  back: [0, 0, -1],
  left: [-1, 0, 0],
  right: [1, 0, 0],
  top: [0, 1, 0],
  bottom: [0, -1, 0],
};

function AmbientOcclusion({ radius }: { radius: number | null }) {
  const { gl, scene, camera, size, viewport } = useThree();
  const composer = useRef<EffectComposer | null>(null);
  const occlusion = useRef<SSAOPass | null>(null);

  useEffect(() => {
    const effectComposer = new EffectComposer(gl);
    const renderPass = new RenderPass(scene, camera);
    const aoPass = new SSAOPass(scene, camera, 1, 1, 16);
    const outputPass = new OutputPass();
    effectComposer.addPass(renderPass);
    effectComposer.addPass(aoPass);
    effectComposer.addPass(outputPass);
    composer.current = effectComposer;
    occlusion.current = aoPass;
    return () => {
      composer.current = null;
      occlusion.current = null;
      aoPass.dispose();
      aoPass.ssaoMaterial.dispose();
      aoPass.noiseTexture?.dispose();
      outputPass.dispose();
      effectComposer.dispose();
    };
  }, [gl, scene, camera]);

  useEffect(() => {
    if (!composer.current) return;
    composer.current.setPixelRatio(Math.min(viewport.dpr, 1.25));
    composer.current.setSize(size.width, size.height);
  }, [size.width, size.height, viewport.dpr]);

  useEffect(() => {
    if (!occlusion.current || radius === null) return;
    occlusion.current.kernelRadius = radius * 0.2;
    occlusion.current.minDistance = radius * 0.002 / (camera.far - camera.near);
    occlusion.current.maxDistance = radius * 0.25 / (camera.far - camera.near);
  }, [radius, camera]);

  useFrame((_, delta) => {
    if (composer.current && occlusion.current) {
      occlusion.current.ssaoMaterial.uniforms.cameraProjectionMatrix.value.copy(camera.projectionMatrix);
      occlusion.current.ssaoMaterial.uniforms.cameraInverseProjectionMatrix.value.copy(camera.projectionMatrixInverse);
      composer.current.render(delta);
    } else {
      gl.render(scene, camera);
    }
  }, 1);

  return null;
}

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
  onReady: (dimensions: ModelDimensions) => void;
  wireframe: boolean;
  autoRotate: boolean;
  resetSignal: number;
  viewRequest: { view: CameraView } | null;
}

export default function Viewer3D({ onError, onReady, wireframe, autoRotate, resetSignal, viewRequest }: Viewer3DProps) {
  const viewerRoot = useRef<HTMLDivElement>(null);
  const controls = useRef<OrbitControlsImpl>(null);
  const [cameraDistance, setCameraDistance] = useState<number | null>(null);
  const [modelRadius, setModelRadius] = useState<number | null>(null);
  const [modelReady, setModelReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [modelScene, setModelScene] = useState<Group | null>(null);
  const onModelReady = useCallback((radius: number, dimensions: ModelDimensions) => {
    setModelRadius(radius);
    setModelReady(true);
    onReady({
      width: dimensions.width * MODEL_MILLIMETERS_PER_UNIT,
      height: dimensions.height * MODEL_MILLIMETERS_PER_UNIT,
      depth: dimensions.depth * MODEL_MILLIMETERS_PER_UNIT,
    });
  }, [onReady]);

  useEffect(() => {
    let cancelled = false;
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.5/");
    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);
    loader.setMeshoptDecoder(typeof MeshoptDecoder === "function" ? MeshoptDecoder() : MeshoptDecoder);
    loader.loadAsync(MODEL_URL)
      .then(({ scene }) => {
        if (!cancelled) setModelScene(scene);
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true);
          onError();
        }
      })
      .finally(() => dracoLoader.dispose());
    return () => { cancelled = true; };
  }, [onError]);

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

  useEffect(() => {
    if (!viewRequest || cameraDistance === null || !controls.current) return;
    const [x, y, z] = VIEW_DIRECTIONS[viewRequest.view];
    const damping = controls.current.enableDamping;
    controls.current.enableDamping = false;
    controls.current.update();
    controls.current.target.set(0, 0, 0);
    controls.current.object.position.set(x * cameraDistance, y * cameraDistance, z * cameraDistance);
    controls.current.update();
    controls.current.enableDamping = damping;
  }, [viewRequest, cameraDistance]);

  return (
    <div className="absolute inset-0 [&_canvas]:!h-full [&_canvas]:!w-full [&_canvas]:block [&_canvas]:touch-none" ref={viewerRoot}>
    <Canvas
      camera={{ position: [0, 0, 4], fov: 45, near: 0.01, far: 10000 }}
      dpr={[1, 1.75]}
      onError={() => {
        setFailed(true);
        onError();
      }}
      onCreated={({ gl }) => {
        gl.setClearColor("#111820", 0);
      }}
    >
      <hemisphereLight args={["#e6edf2", "#c2cbd1", 1]} />
      <directionalLight position={[4, 6, 5]} intensity={1.2} />
      <directionalLight position={[-5, 2, -4]} intensity={0.6} />
      <directionalLight position={[0, -5, 1]} intensity={0.8} />
      <AmbientOcclusion radius={modelRadius} />
      {!failed && modelScene && (
        <ModelErrorBoundary onError={() => { setFailed(true); onError(); }}>
          <Suspense fallback={null}>
            <Model scene={modelScene} wireframe={wireframe} autoRotate={autoRotate} resetSignal={resetSignal} onReady={onModelReady} />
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
    {!modelReady && !failed && <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center text-[13px] text-[#e8eef4]" role="status">Cargando modelo…</div>}
    </div>
  );
}
