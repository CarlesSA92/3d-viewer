"use client";

import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Box3, Mesh, MeshBasicMaterial, Vector3 } from "three";

interface ModelProps {
  url: string;
  wireframe: boolean;
  onReady: (radius: number) => void;
}

export default function Model({ url, wireframe, onReady }: ModelProps) {
  const { scene } = useGLTF(url);
  const model = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    const bounds = new Box3().setFromObject(model);
    const center = bounds.getCenter(new Vector3());
    const size = bounds.getSize(new Vector3());
    model.position.sub(center);
    const radius = Math.max(size.x, size.y, size.z) * 0.5;

    model.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.castShadow = true;
      object.receiveShadow = true;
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
            color: "#d9e5ed",
            wireframe: true,
            transparent: true,
            opacity: 0.58,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -1,
          }),
        );
        overlay.name = "viewer-wireframe-overlay";
        overlay.position.copy(object.position);
        overlay.quaternion.copy(object.quaternion);
        overlay.scale.copy(object.scale);
        object.add(overlay);
      }
    });
    onReady(radius);
  }, [model, onReady, wireframe]);

  return <primitive object={model} />;
}
