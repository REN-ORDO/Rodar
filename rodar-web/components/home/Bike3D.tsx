"use client";

import {
  useLayoutEffect,
  useMemo,
  useRef,
  type MutableRefObject,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/* ═════════════════════════════════════════════════════════════
 * Bicicleta urbana 3D construida por código (sin modelos externos).
 * Unidades ≈ metros. Mira hacia +X; ruedas en el plano XY.
 * El lado de la transmisión (cadena) es +Z, el de los frenos −Z.
 * ════════════════════════════════════════════════════════════ */

const LIME = "#d4fa38";
const TAU = Math.PI * 2;

// Geometría del cuadro
const REAR = new THREE.Vector3(-0.52, 0, 0);
const FRONT = new THREE.Vector3(0.53, 0, 0);
const BB = new THREE.Vector3(-0.06, -0.05, 0);
const SEAT_TOP = new THREE.Vector3(-0.18, 0.46, 0);
const HEAD_TOP = new THREE.Vector3(0.36, 0.53, 0);
const HEAD_BOT = new THREE.Vector3(0.41, 0.34, 0);
const UP = new THREE.Vector3(0, 1, 0);

// Ruedas
const TIRE_R = 0.322; // radio al centro del neumático
const TIRE_T = 0.028; // grosor del neumático
const RIM_SPOKE_R = 0.268;

// Transmisión (lado +Z)
const DRIVE_Z = 0.075;
const RING_R = 0.097;
const COG_R = 0.04;
const J_UP = new THREE.Vector3(REAR.x + 0.012, -0.078, DRIVE_Z);
const J_LOW = new THREE.Vector3(REAR.x + 0.04, -0.142, DRIVE_Z);
const JOCKEY_R = 0.019;
const CRANK_RATIO = 0.45; // vueltas del plato por vuelta de rueda

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
const mix = (a: THREE.Vector3, b: THREE.Vector3, t: number) =>
  new THREE.Vector3().lerpVectors(a, b, t);

type Mats = ReturnType<typeof makeMaterials>;

function makeMaterials(color: string) {
  return {
    frame: new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.38,
      metalness: 0.25,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    }),
    tire: new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.95 }),
    tread: new THREE.MeshStandardMaterial({ color: "#1d1d1d", roughness: 0.9 }),
    rim: new THREE.MeshStandardMaterial({ color: "#1a1a1a", roughness: 0.32, metalness: 0.85 }),
    accent: new THREE.MeshStandardMaterial({ color: LIME, roughness: 0.45 }),
    spoke: new THREE.MeshStandardMaterial({ color: "#b9bcc0", roughness: 0.22, metalness: 1 }),
    alloy: new THREE.MeshStandardMaterial({ color: "#2b2b2d", roughness: 0.38, metalness: 0.85 }),
    steel: new THREE.MeshStandardMaterial({ color: "#c9ccd0", roughness: 0.2, metalness: 1 }),
    rotor: new THREE.MeshStandardMaterial({ color: "#d9dbde", roughness: 0.3, metalness: 1, side: THREE.DoubleSide }),
    black: new THREE.MeshStandardMaterial({ color: "#141414", roughness: 0.55, metalness: 0.3 }),
    rubber: new THREE.MeshStandardMaterial({ color: "#191919", roughness: 0.85 }),
    leather: new THREE.MeshPhysicalMaterial({ color: "#161616", roughness: 0.6, sheen: 0.4 }),
    cable: new THREE.MeshStandardMaterial({ color: "#101010", roughness: 0.45 }),
    chain: new THREE.MeshStandardMaterial({ color: "#8f9296", roughness: 0.3, metalness: 1 }),
  };
}

/* ── utilidades de geometría ─────────────────────────────── */

/** Geometría de cilindro ya colocada entre dos puntos (para unir muchas en una). */
function cylinderBetween(a: THREE.Vector3, b: THREE.Vector3, r: number, seg: number) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const g = new THREE.CylinderGeometry(r, r, dir.length(), seg, 1);
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5),
    new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()),
    new THREE.Vector3(1, 1, 1),
  );
  g.applyMatrix4(m);
  return g;
}

/** Cilindro (opcionalmente cónico) entre dos puntos. */
function Tube({
  from,
  to,
  r = 0.02,
  r2,
  material,
  seg = 24,
}: {
  from: THREE.Vector3;
  to: THREE.Vector3;
  r?: number;
  r2?: number;
  material: THREE.Material;
  seg?: number;
}) {
  const { pos, quat, len } = useMemo(() => {
    const dir = new THREE.Vector3().subVectors(to, from);
    return {
      len: dir.length(),
      pos: new THREE.Vector3().addVectors(from, to).multiplyScalar(0.5),
      quat: new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize()),
    };
  }, [from, to]);
  return (
    <mesh position={pos} quaternion={quat} material={material}>
      <cylinderGeometry args={[r2 ?? r, r, len, seg, 1]} />
    </mesh>
  );
}

/** Tubo que sigue una curva suave por varios puntos. */
function Curve({
  points,
  r,
  material,
  seg = 48,
}: {
  points: THREE.Vector3[];
  r: number;
  material: THREE.Material;
  seg?: number;
}) {
  const geo = useMemo(() => {
    const c = new THREE.CatmullRomCurve3(points, false, "centripetal");
    return new THREE.TubeGeometry(c, seg, r, 12, false);
  }, [points, r, seg]);
  return <mesh geometry={geo} material={material} />;
}

/** Esfera para suavizar uniones (soldaduras). */
function Joint({ at, r, material }: { at: THREE.Vector3; r: number; material: THREE.Material }) {
  return (
    <mesh position={at} material={material}>
      <sphereGeometry args={[r, 24, 16]} />
    </mesh>
  );
}

/** Perfil dentado (plato, piñón, roldana). */
function gearShape(teeth: number, rOut: number, rRoot: number, hole: number) {
  const s = new THREE.Shape();
  const step = TAU / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const pts: [number, number][] = [
      [a, rRoot],
      [a + step * 0.22, rOut],
      [a + step * 0.5, rOut],
      [a + step * 0.72, rRoot],
    ];
    pts.forEach(([ang, r], k) => {
      const x = Math.cos(ang) * r;
      const y = Math.sin(ang) * r;
      if (i === 0 && k === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    });
  }
  s.closePath();
  if (hole > 0) {
    const h = new THREE.Path();
    h.absarc(0, 0, hole, 0, TAU, true);
    s.holes.push(h);
  }
  return s;
}

/* ── rueda ───────────────────────────────────────────────── */

const PER_ROW = 110;
const ROWS = [-0.62, -0.2, 0.2, 0.62];

function Tread({ mats, t = TIRE_T, knob = 1 }: { mats: Mats; t?: number; knob?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = PER_ROW * ROWS.length;

  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new THREE.Object3D();
    d.up.set(0, 0, 1);
    let i = 0;
    ROWS.forEach((phi, row) => {
      for (let k = 0; k < PER_ROW; k++) {
        const a = ((k + (row % 2) * 0.5) / PER_ROW) * TAU;
        const R = TIRE_R + (t - TIRE_T) * 0.6;
        const rr = R + Math.cos(phi) * t;
        d.position.set(Math.cos(a) * rr, Math.sin(a) * rr, Math.sin(phi) * t);
        d.lookAt(Math.cos(a) * R, Math.sin(a) * R, 0);
        d.rotateZ(row % 2 ? 0.5 : -0.5); // patrón en diagonal
        d.updateMatrix();
        m.setMatrixAt(i++, d.matrix);
      }
    });
    m.instanceMatrix.needsUpdate = true;
  }, [count, t]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} material={mats.tread}>
      <boxGeometry args={[0.0085 * knob, 0.013 * knob, 0.006 * knob]} />
    </instancedMesh>
  );
}

function Wheel({
  center,
  spin,
  mats,
  front,
  mtb,
  road,
}: {
  center: THREE.Vector3;
  spin: MutableRefObject<number>;
  mats: Mats;
  front?: boolean;
  mtb?: boolean;
  road?: boolean;
}) {
  const tireT = mtb ? 0.037 : road ? 0.016 : TIRE_T;
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (ref.current) ref.current.rotation.z = -spin.current;
  });

  const geos = useMemo(() => {
    // Rin de doble pared (perfil revolucionado)
    const rimProfile = [
      v(0.299, -0.0115), v(0.303, -0.0105), v(0.304, 0), v(0.303, 0.0105),
      v(0.299, 0.0115), v(0.287, 0.0105), v(0.272, 0.0045), v(0.267, 0),
      v(0.272, -0.0045), v(0.287, -0.0105), v(0.299, -0.0115),
    ].map((p) => new THREE.Vector2(p.x, p.y));
    const rim = new THREE.LatheGeometry(rimProfile, 128);

    // Buje con pestañas
    const hubProfile = [
      [0.006, -0.06], [0.012, -0.06], [0.012, -0.05], [0.019, -0.045],
      [0.019, -0.034], [0.033, -0.031], [0.033, -0.026], [0.017, -0.022],
      [0.016, 0.022], [0.033, 0.026], [0.033, 0.031], [0.019, 0.034],
      [0.019, 0.045], [0.012, 0.05], [0.012, 0.06], [0.006, 0.06],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const hub = new THREE.LatheGeometry(hubProfile, 40);

    // Disco de freno perforado
    const rotor = new THREE.Shape();
    rotor.absarc(0, 0, 0.08, 0, TAU, false);
    const inner = new THREE.Path();
    inner.absarc(0, 0, 0.058, 0, TAU, true);
    rotor.holes.push(inner);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU;
      const h = new THREE.Path();
      h.absarc(Math.cos(a) * 0.069, Math.sin(a) * 0.069, 0.0034, 0, TAU, true);
      rotor.holes.push(h);
    }
    const rotorGeo = new THREE.ExtrudeGeometry(rotor, { depth: 0.0018, bevelEnabled: false, curveSegments: 48 });

    // Radios cruzados (32, cruce de 3)
    const spokes: [THREE.Vector3, THREE.Vector3][] = [];
    for (let i = 0; i < 32; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const ar = (i / 32) * TAU;
      const dir = Math.floor(i / 2) % 2 === 0 ? 1 : -1;
      const ah = ar + dir * 0.95;
      spokes.push([
        v(Math.cos(ah) * 0.03, Math.sin(ah) * 0.03, side * 0.0285),
        v(Math.cos(ar) * RIM_SPOKE_R, Math.sin(ar) * RIM_SPOKE_R, side * 0.003),
      ]);
    }
    // Todos los radios (y todos los niples) en UNA sola geometría:
    // 64 piezas por rueda pasan a 2 → muchas menos llamadas de dibujo
    const spokeGeo = mergeGeometries(spokes.map(([a, b]) => cylinderBetween(a, b, 0.0013, 6)));
    const nippleGeo = mergeGeometries(spokes.map(([a, b]) => cylinderBetween(b, mix(b, a, 0.04), 0.0024, 6)));
    return { rim, hub, rotorGeo, spokeGeo, nippleGeo };
  }, []);

  return (
    <group position={center}>
      <group ref={ref}>
        {/* neumático + taco */}
        <mesh material={mats.tire}>
          <torusGeometry args={[TIRE_R + (tireT - TIRE_T) * 0.6, tireT, 28, 160]} />
        </mesh>
        {!road && <Tread mats={mats} t={tireT} knob={mtb ? 1.7 : 1} />}
        {/* rin */}
        <mesh geometry={geos.rim} rotation={[Math.PI / 2, 0, 0]} material={mats.rim} />
        {/* calcomanías lima en el rin (ambos lados) */}
        {[0.0118, -0.0118].map((z) =>
          [0, Math.PI].map((rot) => (
            <mesh key={`${z}-${rot}`} position={[0, 0, z]} rotation={[0, 0, rot + 0.4]} material={mats.accent}>
              <ringGeometry args={[0.279, 0.296, 48, 1, 0, Math.PI * 0.32]} />
            </mesh>
          )),
        )}
        {/* buje */}
        <mesh geometry={geos.hub} rotation={[Math.PI / 2, 0, 0]} material={mats.alloy} />
        {/* radios y niples */}
        <mesh geometry={geos.spokeGeo} material={mats.spoke} />
        <mesh geometry={geos.nippleGeo} material={mats.steel} />
        {/* disco de freno (lado −Z) con araña */}
        <mesh geometry={geos.rotorGeo} position={[0, 0, -0.047]} material={mats.rotor} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * TAU + 0.26;
          return (
            <Tube
              key={i}
              from={v(Math.cos(a) * 0.017, Math.sin(a) * 0.017, -0.045)}
              to={v(Math.cos(a) * 0.06, Math.sin(a) * 0.06, -0.046)}
              r={0.0045}
              material={mats.alloy}
              seg={8}
            />
          );
        })}
        {/* piñones (solo trasera, lado +Z) */}
        {!front &&
          [0.062, 0.057, 0.052, 0.047, 0.043, 0.039, 0.035, 0.031, 0.027, 0.024].map((r, i) => (
            <mesh key={r} position={[0, 0, 0.036 + i * 0.0042]} material={mats.steel}>
              <extrudeGeometry
                args={[gearShape(Math.round(r * 700), r, r - 0.004, 0.016), { depth: 0.0018, bevelEnabled: false }]}
              />
            </mesh>
          ))}
      </group>
      {/* eje pasante (no gira) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.black}>
        <cylinderGeometry args={[0.009, 0.009, 0.15, 16]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, front ? 0.074 : 0.078]} material={mats.black}>
        <cylinderGeometry args={[0.014, 0.014, 0.012, 20]} />
      </mesh>
    </group>
  );
}

/* ── cadena animada ─────────────────────────────────────── */

function Chain({ mats, spin }: { mats: Mats; spin: MutableRefObject<number> }) {
  const ref = useRef<THREE.InstancedMesh>(null);

  const { curve, count, len } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    // plato: media vuelta por delante (arriba → abajo)
    for (let a = 95; a >= -95; a -= 19) {
      const r = THREE.MathUtils.degToRad(a);
      pts.push(v(BB.x + Math.cos(r) * RING_R, BB.y + Math.sin(r) * RING_R, DRIVE_Z));
    }
    // roldanas del cambio
    pts.push(v(J_LOW.x + 0.004, J_LOW.y - JOCKEY_R, DRIVE_Z));
    pts.push(v(J_LOW.x - JOCKEY_R, J_LOW.y - 0.004, DRIVE_Z));
    pts.push(v(J_UP.x + JOCKEY_R, J_UP.y - 0.004, DRIVE_Z));
    pts.push(v(J_UP.x + 0.006, J_UP.y + JOCKEY_R, DRIVE_Z));
    // piñón: de abajo, por detrás, hasta arriba
    for (let a = -70; a >= -265; a -= 25) {
      const r = THREE.MathUtils.degToRad(a);
      pts.push(v(REAR.x + Math.cos(r) * COG_R, REAR.y + Math.sin(r) * COG_R, DRIVE_Z));
    }
    const c = new THREE.CatmullRomCurve3(pts, true, "centripetal");
    const l = c.getLength();
    return { curve: c, len: l, count: Math.round(l / 0.0127) };
  }, []);

  const tmp = useMemo(
    () => ({ d: new THREE.Object3D(), t: new THREE.Vector3(), x: new THREE.Vector3(1, 0, 0) }),
    [],
  );

  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    const travel = (spin.current * CRANK_RATIO * RING_R) / len;
    for (let i = 0; i < count; i++) {
      const u = (((i / count + travel) % 1) + 1) % 1;
      curve.getPointAt(u, tmp.d.position);
      curve.getTangentAt(u, tmp.t);
      tmp.d.quaternion.setFromUnitVectors(tmp.x, tmp.t);
      const wide = i % 2 === 0 ? 1.25 : 1;
      tmp.d.scale.set(1, 1, wide);
      tmp.d.updateMatrix();
      m.setMatrixAt(i, tmp.d.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} material={mats.chain}>
      <boxGeometry args={[0.0135, 0.0065, 0.0065]} />
    </instancedMesh>
  );
}

/* ── calcomanía "rodar." para el tubo inferior ───────────── */

function useDecal(frameColor: string) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 160;
    const ctx = c.getContext("2d")!;
    const col = new THREE.Color(frameColor);
    const lum = 0.2126 * col.r + 0.7152 * col.g + 0.0722 * col.b;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = lum > 0.45 ? "#151515" : "#f5f5f0";
    const family =
      getComputedStyle(document.documentElement).getPropertyValue("--font-space-grotesk").trim() ||
      "Arial";
    ctx.font = `italic 700 150px ${family}, Arial, sans-serif`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText("rodar.", c.width / 2, c.height / 2 + 6);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, [frameColor]);
}

/* ── bicicleta completa ─────────────────────────────────── */

export function BikeModel({
  color,
  spin,
  mtb = false,
  road = false,
}: {
  color: string;
  spin: MutableRefObject<number>;
  /** versión de montaña: suspensión y llantas de taco */
  mtb?: boolean;
  /** versión de ruta: manubrio de curva y llantas delgadas lisas */
  road?: boolean;
}) {
  // materiales creados una vez; el color del cuadro se anima
  const mats = useMemo(() => makeMaterials(color), []); // eslint-disable-line react-hooks/exhaustive-deps
  const target = useMemo(() => new THREE.Color(color), [color]);
  useFrame((_, dt) => {
    // se acompasa con la vuelta de la bici (~1 s)
    mats.frame.color.lerp(target, Math.min(1, dt * 3.5));
  });
  const decal = useDecal(color);

  const crankRef = useRef<THREE.Group>(null);
  const pedalL = useRef<THREE.Group>(null);
  const pedalR = useRef<THREE.Group>(null);
  useFrame(() => {
    const a = -spin.current * CRANK_RATIO;
    if (crankRef.current) crankRef.current.rotation.z = a;
    // los pedales se mantienen horizontales
    if (pedalL.current) pedalL.current.rotation.z = -a;
    if (pedalR.current) pedalR.current.rotation.z = -a;
  });

  const g = useMemo(() => {
    // tubo inferior: dirección y ángulo para la calcomanía
    const dtDir = new THREE.Vector3().subVectors(HEAD_BOT, BB);
    const dtAngle = Math.atan2(dtDir.y, dtDir.x);
    const dtMid = mix(BB, HEAD_BOT, 0.52);

    const ringGeo = new THREE.ExtrudeGeometry(gearShape(42, RING_R + 0.0045, RING_R - 0.003, 0.064), {
      depth: 0.004,
      bevelEnabled: false,
    });
    const jockeyGeo = new THREE.ExtrudeGeometry(gearShape(12, JOCKEY_R, JOCKEY_R - 0.004, 0.004), {
      depth: 0.006,
      bevelEnabled: false,
    });

    // biela: forma afinada
    const arm = new THREE.Shape();
    arm.moveTo(-0.021, 0);
    arm.quadraticCurveTo(-0.022, -0.09, -0.013, -0.17);
    arm.absarc(0, -0.17, 0.013, Math.PI, 0, false);
    arm.quadraticCurveTo(0.022, -0.09, 0.021, 0);
    arm.absarc(0, 0, 0.021, 0, Math.PI, false);
    const armGeo = new THREE.ExtrudeGeometry(arm, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 3,
    });

    // sillín (vista superior) extruido hacia arriba
    const sad = new THREE.Shape();
    sad.moveTo(0.13, 0);
    sad.bezierCurveTo(0.13, 0.02, 0.05, 0.022, 0.0, 0.03);
    sad.bezierCurveTo(-0.06, 0.04, -0.12, 0.075, -0.135, 0.065);
    sad.bezierCurveTo(-0.15, 0.04, -0.15, -0.04, -0.135, -0.065);
    sad.bezierCurveTo(-0.12, -0.075, -0.06, -0.04, 0.0, -0.03);
    sad.bezierCurveTo(0.05, -0.022, 0.13, -0.02, 0.13, 0);
    const saddleGeo = new THREE.ExtrudeGeometry(sad, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 6,
      curveSegments: 24,
    });

    // puño con relieve
    const gripProfile: THREE.Vector2[] = [];
    for (let i = 0; i <= 40; i++) {
      const y = (i / 40) * 0.13 - 0.065;
      gripProfile.push(new THREE.Vector2(0.0165 + (i % 4 < 2 ? 0.0012 : 0), y));
    }
    const gripGeo = new THREE.LatheGeometry(gripProfile, 24);

    // pedal tipo plataforma
    const pedal = new THREE.Shape();
    pedal.moveTo(-0.05, -0.045);
    pedal.lineTo(0.05, -0.045);
    pedal.lineTo(0.05, 0.045);
    pedal.lineTo(-0.05, 0.045);
    pedal.closePath();
    const pedalHole = new THREE.Path();
    pedalHole.moveTo(-0.036, -0.032);
    pedalHole.lineTo(0.036, -0.032);
    pedalHole.lineTo(0.036, 0.032);
    pedalHole.lineTo(-0.036, 0.032);
    pedalHole.closePath();
    pedal.holes.push(pedalHole);
    const pedalGeo = new THREE.ExtrudeGeometry(pedal, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.002,
      bevelSegments: 2,
    });

    return { dtAngle, dtMid, ringGeo, jockeyGeo, armGeo, saddleGeo, gripGeo, pedalGeo };
  }, []);

  // puntos del cuadro con separación lateral
  const z = 0.066;
  const SEAT_CLUSTER = mix(SEAT_TOP, BB, 0.08);
  const BAR_Y = 0.625;
  const BAR_X = 0.415;
  const barPts = useMemo(
    () => [
      v(BAR_X - 0.035, BAR_Y + 0.01, -0.33),
      v(BAR_X - 0.012, BAR_Y + 0.006, -0.2),
      v(BAR_X, BAR_Y, -0.06),
      v(BAR_X, BAR_Y, 0.06),
      v(BAR_X - 0.012, BAR_Y + 0.006, 0.2),
      v(BAR_X - 0.035, BAR_Y + 0.01, 0.33),
    ],
    [],
  );

  return (
    <group position={[0, -0.17, 0]}>
      {/* ═════ cuadro ═════ */}
      <Tube from={BB} to={HEAD_BOT} r={0.028} r2={0.024} material={mats.frame} />
      <Tube from={mix(SEAT_TOP, BB, 0.02)} to={mix(HEAD_TOP, HEAD_BOT, 0.12)} r={0.0185} r2={0.021} material={mats.frame} />
      <Tube from={BB} to={SEAT_TOP} r={0.02} r2={0.0175} material={mats.frame} />
      <Tube from={v(HEAD_BOT.x + 0.004, HEAD_BOT.y - 0.012)} to={v(HEAD_TOP.x - 0.002, HEAD_TOP.y + 0.006)} r={0.03} r2={0.025} material={mats.frame} />
      <Joint at={BB} r={0.031} material={mats.frame} />
      <Joint at={SEAT_CLUSTER} r={0.02} material={mats.frame} />
      {/* caja del pedalier */}
      <mesh position={BB} rotation={[Math.PI / 2, 0, 0]} material={mats.frame}>
        <cylinderGeometry args={[0.024, 0.024, 0.086, 28]} />
      </mesh>
      {/* abrazadera de tija */}
      <mesh position={mix(SEAT_TOP, v(-0.235, 0.66), 0.02)} rotation={[0, 0, 0.27]} material={mats.black}>
        <cylinderGeometry args={[0.022, 0.022, 0.02, 24]} />
      </mesh>
      {/* placa lima en el tubo de dirección */}
      <mesh position={mix(HEAD_BOT, HEAD_TOP, 0.55).add(v(0.027, 0.004))} rotation={[0, Math.PI / 2, -0.25]} material={mats.accent}>
        <circleGeometry args={[0.013, 24]} />
      </mesh>

      {/* vainas y tirantes (curvados) */}
      {[z, -z].map((s) => (
        <group key={s}>
          <Curve
            points={[v(BB.x - 0.01, BB.y + 0.004, s * 0.42), v(BB.x - 0.2, BB.y + 0.02, s * 0.95), v(REAR.x + 0.03, REAR.y + 0.004, s)]}
            r={0.0105}
            material={mats.frame}
          />
          <Curve
            points={[mix(SEAT_TOP, BB, 0.09).setZ(s * 0.3), v(-0.34, 0.24, s * 0.88), v(REAR.x + 0.02, REAR.y + 0.02, s)]}
            r={0.0085}
            material={mats.frame}
          />
          {/* puntera */}
          <mesh position={[REAR.x + 0.012, REAR.y + 0.008, s]} material={mats.frame}>
            <boxGeometry args={[0.05, 0.035, 0.008]} />
          </mesh>
        </group>
      ))}

      {/* ═════ horquilla ═════ */}
      <mesh position={v(HEAD_BOT.x + 0.006, HEAD_BOT.y - 0.03)} rotation={[0, 0, -0.27]} material={mats.black}>
        <boxGeometry args={[0.05, 0.03, 0.12]} />
      </mesh>
      {mtb
        ? /* horquilla de suspensión: barras (acero) + botellas */
          [0.058, -0.058].map((s) => {
            const top = v(HEAD_BOT.x + 0.012, HEAD_BOT.y - 0.03, s);
            const mid = mix(top, v(FRONT.x, FRONT.y, s), 0.5);
            return (
              <group key={s}>
                <Tube from={top} to={mid} r={0.0145} material={mats.steel} />
                <Tube from={mix(top, mid, 0.85)} to={v(FRONT.x + 0.004, FRONT.y - 0.01, s)} r={0.021} r2={0.019} material={mats.black} />
                <mesh position={mix(top, mid, 0.86)} rotation={[0, 0, -0.33]} material={mats.rubber}>
                  <cylinderGeometry args={[0.023, 0.023, 0.008, 20]} />
                </mesh>
              </group>
            );
          })
        : [0.052, -0.052].map((s) => (
            <Curve
              key={s}
              points={[v(HEAD_BOT.x + 0.008, HEAD_BOT.y - 0.04, s), v(0.47, 0.14, s * 1.02), v(FRONT.x - 0.004, FRONT.y + 0.03, s * 1.06), v(FRONT.x, FRONT.y, s * 1.08)]}
              r={0.0125}
              material={mats.black}
            />
          ))}
      {mtb && (
        /* arco de la horquilla */
        <Curve
          points={[v(0.47, 0.17, 0.058), v(0.5, 0.21, 0), v(0.47, 0.17, -0.058)]}
          r={0.011}
          material={mats.black}
        />
      )}
      {/* juego de dirección y espaciadores */}
      <Tube from={v(HEAD_TOP.x - 0.002, HEAD_TOP.y + 0.006)} to={v(HEAD_TOP.x - 0.006, HEAD_TOP.y + 0.022)} r={0.024} material={mats.black} />
      <Tube from={v(HEAD_TOP.x - 0.006, HEAD_TOP.y + 0.022)} to={v(HEAD_TOP.x - 0.01, HEAD_TOP.y + 0.04)} r={0.02} material={mats.alloy} />
      <Tube from={v(HEAD_BOT.x + 0.006, HEAD_BOT.y - 0.012)} to={v(HEAD_BOT.x + 0.008, HEAD_BOT.y - 0.022)} r={0.032} material={mats.black} />

      {/* ═════ potencia y manubrio ═════ */}
      <Tube from={v(HEAD_TOP.x - 0.01, HEAD_TOP.y + 0.04)} to={v(HEAD_TOP.x - 0.014, HEAD_TOP.y + 0.08)} r={0.018} material={mats.black} />
      <Tube from={v(HEAD_TOP.x - 0.014, HEAD_TOP.y + 0.074)} to={v(BAR_X, BAR_Y)} r={0.017} r2={0.019} material={mats.black} />
      <mesh position={[BAR_X, BAR_Y, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.black}>
        <cylinderGeometry args={[0.022, 0.022, 0.045, 24]} />
      </mesh>
      {road ? (
        /* manubrio de ruta (curva) con manetas integradas */
        <>
          <Tube from={v(BAR_X, BAR_Y, -0.2)} to={v(BAR_X, BAR_Y, 0.2)} r={0.0118} material={mats.black} />
          {[1, -1].map((s) => (
            <group key={s}>
              <Curve
                points={[
                  v(BAR_X, BAR_Y, s * 0.19), v(BAR_X + 0.06, BAR_Y + 0.004, s * 0.205),
                  v(BAR_X + 0.1, BAR_Y - 0.04, s * 0.21), v(BAR_X + 0.085, BAR_Y - 0.11, s * 0.21),
                  v(BAR_X + 0.03, BAR_Y - 0.135, s * 0.205), v(BAR_X - 0.03, BAR_Y - 0.125, s * 0.2),
                ]}
                r={0.0125}
                material={mats.rubber}
                seg={64}
              />
              {/* maneta tipo "hood" */}
              <mesh position={[BAR_X + 0.075, BAR_Y + 0.018, s * 0.207]} rotation={[0, 0, -0.35]} material={mats.black}>
                <capsuleGeometry args={[0.014, 0.045, 6, 12]} />
              </mesh>
              <Curve
                points={[v(BAR_X + 0.09, BAR_Y + 0.0, s * 0.207), v(BAR_X + 0.105, BAR_Y - 0.06, s * 0.207), v(BAR_X + 0.09, BAR_Y - 0.1, s * 0.205)]}
                r={0.006}
                material={mats.alloy}
              />
            </group>
          ))}
        </>
      ) : (
        <Curve points={barPts} r={0.0112} material={mats.black} seg={64} />
      )}
      {/* puños */}
      {!road && [1, -1].map((s) => (
        <group key={s}>
          <mesh geometry={g.gripGeo} position={[BAR_X - 0.03, BAR_Y + 0.009, s * 0.265]} rotation={[Math.PI / 2, 0, 0.18 * s]} material={mats.rubber} />
          <mesh position={[BAR_X - 0.036, BAR_Y + 0.01, s * 0.334]} rotation={[Math.PI / 2, 0, 0]} material={mats.alloy}>
            <cylinderGeometry args={[0.019, 0.019, 0.008, 20]} />
          </mesh>
          {/* maneta de freno */}
          <mesh position={[BAR_X - 0.004, BAR_Y + 0.004, s * 0.185]} rotation={[Math.PI / 2, 0, 0]} material={mats.black}>
            <cylinderGeometry args={[0.016, 0.016, 0.022, 16]} />
          </mesh>
          <Curve
            points={[v(BAR_X + 0.01, BAR_Y + 0.01, s * 0.185), v(BAR_X + 0.035, BAR_Y - 0.004, s * 0.22), v(BAR_X + 0.03, BAR_Y - 0.012, s * 0.29)]}
            r={0.0055}
            material={mats.alloy}
          />
        </group>
      ))}
      {/* mando de cambios (derecha) */}
      {!road && (
        <mesh position={[BAR_X - 0.01, BAR_Y - 0.022, 0.21]} rotation={[0.2, 0, 0.2]} material={mats.black}>
          <boxGeometry args={[0.04, 0.025, 0.03]} />
        </mesh>
      )}

      {/* ═════ tija y sillín ═════ */}
      <Tube from={SEAT_TOP} to={v(-0.236, 0.665)} r={0.0135} material={mats.alloy} />
      <mesh position={[-0.238, 0.668, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.black}>
        <cylinderGeometry args={[0.012, 0.012, 0.05, 16]} />
      </mesh>
      {[0.022, -0.022].map((s) => (
        <Curve key={s} points={[v(-0.33, 0.69, s * 1.6), v(-0.26, 0.672, s), v(-0.14, 0.685, s * 0.7)]} r={0.0032} material={mats.steel} />
      ))}
      <mesh geometry={g.saddleGeo} position={[-0.245, 0.684, 0]} rotation={[-Math.PI / 2, 0, -0.04]} material={mats.leather} />

      {/* ═════ transmisión ═════ */}
      <group position={BB}>
        <group ref={crankRef}>
          {/* plato dentado + araña */}
          <mesh geometry={g.ringGeo} position={[0, 0, DRIVE_Z - 0.002]} material={mats.alloy} />
          {[0, 1, 2, 3].map((i) => {
            const a = (i / 4) * TAU + 0.5;
            return (
              <Tube key={i} from={v(0, 0, 0.068)} to={v(Math.cos(a) * 0.068, Math.sin(a) * 0.068, 0.072)} r={0.008} r2={0.005} material={mats.black} seg={10} />
            );
          })}
          {/* bielas */}
          <mesh geometry={g.armGeo} position={[0, 0, 0.082]} material={mats.black} />
          <mesh geometry={g.armGeo} position={[0, 0, -0.082]} rotation={[Math.PI, 0, 0]} material={mats.black} />
          {/* pedales (se mantienen nivelados) */}
          <group position={[0, -0.17, 0.13]}>
            <group ref={pedalR}>
              <mesh geometry={g.pedalGeo} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.008, 0.045]} material={mats.black} />
            </group>
          </group>
          <group position={[0, 0.17, -0.13]}>
            <group ref={pedalL}>
              <mesh geometry={g.pedalGeo} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.008, 0.045]} material={mats.black} />
            </group>
          </group>
          <Tube from={v(0, -0.17, 0.09)} to={v(0, -0.17, 0.135)} r={0.005} material={mats.steel} seg={10} />
          <Tube from={v(0, 0.17, -0.09)} to={v(0, 0.17, -0.135)} r={0.005} material={mats.steel} seg={10} />
          {/* tornillo central */}
          <mesh position={[0, 0, 0.096]} rotation={[Math.PI / 2, 0, 0]} material={mats.alloy}>
            <cylinderGeometry args={[0.011, 0.011, 0.006, 6]} />
          </mesh>
        </group>
      </group>

      <Chain mats={mats} spin={spin} />

      {/* cambio trasero */}
      <group>
        <Curve points={[v(REAR.x + 0.01, REAR.y - 0.01, 0.07), v(REAR.x + 0.005, REAR.y - 0.04, 0.09), v(J_UP.x + 0.004, J_UP.y + 0.02, 0.09)]} r={0.008} material={mats.black} />
        <mesh position={[REAR.x + 0.002, REAR.y - 0.035, 0.093]} rotation={[0, 0, 0.6]} material={mats.black}>
          <boxGeometry args={[0.04, 0.022, 0.018]} />
        </mesh>
        {[0.065, 0.086].map((pz) => (
          <mesh
            key={pz}
            position={[(J_UP.x + J_LOW.x) / 2, (J_UP.y + J_LOW.y) / 2, pz]}
            rotation={[0, 0, Math.atan2(J_LOW.y - J_UP.y, J_LOW.x - J_UP.x)]}
            material={mats.black}
          >
            <boxGeometry args={[J_UP.distanceTo(J_LOW) + 0.035, 0.026, 0.003]} />
          </mesh>
        ))}
        {[J_UP, J_LOW].map((j, i) => (
          <mesh key={i} geometry={g.jockeyGeo} position={[j.x, j.y, DRIVE_Z - 0.003]} material={mats.alloy} />
        ))}
      </group>

      {/* pinzas de freno (lado −Z) */}
      <mesh position={[REAR.x + 0.07, REAR.y + 0.05, -0.068]} rotation={[0, 0, 0.5]} material={mats.black}>
        <boxGeometry args={[0.06, 0.028, 0.026]} />
      </mesh>
      <mesh position={[FRONT.x - 0.04, FRONT.y + 0.06, -0.07]} rotation={[0, 0, -0.9]} material={mats.black}>
        <boxGeometry args={[0.06, 0.028, 0.026]} />
      </mesh>

      {/* cables y fundas */}
      <Curve
        points={[
          v(BAR_X - 0.01, BAR_Y - 0.02, 0.2), v(BAR_X + 0.06, BAR_Y - 0.08, 0.12), v(HEAD_TOP.x + 0.03, HEAD_TOP.y - 0.06, 0.035),
          mix(HEAD_BOT, BB, 0.15).add(v(0, -0.03, 0.02)), mix(HEAD_BOT, BB, 0.75).add(v(0, -0.03, 0.02)),
          v(BB.x - 0.04, BB.y - 0.03, 0.04), v(-0.3, -0.03, 0.068), v(REAR.x + 0.05, -0.025, 0.08), v(REAR.x + 0.012, -0.03, 0.093),
        ]}
        r={0.0032}
        material={mats.cable}
        seg={120}
      />
      <Curve
        points={[v(BAR_X - 0.004, BAR_Y - 0.01, -0.185), v(BAR_X + 0.08, BAR_Y - 0.07, -0.13), v(0.47, 0.38, -0.07), v(0.49, 0.16, -0.065), v(FRONT.x - 0.04, FRONT.y + 0.075, -0.07)]}
        r={0.0032}
        material={mats.cable}
        seg={80}
      />
      <Curve
        points={[
          v(BAR_X - 0.004, BAR_Y - 0.01, 0.185), v(BAR_X + 0.07, BAR_Y - 0.09, 0.08), v(HEAD_TOP.x + 0.025, HEAD_TOP.y - 0.08, -0.03),
          mix(HEAD_BOT, BB, 0.2).add(v(0, -0.028, -0.022)), mix(HEAD_BOT, BB, 0.8).add(v(0, -0.028, -0.022)),
          v(BB.x - 0.05, BB.y - 0.02, -0.045), v(-0.33, -0.012, -0.072), v(REAR.x + 0.08, REAR.y + 0.035, -0.07),
        ]}
        r={0.0032}
        material={mats.cable}
        seg={120}
      />

      {/* calcomanías "rodar." en el tubo inferior */}
      {[1, -1].map((s) => (
        <mesh
          key={s}
          position={[g.dtMid.x, g.dtMid.y, s * 0.0265]}
          rotation={[0, s === 1 ? 0 : Math.PI, s === 1 ? g.dtAngle : -g.dtAngle]}
        >
          <planeGeometry args={[0.26, 0.0406]} />
          <meshStandardMaterial map={decal} transparent roughness={0.35} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      ))}

      {/* ═════ ruedas ═════ */}
      <Wheel center={REAR} spin={spin} mats={mats} mtb={mtb} road={road} />
      <Wheel center={FRONT} spin={spin} mats={mats} front mtb={mtb} road={road} />
    </group>
  );
}

/* ═════════════════════════════════════════════════════════════
 * Escena: BikeJourney calcula la pose (posición en px, tamaño y
 * orientación según el scroll) y aquí se traduce al mundo 3D.
 * ════════════════════════════════════════════════════════════ */

export type BikePose = {
  /** centro en px de viewport */
  x: number;
  y: number;
  /** ancho en px que debe ocupar la bici */
  width: number;
  yaw: number;
  pitch: number;
  roll: number;
  /** giro acumulado de ruedas (rad) */
  spin: number;
  visible: boolean;
};

export type PoseFn = (time: number, viewW: number, viewH: number) => BikePose;

const BIKE_LENGTH = 1.75; // largo del modelo (de llanta a llanta)

// Entrada inicial (primera impresión): duración y curva de salida fuerte
const INTRO_S = 1.25;
const INTRO_DELAY_S = 0.1;
// aproximación de cubic-bezier(0.23, 1, 0.32, 1): arranca rápido, frena suave
const easeOutStrong = (t: number) => 1 - Math.pow(1 - t, 5);

function Rig({
  getPose,
  color,
  turn,
  onReady,
}: {
  getPose: MutableRefObject<PoseFn>;
  color: string;
  turn: number;
  onReady?: () => void;
}) {
  const group = useRef<THREE.Group>(null);
  const spin = useRef(0);
  const extraYaw = useRef(0);
  // la entrada empieza cuando ya se dibujaron unos cuadros (sin tirones
  // por la compilación de sombreadores en el primer cuadro)
  const intro = useRef({ frames: 0, start: -1 });
  const { camera, size } = useThree();

  useFrame((state, dt) => {
    // vuelta completa (tipo tornamesa) en cada cambio de color
    const target = turn * TAU;
    extraYaw.current += (target - extraYaw.current) * (1 - Math.exp(-Math.min(dt, 0.05) * 3.4));
    const gr = group.current;
    if (!gr) return;

    const t = state.clock.elapsedTime;
    const it = intro.current;
    it.frames++;
    if (it.frames === 3) {
      it.start = t;
      onReady?.(); // ahora sí: fundido del lienzo + entrada de la bici
    }
    const raw = it.start < 0 ? 0 : (t - it.start - INTRO_DELAY_S) / INTRO_S;
    const e = easeOutStrong(Math.min(1, Math.max(0, raw)));
    const rest = 1 - e; // 1 al inicio → 0 al terminar

    const p = getPose.current(t, size.width, size.height);
    const cam = camera as THREE.PerspectiveCamera;
    // px → unidades del mundo en el plano z = 0
    const worldH = 2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const k = worldH / size.height;
    // llega girando hasta su ángulo, subiendo un poco y algo más pequeña
    gr.position.set((p.x - size.width / 2) * k, (size.height / 2 - (p.y + rest * 36)) * k, 0);
    gr.scale.setScalar(((p.width * (1 - rest * 0.06)) * k) / BIKE_LENGTH);
    gr.rotation.set(p.pitch, p.yaw + extraYaw.current + rest * 0.95, p.roll, "YXZ");
    gr.visible = p.visible && it.start >= 0;
    // ruedas que vienen girando y se detienen al llegar
    spin.current = p.spin - rest * 7;
  });

  return (
    <group ref={group}>
      <BikeModel color={color} spin={spin} />
    </group>
  );
}

/** Luz de contorno que cambia suavemente al color elegido. */
function AccentLight({ color }: { color: string }) {
  const ref = useRef<THREE.DirectionalLight>(null);
  const target = useMemo(() => new THREE.Color(color), [color]);
  useFrame((_, dt) => {
    ref.current?.color.lerp(target, Math.min(1, dt * 5));
  });
  return <directionalLight ref={ref} position={[-4, 2, -6]} intensity={2.4} color={LIME} />;
}

export default function Bike3D({
  getPose,
  color,
  accent = LIME,
  turn = 0,
  onReady,
}: {
  getPose: MutableRefObject<PoseFn>;
  color: string;
  /** contador de cambios de color (+1 adelante, −1 atrás): cada uno = una vuelta */
  turn?: number;
  /** color de la luz de contorno (sigue al color elegido) */
  accent?: string;
  onReady?: () => void;
}) {
  return (
    <Canvas
      style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 20 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      camera={{ fov: 28, position: [0, 0, 10], near: 0.1, far: 50 }}
    >
      <hemisphereLight args={["#ffffff", "#2a2a2a", 0.55]} />
      <directionalLight position={[2, 6, 7]} intensity={2.4} />
      <directionalLight position={[-6, 3, 3]} intensity={0.9} />
      <AccentLight color={accent} />
      <Environment resolution={512} frames={1}>
        <Lightformer form="rect" intensity={4} position={[0, 5, 2]} rotation-x={Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={2} position={[-6, 1, 3]} rotation-y={Math.PI / 2.5} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[6, 1, 4]} rotation-y={-Math.PI / 2.5} scale={[6, 2, 1]} />
        <Lightformer form="ring" intensity={2.5} color={LIME} position={[4, 0, -5]} scale={3} />
      </Environment>
      <Rig getPose={getPose} color={color} turn={turn} onReady={onReady} />
    </Canvas>
  );
}
