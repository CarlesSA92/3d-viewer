"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Box3, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Sphere, Vector3 } from "three";

export interface ModelDimensions {
  width: number;
  height: number;
  depth: number;
}

interface ModelProps {
  url: string;
  wireframe: boolean;
  onReady: (radius: number, dimensions: ModelDimensions) => void;
  autoRotate?: boolean;
  resetSignal?: number;
}

export default function Model({ url, wireframe, onReady, autoRotate = false, resetSignal = 0 }: ModelProps) {
  const { scene } = useGLTF(url);
  const model = useMemo(() => scene.clone(true), [scene]);
  const group = useRef<Group>(null);
  const rotationGroup = useRef<Group>(null);

  useFrame((_, delta) => {
    if (autoRotate && rotationGroup.current) {
      rotationGroup.current.rotation.y += Math.min(delta, 0.1) * 0.5;
    }
  });

  useEffect(() => {
    if (rotationGroup.current) rotationGroup.current.rotation.y = 0;
  }, [resetSignal]);

  useEffect(() => {
    if (!group.current) return;
    group.current.position.set(0, 0, 0);
    group.current.updateWorldMatrix(true, false);
    const bounds = new Box3().setFromObject(model, true);
    const center = bounds.getCenter(new Vector3());
    const size = bounds.getSize(new Vector3());
    group.current.position.copy(center).negate();
    const radius = bounds.getBoundingSphere(new Sphere()).radius;
    onReady(radius, { width: size.x, height: size.y, depth: size.z });
  }, [model, onReady]);

  useEffect(() => {
    const material = new MeshStandardMaterial({ color: "#afb3b6", roughness: 0.8, metalness: 0 });
    const originalMaterials = new Map<Mesh, Mesh["material"]>();
    model.traverse((object) => {
      if (!(object instanceof Mesh) || object.name === "viewer-wireframe-overlay") return;
      originalMaterials.set(object, object.material);
      object.material = material;
    });
    return () => {
      originalMaterials.forEach((originalMaterial, mesh) => {
        mesh.material = originalMaterial;
      });
      material.dispose();
    };
  }, [model]);

  useEffect(() => {
    const meshes: Mesh[] = [];
    model.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      // The overlay is a child of the source mesh; exclude it from future updates.
      if (object.name === "viewer-wireframe-overlay") return;
      object.castShadow = true;
      object.receiveShadow = true;
      meshes.push(object);
    });

    meshes.forEach((object) => {
      const previousOverlay = object.getObjectByName("viewer-wireframe-overlay");
      if (previousOverlay) {
        object.remove(previousOverlay);
        previousOverlay.traverse((child) => {
          if (child instanceof Mesh) child.material.dispose();
        });
      }
      if (wireframe) {
        const overlay = new Mesh(
          object.geometry,
          new MeshBasicMaterial({
            color: "#000000",
            wireframe: true,
            transparent: true,
            opacity: 1,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -1,
          }),
        );
        overlay.name = "viewer-wireframe-overlay";
        object.add(overlay);
      }
    });
  }, [model, wireframe]);

  return <group ref={rotationGroup}><group ref={group}><primitive object={model} /></group></group>;
}
