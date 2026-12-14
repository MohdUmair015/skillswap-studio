import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { useReducedMotion } from "motion/react";
import * as THREE from "three";
import { ExchangeSymbol } from "./Brand";

const COLORS = { forest: "#173D30", dark: "#10271F", lime: "#C9F66F", cream: "#F7F6F0", peach: "#FFBD91", lavender: "#BEB6F4" };

function CreditCoin({ position, color = COLORS.lime, scale = 1 }: { position: [number, number, number]; color?: string; scale?: number }) {
  return (
    <group position={position} scale={scale} rotation={[0.35, 0.25, -0.2]}>
      <mesh castShadow><cylinderGeometry args={[0.52, 0.52, 0.16, 40]} /><meshStandardMaterial color={color} roughness={0.32} metalness={0.18} /></mesh>
      <mesh position={[0, 0.086, 0]}><torusGeometry args={[0.39, 0.022, 10, 40]} /><meshStandardMaterial color={COLORS.forest} roughness={0.6} /></mesh>
      <mesh position={[0, 0.095, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.19, 0.045, 10, 28, Math.PI * 1.5]} /><meshStandardMaterial color={COLORS.forest} roughness={0.55} /></mesh>
      <mesh position={[0, -0.095, 0]} rotation={[Math.PI / 2, 0, Math.PI]}><torusGeometry args={[0.19, 0.045, 10, 28, Math.PI * 1.5]} /><meshStandardMaterial color={COLORS.forest} roughness={0.55} /></mesh>
    </group>
  );
}

function ExchangeSculpture() {
  return (
    <group rotation={[0.25, -0.15, -0.12]}>
      <group rotation={[0, 0, 0.15]}>
        <mesh castShadow><torusGeometry args={[1.45, 0.27, 24, 72, Math.PI * 1.28]} /><meshStandardMaterial color={COLORS.lime} roughness={0.42} metalness={0.05} /></mesh>
        <mesh position={[1.38, 0.45, 0]} rotation={[0, 0, -0.8]} castShadow><coneGeometry args={[0.47, 0.9, 3]} /><meshStandardMaterial color={COLORS.lime} roughness={0.42} /></mesh>
      </group>
      <group rotation={[0, 0, Math.PI + 0.15]}>
        <mesh castShadow><torusGeometry args={[1.45, 0.27, 24, 72, Math.PI * 1.28]} /><meshStandardMaterial color={COLORS.cream} roughness={0.5} /></mesh>
        <mesh position={[1.38, 0.45, 0]} rotation={[0, 0, -0.8]} castShadow><coneGeometry args={[0.47, 0.9, 3]} /><meshStandardMaterial color={COLORS.cream} roughness={0.5} /></mesh>
      </group>
      <mesh position={[0, 0, 0.38]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.55, 0.55, 0.22, 48]} /><meshStandardMaterial color={COLORS.forest} roughness={0.3} metalness={0.22} /></mesh>
      <mesh position={[0, 0, 0.51]}><torusGeometry args={[0.36, 0.035, 12, 40]} /><meshStandardMaterial color={COLORS.lime} metalness={0.3} roughness={0.35} /></mesh>
      <mesh position={[0, 0, 0.54]} rotation={[0, 0, 0.5]}><boxGeometry args={[0.38, 0.1, 0.07]} /><meshStandardMaterial color={COLORS.lime} /></mesh>
      <mesh position={[0, 0, 0.54]} rotation={[0, 0, -0.5]}><boxGeometry args={[0.38, 0.1, 0.07]} /><meshStandardMaterial color={COLORS.lime} /></mesh>
    </group>
  );
}

function Books() {
  return <group rotation={[0.2, -0.45, 0.15]}>
    {[COLORS.lavender, COLORS.cream, COLORS.peach].map((color, index) => <group key={color} position={[0, index * 0.25, 0]} rotation={[0, index * 0.15, 0]}>
      <mesh castShadow><boxGeometry args={[1.05, 0.2, 0.75]} /><meshStandardMaterial color={color} roughness={0.75} /></mesh>
      <mesh position={[0.08, 0, 0.39]}><boxGeometry args={[0.78, 0.11, 0.025]} /><meshStandardMaterial color={COLORS.forest} roughness={0.8} /></mesh>
    </group>)}
  </group>;
}

function Laptop() {
  return <group rotation={[0.12, -0.4, -0.08]}>
    <mesh castShadow><boxGeometry args={[1.4, 0.92, 0.1]} /><meshStandardMaterial color={COLORS.forest} roughness={0.5} /></mesh>
    <mesh position={[0, 0, 0.056]}><planeGeometry args={[1.25, 0.77]} /><meshStandardMaterial color={COLORS.dark} roughness={0.65} /></mesh>
    {[[-0.32, 0.2, 0.45, COLORS.lime], [0.05, 0.02, 0.6, COLORS.lavender], [-0.2, -0.16, 0.48, COLORS.peach], [-0.36, -0.3, 0.25, COLORS.cream]].map(([x, y, width, color], index) => <mesh key={index} position={[Number(x), Number(y), 0.065]}><planeGeometry args={[Number(width), 0.045]} /><meshBasicMaterial color={String(color)} /></mesh>)}
    <mesh position={[0, -0.58, 0.3]} rotation={[-0.35, 0, 0]} castShadow><boxGeometry args={[1.55, 0.09, 1.02]} /><meshStandardMaterial color={COLORS.cream} roughness={0.55} /></mesh>
    <mesh position={[0, -0.55, 0.42]} rotation={[-0.35, 0, 0]}><boxGeometry args={[0.42, 0.015, 0.34]} /><meshStandardMaterial color={COLORS.lavender} roughness={0.65} /></mesh>
  </group>;
}

function Headphones() {
  return <group rotation={[0.2, 0.2, -0.2]}>
    <mesh><torusGeometry args={[0.62, 0.12, 18, 48, Math.PI]} /><meshStandardMaterial color={COLORS.peach} roughness={0.65} /></mesh>
    <mesh position={[-0.62, -0.08, 0]} castShadow><capsuleGeometry args={[0.19, 0.28, 8, 16]} /><meshStandardMaterial color={COLORS.forest} roughness={0.5} /></mesh>
    <mesh position={[0.62, -0.08, 0]} castShadow><capsuleGeometry args={[0.19, 0.28, 8, 16]} /><meshStandardMaterial color={COLORS.forest} roughness={0.5} /></mesh>
  </group>;
}

function Pencil() {
  return <group rotation={[0.25, 0, -0.65]}>
    <mesh castShadow><cylinderGeometry args={[0.14, 0.14, 1.35, 6]} /><meshStandardMaterial color={COLORS.lavender} roughness={0.55} /></mesh>
    <mesh position={[0, -0.82, 0]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.14, 0.32, 6]} /><meshStandardMaterial color={COLORS.cream} roughness={0.7} /></mesh>
    <mesh position={[0, -1.01, 0]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.06, 0.12, 6]} /><meshStandardMaterial color={COLORS.forest} /></mesh>
  </group>;
}

function Scene({ reducedMotion, onReady }: { reducedMotion: boolean; onReady: () => void }) {
  const root = useRef<THREE.Group>(null);
  const central = useRef<THREE.Group>(null);
  const orbit = useRef<THREE.Group>(null);
  const floaters = useRef<(THREE.Group | null)[]>([]);
  const announced = useRef(false);
  const bases = useRef<number[]>([]);

  useFrame((state, delta) => {
    if (!announced.current) { announced.current = true; onReady(); }
    const time = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    if (root.current && !reducedMotion) {
      root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, state.pointer.x * 0.16, 4, dt);
      root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, -state.pointer.y * 0.1, 4, dt);
      state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, state.pointer.x * 0.28, 3, dt);
      state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, 0.3 + state.pointer.y * 0.2, 3, dt);
      state.camera.lookAt(0, 0, 0);
    }
    if (central.current) {
      if (!reducedMotion) central.current.rotation.z = Math.sin(time * 0.32) * 0.09;
      const entrance = reducedMotion ? 1 : Math.min(1, time / 1.2);
      central.current.scale.setScalar(0.001 + (1 - Math.pow(1 - entrance, 3)) * 0.999);
    }
    if (orbit.current && !reducedMotion) orbit.current.rotation.z = time * 0.08;
    floaters.current.forEach((object, index) => {
      if (!object) return;
      if (bases.current[index] === undefined) bases.current[index] = object.position.y;
      const entrance = reducedMotion ? 1 : Math.max(0, Math.min(1, (time - 0.35 - index * 0.1) / 0.9));
      object.scale.setScalar(0.001 + (1 - Math.pow(1 - entrance, 3)) * 0.999);
      if (!reducedMotion) {
        object.position.y = (bases.current[index] ?? 0) + Math.sin(time * (0.65 + index * 0.06) + index) * 0.13;
        object.rotation.y += dt * (0.08 + index * 0.012);
      }
    });
  });

  const floaterRef = (index: number) => (node: THREE.Group | null) => { floaters.current[index] = node; };
  return <>
    <ambientLight intensity={0.8} />
    <directionalLight position={[4, 6, 5]} intensity={2.2} color="#FFF6E8" castShadow shadow-mapSize={[1024, 1024]} shadow-normalBias={0.035} shadow-bias={-0.0002} />
    <directionalLight position={[-5, 1, 2]} intensity={1.1} color={COLORS.lavender} />
    <Environment resolution={128}>
      <Lightformer intensity={1.7} position={[0, 5, 0]} scale={[8, 8, 1]} color="#FFF8EA" />
      <Lightformer intensity={0.8} position={[-4, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} color={COLORS.lime} />
    </Environment>
    <group ref={root} position={[0, 0.15, 0]}>
      <group ref={central} scale={0.001}><ExchangeSculpture /></group>
      <group ref={orbit} rotation={[1.15, 0.1, 0.2]}>
        <mesh><torusGeometry args={[2.65, 0.014, 6, 100]} /><meshBasicMaterial color={COLORS.forest} transparent opacity={0.24} /></mesh>
        <mesh rotation={[0.3, 0.6, 0.4]}><torusGeometry args={[3.05, 0.009, 6, 100]} /><meshBasicMaterial color={COLORS.forest} transparent opacity={0.16} /></mesh>
      </group>
      <group ref={floaterRef(0)} position={[-2.45, 1.45, 0.2]} scale={0.001}><CreditCoin position={[0, 0, 0]} scale={0.9} /></group>
      <group ref={floaterRef(1)} position={[2.25, 1.75, -0.3]} scale={0.001}><CreditCoin position={[0, 0, 0]} color={COLORS.peach} scale={0.72} /></group>
      <group ref={floaterRef(2)} position={[2.55, -1.2, 0.5]} scale={0.001}><CreditCoin position={[0, 0, 0]} color={COLORS.lavender} scale={0.8} /></group>
      <group ref={floaterRef(3)} position={[-2.45, -1.15, 0.25]} scale={0.001}><Books /></group>
      <group ref={floaterRef(4)} position={[2.35, 0.35, -0.6]} scale={0.001}><group scale={0.72}><Laptop /></group></group>
      <group ref={floaterRef(5)} position={[-2.05, 0.15, -0.65]} scale={0.001}><group scale={0.85}><Headphones /></group></group>
      <group ref={floaterRef(6)} position={[1.45, -2.05, 0.2]} scale={0.001}><Pencil /></group>
      <mesh position={[-1.1, 2.25, -0.4]} rotation={[0.3, 0.4, 0]}><octahedronGeometry args={[0.16, 0]} /><meshStandardMaterial color={COLORS.peach} roughness={0.6} /></mesh>
      <mesh position={[2.9, -0.2, -0.8]}><sphereGeometry args={[0.1, 16, 16]} /><meshStandardMaterial color={COLORS.lime} /></mesh>
    </group>
    <ContactShadows position={[0, -2.65, 0]} opacity={0.2} scale={9} blur={2.8} far={5} resolution={256} color={COLORS.dark} />
  </>;
}

function StaticFallback() {
  return <div className="relative grid h-full min-h-[360px] place-items-center" aria-label="SkillSwap circular exchange illustration">
    <div className="absolute size-72 rounded-full border border-forest/15" /><div className="absolute size-96 rounded-full border border-dashed border-forest/10" />
    <div className="grid size-48 place-items-center rounded-full bg-lime text-forest soft-shadow"><ExchangeSymbol className="size-32" /></div>
    <div className="absolute right-[14%] top-[18%] size-14 rounded-full bg-peach shadow-lg animate-float-slow" /><div className="absolute bottom-[18%] left-[12%] h-20 w-24 rounded-lg bg-lavender shadow-lg animate-float-slow" />
  </div>;
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override render() { return this.state.failed ? <StaticFallback /> : this.props.children; }
}

export default function HeroScene() {
  const wrapper = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion() ?? false;
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const node = wrapper.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? true), { rootMargin: "100px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={wrapper} className="relative h-[420px] w-full sm:h-[500px] lg:h-[610px]" data-scene-ready="false">
    <SceneBoundary>
      <Suspense fallback={null}>
        <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.3, 8.5], fov: 43 }} frameloop={!visible || reduced ? "demand" : "always"} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} shadows="percentage">
          <Scene reducedMotion={reduced} onReady={() => wrapper.current?.setAttribute("data-scene-ready", "true")} />
        </Canvas>
      </Suspense>
    </SceneBoundary>
    <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Move your pointer · knowledge in motion</p>
  </div>;
}
