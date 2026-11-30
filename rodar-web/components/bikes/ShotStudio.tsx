"use client";

import { useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { BikeModel } from "@/components/home/Bike3D";
import { saveShot, type ShotSpec } from "./BikeShots";

const W = 1000;
const H = 600;
const BIKE_LENGTH = 1.75;

/** Dibuja cada bici, espera unos cuadros a que todo cargue y la captura. */
function Shooter({ specs }: { specs: ShotSpec[] }) {
  // siempre se dibuja la primera pendiente; al guardarla, la lista se actualiza
  const spec = specs[0];
  const frames = useRef({ key: "", n: 0 });
  const spin = useRef(0);
  const { gl, camera, size } = useThree();

  useFrame(() => {
    if (!spec) return;
    const f = frames.current;
    if (f.key !== spec.key) {
      f.key = spec.key;
      f.n = 0;
    }
    f.n++;
    if (f.n === 4) saveShot(spec.key, gl.domElement.toDataURL("image/webp", 0.92));
  });

  if (!spec) return null;

  const cam = camera as THREE.PerspectiveCamera;
  const worldH = 2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
  const worldW = worldH * (size.width / size.height);
  const scale = (worldW * 0.86) / BIKE_LENGTH;

  return (
    <group key={spec.key} position={[0, -0.08, 0]} scale={scale} rotation={[0.1, -0.42, 0, "YXZ"]}>
      <BikeModel color={spec.color} spin={spin} mtb={spec.variant === "mtb"} road={spec.variant === "road"} />
    </group>
  );
}

export default function ShotStudio({ specs }: { specs: ShotSpec[] }) {
  return (
    <div
      aria-hidden="true"
      style={{ position: "fixed", left: -10000, top: 0, width: W, height: H, pointerEvents: "none" }}
    >
      <Canvas
        dpr={1}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping }}
        camera={{ fov: 26, position: [0, 0, 10], near: 0.1, far: 50 }}
        style={{ width: W, height: H }}
      >
        <hemisphereLight args={["#ffffff", "#2a2a2a", 0.6]} />
        <directionalLight position={[2, 6, 7]} intensity={2.4} />
        <directionalLight position={[-6, 3, 3]} intensity={0.9} />
        <directionalLight position={[-4, 2, -6]} intensity={2} color="#d4fa38" />
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={4} position={[0, 5, 2]} rotation-x={Math.PI / 2} scale={[10, 3, 1]} />
          <Lightformer form="rect" intensity={2} position={[-6, 1, 3]} rotation-y={Math.PI / 2.5} scale={[8, 3, 1]} />
          <Lightformer form="rect" intensity={1.5} position={[6, 1, 4]} rotation-y={-Math.PI / 2.5} scale={[6, 2, 1]} />
        </Environment>
        <Shooter specs={specs} />
      </Canvas>
    </div>
  );
}
