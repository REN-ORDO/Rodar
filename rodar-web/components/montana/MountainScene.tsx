"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BikeModel } from "@/components/home/Bike3D";

/* ═════════════════════════════════════════════════════════════
 * Montaña low-poly con un sendero en bucle por donde ruedan
 * tres bicis de montaña. El scroll (progress 0→1) mueve la cámara:
 * vista general → persecución → de lado → aérea.
 * ════════════════════════════════════════════════════════════ */

const CHALK = "#f5f5f0";
const WORLD = 760;
const SEG = 230;

/* ── ruido determinista ─────────────────────────────────── */
function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
}
function fbm(x: number, y: number, oct = 5) {
  let s = 0;
  let amp = 0.5;
  let f = 1;
  for (let i = 0; i < oct; i++) {
    s += amp * noise(x * f, y * f);
    f *= 2.03;
    amp *= 0.5;
  }
  return s;
}
function ridged(x: number, y: number) {
  let s = 0;
  let amp = 0.5;
  let f = 1;
  for (let i = 0; i < 5; i++) {
    const n = 1 - Math.abs(noise(x * f, y * f));
    s += amp * n * n;
    f *= 2.1;
    amp *= 0.5;
  }
  return s;
}
const gauss = (x: number, z: number, cx: number, cz: number, r: number) =>
  Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * r * r));

/** Relieve base (sin aplanar el sendero). */
function baseHeight(x: number, z: number) {
  return (
    78 * gauss(x, z, -30, -230, 120) +
    52 * gauss(x, z, 200, -120, 85) +
    44 * gauss(x, z, -230, -40, 90) +
    26 * gauss(x, z, 60, 60, 120) +
    30 * ridged(x / 85 + 3, z / 85 + 7) * (0.4 + gauss(x, z, 0, -200, 220)) +
    4 * fbm(x / 18, z / 18, 3) -
    10
  );
}

/* ── sendero ─────────────────────────────────────────────── */
type Trail = {
  curve: THREE.CatmullRomCurve3;
  length: number;
  samples: { x: number; z: number; h: number }[];
};

function buildTrail(): Trail {
  // bucle irregular por el valle y la ladera
  const ctrl: THREE.Vector3[] = [];
  const N = 14;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const r = 120 + 34 * Math.sin(a * 3 + 0.6) + 18 * Math.cos(a * 5);
    ctrl.push(new THREE.Vector3(Math.cos(a) * r * 1.25, 0, Math.sin(a) * r * 0.85 + 10));
  }
  const flat = new THREE.CatmullRomCurve3(ctrl, true, "centripetal");
  const S = 420;
  const raw = flat.getSpacedPoints(S).slice(0, S);
  const hs = raw.map((p) => baseHeight(p.x, p.z));
  // suavizar la altura del sendero (ventana circular)
  const W = 10;
  const smooth = hs.map((_, i) => {
    let s = 0;
    for (let k = -W; k <= W; k++) s += hs[(i + k + S) % S];
    return s / (2 * W + 1);
  });
  const samples = raw.map((p, i) => ({ x: p.x, z: p.z, h: smooth[i] }));
  const curve = new THREE.CatmullRomCurve3(
    samples.map((s) => new THREE.Vector3(s.x, s.h, s.z)),
    true,
    "centripetal",
  );
  return { curve, length: curve.getLength(), samples };
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function makeHeightAt(trail: Trail) {
  return (x: number, z: number) => {
    let best = Infinity;
    let bh = 0;
    for (const s of trail.samples) {
      const d = (s.x - x) ** 2 + (s.z - z) ** 2;
      if (d < best) {
        best = d;
        bh = s.h;
      }
    }
    const d = Math.sqrt(best);
    const w = smoothstep(13, 4.5, d);
    return { h: baseHeight(x, z) * (1 - w) + (bh - 0.08) * w, trailW: w };
  };
}

/* ── terreno ─────────────────────────────────────────────── */
function Terrain({ heightAt }: { heightAt: ReturnType<typeof makeHeightAt> }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(WORLD, WORLD, SEG, SEG);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const trailW = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const r = heightAt(x, z);
      pos.setY(i, r.h);
      trailW[i] = r.trailW;
    }
    g.setAttribute("trail", new THREE.BufferAttribute(trailW, 1));
    const flat = g.toNonIndexed();
    flat.computeVertexNormals();

    // color por cara: sendero, pasto, roca, nieve
    const p = flat.attributes.position as THREE.BufferAttribute;
    const n = flat.attributes.normal as THREE.BufferAttribute;
    const tw = flat.attributes.trail as THREE.BufferAttribute;
    const colors = new Float32Array(p.count * 3);
    const grassA = new THREE.Color("#9ba98a");
    const grassB = new THREE.Color("#7c8b6c");
    const rock = new THREE.Color("#85877f");
    const rockDark = new THREE.Color("#6a6c66");
    const snow = new THREE.Color(CHALK);
    const dirt = new THREE.Color("#cfc6b0");
    const c = new THREE.Color();
    for (let f = 0; f < p.count; f += 3) {
      const y = (p.getY(f) + p.getY(f + 1) + p.getY(f + 2)) / 3;
      const ny = (n.getY(f) + n.getY(f + 1) + n.getY(f + 2)) / 3;
      const cx = (p.getX(f) + p.getX(f + 1) + p.getX(f + 2)) / 3;
      const cz = (p.getZ(f) + p.getZ(f + 1) + p.getZ(f + 2)) / 3;
      const tr = (tw.getX(f) + tw.getX(f + 1) + tw.getX(f + 2)) / 3;
      const jitter = hash(cx * 0.37, cz * 0.53);
      if (y > 58 + jitter * 8 && ny > 0.55) c.copy(snow);
      else if (ny < 0.8) c.copy(rock).lerp(rockDark, jitter);
      else c.copy(grassA).lerp(grassB, fbm(cx / 40, cz / 40, 2) * 0.5 + 0.5 + (jitter - 0.5) * 0.4);
      if (tr > 0.9) c.lerp(dirt, smoothstep(0.9, 0.995, tr) * 0.6);
      for (let k = 0; k < 3; k++) colors.set([c.r, c.g, c.b], (f + k) * 3);
    }
    flat.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    flat.deleteAttribute("trail");
    return flat;
  }, [heightAt]);

  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors flatShading roughness={0.95} />
    </mesh>
  );
}

/** Franja de tierra del sendero. */
function TrailRibbon({ trail }: { trail: Trail }) {
  const geo = useMemo(() => {
    const M = 1400;
    const pos: number[] = [];
    const idx: number[] = [];
    const up = new THREE.Vector3(0, 1, 0);
    const t = new THREE.Vector3();
    const s = new THREE.Vector3();
    const p = new THREE.Vector3();
    for (let i = 0; i <= M; i++) {
      const u = (i / M) % 1;
      trail.curve.getPointAt(u, p);
      trail.curve.getTangentAt(u, t);
      s.crossVectors(t, up).normalize();
      const w = 1.25 + 0.25 * Math.sin(i * 0.05);
      pos.push(p.x + s.x * w, p.y + 0.05, p.z + s.z * w);
      pos.push(p.x - s.x * w, p.y + 0.05, p.z - s.z * w);
      if (i < M) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [trail]);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial color="#b9ad92" roughness={1} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-4} />
    </mesh>
  );
}

/** Pinos low-poly (instanciados). */
function Trees({ heightAt }: { heightAt: ReturnType<typeof makeHeightAt> }) {
  const crown = useRef<THREE.InstancedMesh>(null);
  const trunk = useRef<THREE.InstancedMesh>(null);
  const COUNT = 900;

  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    const col = new THREE.Color();
    let n = 0;
    for (let i = 0; i < COUNT * 4 && n < COUNT; i++) {
      const x = (hash(i * 1.7, 3.1) - 0.5) * WORLD * 0.92;
      const z = (hash(i * 2.3, 8.9) - 0.5) * WORLD * 0.92;
      const r = heightAt(x, z);
      if (r.trailW > 0.02 || r.h > 46 || r.h < -6) continue;
      // bosque más denso en manchas
      if (fbm(x / 60, z / 60, 2) < -0.05) continue;
      const s = 0.75 + hash(i, 1.3) * 0.9;
      d.position.set(x, r.h, z);
      d.rotation.set(0, hash(i, 4.4) * 6.28, 0);
      d.scale.set(s, s * (0.9 + hash(i, 7.7) * 0.5), s);
      d.updateMatrix();
      crown.current?.setMatrixAt(n, d.matrix);
      trunk.current?.setMatrixAt(n, d.matrix);
      col.set("#3f4d3c").lerp(new THREE.Color("#556650"), hash(i, 9.9));
      crown.current?.setColorAt(n, col);
      n++;
    }
    if (crown.current) {
      crown.current.count = n;
      crown.current.instanceMatrix.needsUpdate = true;
      if (crown.current.instanceColor) crown.current.instanceColor.needsUpdate = true;
    }
    if (trunk.current) {
      trunk.current.count = n;
      trunk.current.instanceMatrix.needsUpdate = true;
    }
  }, [heightAt]);

  return (
    <>
      <instancedMesh ref={crown} args={[undefined, undefined, COUNT]} castShadow>
        <coneGeometry args={[1.6, 6.5, 7]} />
        <meshStandardMaterial flatShading roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={trunk} args={[undefined, undefined, COUNT]}>
        <cylinderGeometry args={[0.22, 0.3, 2.2, 6]} />
        <meshStandardMaterial color="#4a3f33" roughness={1} />
      </instancedMesh>
    </>
  );
}

/* ── bicis y cámara ──────────────────────────────────────── */

const BIKES = [
  { color: "#d4fa38", gap: 0, lane: 0.25 },
  { color: "#e8661c", gap: 7.5, lane: -0.35 },
  { color: "#1f4e5a", gap: 15.5, lane: 0.3 },
];
const SPEED = 6.5; // m/s
const WHEEL_R = 0.36;

type Frame = { pos: THREE.Vector3; f: THREE.Vector3; side: THREE.Vector3; up: THREE.Vector3 };

// cámara: [progress, desplazamiento (adelante, arriba, lado), mirar (adelante, arriba, lado)]
const KEYS: [number, [number, number, number], [number, number, number]][] = [
  [0.0, [15, 6.5, 13], [-9, 0.6, -3]],
  [0.3, [-6.2, 2.1, 1.4], [6, 0.9, -1.6]],
  [0.62, [-7, 1.9, 8.5], [-9.5, 0.6, 0]],
  [0.92, [-24, 46, 14], [8, 0, 0]],
  [1.0, [-24, 46, 14], [8, 0, 0]],
];

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function sampleKeys(p: number) {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
  const [p0, o0, l0] = KEYS[i];
  const [p1, o1, l1] = KEYS[i + 1];
  const t = ease(Math.min(1, Math.max(0, (p - p0) / (p1 - p0 || 1))));
  const lerp3 = (a: number[], b: number[]) => a.map((x, k) => x + (b[k] - x) * t) as [number, number, number];
  return { off: lerp3(o0, o1), look: lerp3(l0, l1) };
}

function Rider({
  trail,
  color,
  gap,
  lane,
  dist,
  onFrame,
}: {
  trail: Trail;
  color: string;
  gap: number;
  lane: number;
  dist: MutableRefObject<number>;
  onFrame?: (f: Frame) => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const spin = useRef(0);
  const tmp = useMemo(
    () => ({
      p: new THREE.Vector3(),
      t: new THREE.Vector3(),
      s: new THREE.Vector3(),
      u: new THREE.Vector3(),
      m: new THREE.Matrix4(),
      Y: new THREE.Vector3(0, 1, 0),
    }),
    [],
  );

  // sombra solo de las piezas grandes (cuadro, ruedas, sillín): las pequeñas
  // no se notan en la sombra y duplicaban el trabajo de dibujo
  useEffect(() => {
    ref.current?.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
      m.castShadow = (m.geometry.boundingSphere?.radius ?? 0) > 0.07;
    });
  }, []);

  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    const d = dist.current - gap;
    const u = (((d / trail.length) % 1) + 1) % 1;
    trail.curve.getPointAt(u, tmp.p);
    trail.curve.getTangentAt(u, tmp.t).normalize();
    tmp.s.crossVectors(tmp.t, tmp.Y).normalize();
    tmp.u.crossVectors(tmp.s, tmp.t).normalize();
    tmp.m.makeBasis(tmp.t, tmp.u, tmp.s);
    g.quaternion.setFromRotationMatrix(tmp.m);
    g.position.copy(tmp.p).addScaledVector(tmp.s, lane).addScaledVector(tmp.u, 0.53);
    spin.current = d / WHEEL_R;
    onFrame?.({ pos: tmp.p, f: tmp.t, side: tmp.s, up: tmp.u });
  });

  return (
    <group ref={ref}>
      <BikeModel color={color} spin={spin} mtb />
    </group>
  );
}

function Director({
  progress,
  lead,
  heightAt,
  mouse,
  reduce,
  onHud,
}: {
  progress: MutableRefObject<number>;
  lead: MutableRefObject<Frame | null>;
  heightAt: ReturnType<typeof makeHeightAt>;
  mouse: MutableRefObject<{ x: number; y: number }>;
  reduce: boolean;
  onHud?: (text: string) => void;
}) {
  const { camera } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null);
  const state = useRef({ pos: new THREE.Vector3(), look: new THREE.Vector3(), init: false, frame: 0 });
  const tmpRef = useRef({ want: new THREE.Vector3(), look: new THREE.Vector3() });

  useFrame((_, dt) => {
    const L = lead.current;
    if (!L) return;
    const tmp = tmpRef.current;
    const { off, look } = sampleKeys(progress.current);
    const mx = mouse.current.x;
    const my = mouse.current.y;
    tmp.want
      .copy(L.pos)
      .addScaledVector(L.f, off[0])
      .addScaledVector(L.up, off[1] - my * 0.6)
      .addScaledVector(L.side, off[2] + mx * 1.4);
    const ground = heightAt(tmp.want.x, tmp.want.z).h + 1.1;
    if (tmp.want.y < ground) tmp.want.y = ground;
    tmp.look.copy(L.pos).addScaledVector(L.f, look[0]).addScaledVector(L.up, look[1]).addScaledVector(L.side, look[2]);

    const s = state.current;
    const k = reduce || !s.init ? 1 : 1 - Math.exp(-dt * 3.2);
    if (!s.init) {
      s.pos.copy(tmp.want);
      s.look.copy(tmp.look);
      s.init = true;
    }
    s.pos.lerp(tmp.want, k);
    s.look.lerp(tmp.look, k);
    camera.position.copy(s.pos);
    camera.lookAt(s.look);

    // el sol sigue a las bicis para que la sombra sea nítida
    if (sun.current) {
      sun.current.position.copy(L.pos).add(new THREE.Vector3(-40, 70, 30));
      sun.current.target.position.copy(L.pos);
      sun.current.target.updateMatrixWorld();
    }

    // indicador en vivo (altitud y pendiente simuladas)
    s.frame++;
    if (onHud && s.frame % 8 === 0) {
      const alt = Math.round(1850 + L.pos.y * 9);
      const grade = Math.round(Math.tan(Math.asin(Math.max(-0.5, Math.min(0.5, L.f.y)))) * 100);
      onHud(`Altitud ${alt.toLocaleString("es-CO")} m · Pendiente ${grade > 0 ? "+" : ""}${grade} %`);
    }
  });

  return (
    <directionalLight
      ref={sun}
      intensity={2.4}
      color="#fff6e8"
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-18}
      shadow-camera-right={18}
      shadow-camera-top={18}
      shadow-camera-bottom={-18}
      shadow-camera-near={1}
      shadow-camera-far={200}
      shadow-bias={-0.0004}
    />
  );
}

function World({
  progress,
  mouse,
  reduce,
  onHud,
  onReady,
}: {
  progress: MutableRefObject<number>;
  mouse: MutableRefObject<{ x: number; y: number }>;
  reduce: boolean;
  onHud?: (text: string) => void;
  onReady?: () => void;
}) {
  const trail = useMemo(() => buildTrail(), []);
  const heightAt = useMemo(() => makeHeightAt(trail), [trail]);
  const dist = useRef(40);
  const lead = useRef<Frame | null>(null);
  const frames = useRef(0);

  useFrame((_, dt) => {
    // avisa cuando ya se dibujaron unos cuadros (sombreadores compilados)
    if (++frames.current === 3) onReady?.();
    if (!reduce) dist.current += Math.min(dt, 0.05) * SPEED;
  });

  return (
    <>
      <color attach="background" args={[CHALK]} />
      <fog attach="fog" args={[CHALK, 90, 430]} />
      <hemisphereLight args={["#ffffff", "#6f7566", 1.1]} />
      <Terrain heightAt={heightAt} />
      <TrailRibbon trail={trail} />
      <Trees heightAt={heightAt} />
      {BIKES.map((b, i) => (
        <Rider
          key={b.color}
          trail={trail}
          color={b.color}
          gap={b.gap}
          lane={b.lane}
          dist={dist}
          onFrame={
            i === 0
              ? (f) => {
                  lead.current = {
                    pos: f.pos.clone(),
                    f: f.f.clone(),
                    side: f.side.clone(),
                    up: f.up.clone(),
                  };
                }
              : undefined
          }
        />
      ))}
      {/* después de las bicis: la cámara usa la posición de este cuadro */}
      <Director progress={progress} lead={lead} heightAt={heightAt} mouse={mouse} reduce={reduce} onHud={onHud} />
    </>
  );
}

export default function MountainScene({
  progress,
  mouse,
  reduce,
  onHud,
  onReady,
}: {
  progress: MutableRefObject<number>;
  mouse: MutableRefObject<{ x: number; y: number }>;
  reduce: boolean;
  onHud?: (text: string) => void;
  onReady?: () => void;
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      style={{ position: "fixed", inset: 0, zIndex: 0 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
      camera={{ fov: 38, near: 0.1, far: 900, position: [0, 40, 60] }}    >
      <World progress={progress} mouse={mouse} reduce={reduce} onHud={onHud} onReady={onReady} />
    </Canvas>
  );
}
