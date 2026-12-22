"use client";

import { useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Signature 3D "Knowledge Core": a low-poly matte-navy globe wrapped in
 * metallic gold orbital rings, with glowing nodes for the core tracks
 * (Mathematics, AI, Coding, Languages, Sciences). Decorative only.
 *
 * Performance guardrails: single canvas, dpr capped at 1.5, low-poly
 * geometry, plain lights (no HDRI/post-processing), and the parent
 * pauses the render loop (frameloop="never") when off-screen/hidden.
 */

const NAVY_LIGHT = "#1a4476";
const GOLD = "#d7a12b";
const EMERALD = "#00d294";

const NODES: { angle: number; tilt: number; color: string; size: number }[] = [
  { angle: 0.4, tilt: 0.42, color: EMERALD, size: 0.075 }, // Mathematics
  { angle: 1.7, tilt: -0.3, color: GOLD, size: 0.065 }, // AI
  { angle: 2.9, tilt: 0.42, color: GOLD, size: 0.07 }, // Coding
  { angle: 4.2, tilt: -0.3, color: EMERALD, size: 0.06 }, // Languages
  { angle: 5.4, tilt: 0.42, color: GOLD, size: 0.065 }, // Sciences
];

function nodePosition(angle: number, tilt: number, radius: number) {
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;
  const y = Math.sin(angle) * Math.sin(tilt) * radius * 0.55;
  return [x, y, z] as const;
}

function CoreScene({
  pointerRef,
}: {
  pointerRef: RefObject<{ x: number; y: number }>;
}) {
  const group = useRef<THREE.Group>(null);
  const ringA = useRef<THREE.Group>(null);
  const ringB = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);

  const wireframe = useMemo(
    () => new THREE.IcosahedronGeometry(1.16, 2),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const d = Math.min(delta, 0.05);
    if (core.current) core.current.rotation.y += d * 0.12;
    if (ringA.current) ringA.current.rotation.z += d * 0.1;
    if (ringB.current) ringB.current.rotation.z -= d * 0.07;
    if (group.current) {
      // Gentle pointer parallax, eased toward the target.
      const targetY = pointerRef.current.x * 0.28;
      const targetX = pointerRef.current.y * -0.18;
      group.current.rotation.y += (targetY - group.current.rotation.y) * 0.045;
      group.current.rotation.x += (targetX - group.current.rotation.x) * 0.045;
      group.current.position.y = 0.62 + Math.sin(t * 0.7) * 0.045;
    }
  });

  return (
    <group ref={group} position={[1.05, 0.62, 0]}>
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 3, 5]} intensity={1.6} />
      <directionalLight position={[-5, -2, -3]} intensity={0.5} color={GOLD} />
      <pointLight position={[0, 0, 3]} intensity={6} color={EMERALD} distance={7} />

      {/* Matte navy core */}
      <mesh ref={core}>
        <icosahedronGeometry args={[1.12, 2]} />
        <meshStandardMaterial color="#24508c" emissive="#12315e" emissiveIntensity={0.85} roughness={0.5} metalness={0.3} flatShading />
      </mesh>
      {/* Gold wireframe shell */}
      <mesh geometry={wireframe}>
        <meshBasicMaterial color={GOLD} wireframe transparent opacity={0.3} />
      </mesh>
      {/* Inner glow */}
      <mesh>
        <sphereGeometry args={[0.42, 24, 24]} />
        <meshBasicMaterial color={NAVY_LIGHT} transparent opacity={0.55} />
      </mesh>

      {/* Orbital ring A */}
      <group ref={ringA} rotation={[0.42, 0, 0.18]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.72, 0.034, 10, 128]} />
          <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.45} roughness={0.25} metalness={0.9} />
        </mesh>
        {NODES.filter((n) => n.tilt > 0).map((node, i) => (
          <mesh key={i} position={nodePosition(node.angle, 0, 1.72)}>
            <sphereGeometry args={[node.size * 1.6, 16, 16]} />
            <meshStandardMaterial
              color={node.color}
              emissive={node.color}
              emissiveIntensity={1.4}
              roughness={0.3}
            />
          </mesh>
        ))}
      </group>

      {/* Orbital ring B */}
      <group ref={ringB} rotation={[-0.3, 0.4, -0.22]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.95, 0.022, 10, 128]} />
          <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.35} roughness={0.3} metalness={0.85} transparent opacity={0.9} />
        </mesh>
        {NODES.filter((n) => n.tilt < 0).map((node, i) => (
          <mesh key={i} position={nodePosition(node.angle, 0, 1.95)}>
            <sphereGeometry args={[node.size * 1.6, 16, 16]} />
            <meshStandardMaterial
              color={node.color}
              emissive={node.color}
              emissiveIntensity={1.4}
              roughness={0.3}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function KnowledgeCore({
  active,
  pointerRef,
}: {
  active: boolean;
  pointerRef: RefObject<{ x: number; y: number }>;
}) {
  return (
    <Canvas
      dpr={[1, typeof window !== "undefined" && window.innerWidth < 768 ? 1.25 : 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0.4, 5.4], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      style={{ pointerEvents: "none" }}
      aria-hidden
    >
      <CoreScene pointerRef={pointerRef} />
    </Canvas>
  );
}
