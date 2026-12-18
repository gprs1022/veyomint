"use client";

import React, { Suspense, useEffect, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Billboard,
  ContactShadows,
  Environment,
  Float,
  Sparkles,
  useTexture,
} from "@react-three/drei";

export type HeroDivisionFocus = "all" | "technology" | "creative" | "academy";

/** Muted studio palette — aligned with brand tokens, not neon arcade colors. */
const COLORS = {
  tech: "#38bdf8",
  techDeep: "#0ea5e9",
  creative: "#34d399",
  creativeDeep: "#10b981",
  academy: "#a3e635",
  shell: "#1e293b",
  shellHighlight: "#334155",
  ring: "#94a3b8",
  rim: "#e2e8f0",
} as const;

const DIVISION_ORBIT: Array<{
  id: Exclude<HeroDivisionFocus, "all">;
  angle: number;
  color: string;
  emissive: string;
}> = [
  { id: "technology", angle: 0, color: COLORS.techDeep, emissive: COLORS.tech },
  { id: "creative", angle: (Math.PI * 2) / 3, color: COLORS.creativeDeep, emissive: COLORS.creative },
  { id: "academy", angle: (Math.PI * 4) / 3, color: "#65a30d", emissive: COLORS.academy },
];

function BrandEmblem({
  focusDivision,
  onSelectDivision,
}: {
  focusDivision: HeroDivisionFocus;
  onSelectDivision: (division: HeroDivisionFocus) => void;
}) {
  const logoMap = useTexture("/logo.png");
  const { viewport } = useThree();

  const rigRef = useRef<THREE.Group>(null);
  const orbitRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const nodeRefs = useRef<Array<THREE.Group | null>>([null, null, null]);

  useEffect(() => {
    logoMap.colorSpace = THREE.SRGBColorSpace;
    logoMap.anisotropy = 8;
  }, [logoMap]);

  useFrame((state, delta) => {
    const scrollProgress =
      typeof window !== "undefined"
        ? Math.min(1, window.scrollY / Math.max(window.innerHeight, 600))
        : 0;

    if (rigRef.current) {
      const targetY = state.pointer.x * 0.28 + scrollProgress * 0.35;
      const targetX = -state.pointer.y * 0.16 + scrollProgress * 0.12;
      rigRef.current.rotation.y = THREE.MathUtils.lerp(rigRef.current.rotation.y, targetY, 0.05);
      rigRef.current.rotation.x = THREE.MathUtils.lerp(rigRef.current.rotation.x, targetX, 0.05);
    }

    if (orbitRef.current) {
      orbitRef.current.rotation.y += delta * 0.14;
    }

    if (ringARef.current) {
      ringARef.current.rotation.z += delta * 0.12;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.x -= delta * 0.09;
    }

    DIVISION_ORBIT.forEach((item, index) => {
      const node = nodeRefs.current[index];
      if (!node) return;
      const active = focusDivision === "all" || focusDivision === item.id;
      const emphasized = focusDivision === item.id;
      const targetScale = emphasized ? 1.22 : active ? 1 : 0.82;
      node.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        0.08,
      );
    });
  });

  const emblemScale = focusDivision === "all" ? 1 : 0.96;
  const isMobileViewport = viewport.width < 6;

  return (
    <group ref={rigRef}>
      <Float speed={1.2} rotationIntensity={0.12} floatIntensity={0.28}>
        <group scale={emblemScale}>
          <mesh
            castShadow
            receiveShadow
            onClick={(e) => {
              e.stopPropagation();
              onSelectDivision("all");
            }}
          >
            <sphereGeometry args={[0.82, 64, 64]} />
            <meshPhysicalMaterial
              color={COLORS.shell}
              metalness={0.92}
              roughness={0.22}
              clearcoat={1}
              clearcoatRoughness={0.08}
              reflectivity={1}
              envMapIntensity={1.15}
            />
          </mesh>

          <mesh scale={1.018}>
            <sphereGeometry args={[0.82, 48, 48]} />
            <meshPhysicalMaterial
              color={COLORS.shellHighlight}
              metalness={0.85}
              roughness={0.35}
              transparent
              opacity={0.12}
              side={THREE.BackSide}
            />
          </mesh>

          <Billboard follow lockZ>
            <mesh position={[0, 0, 0.78]} onClick={() => onSelectDivision("all")}>
              <circleGeometry args={[isMobileViewport ? 0.42 : 0.48, 72]} />
              <meshStandardMaterial
                map={logoMap}
                transparent
                toneMapped={false}
                metalness={0.15}
                roughness={0.55}
              />
            </mesh>
          </Billboard>

          <mesh ref={ringARef} rotation={[1.05, 0.35, 0.2]}>
            <torusGeometry args={[1.12, 0.009, 24, 128]} />
            <meshStandardMaterial
              color={COLORS.ring}
              emissive={COLORS.tech}
              emissiveIntensity={0.22}
              metalness={0.95}
              roughness={0.12}
            />
          </mesh>

          <mesh ref={ringBRef} rotation={[-0.55, 0.9, -0.15]}>
            <torusGeometry args={[1.28, 0.007, 24, 128]} />
            <meshStandardMaterial
              color={COLORS.ring}
              emissive={COLORS.creative}
              emissiveIntensity={0.18}
              metalness={0.95}
              roughness={0.14}
            />
          </mesh>
        </group>
      </Float>

      <group ref={orbitRef}>
        {DIVISION_ORBIT.map((item, index) => {
          const active = focusDivision === "all" || focusDivision === item.id;
          const emphasized = focusDivision === item.id;
          const radius = 1.62;
          return (
            <group
              key={item.id}
              ref={(el) => {
                nodeRefs.current[index] = el;
              }}
              position={[
                Math.cos(item.angle) * radius,
                Math.sin(item.angle * 0.6) * 0.22,
                Math.sin(item.angle) * radius * 0.72,
              ]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectDivision(item.id);
              }}
            >
              <mesh castShadow>
                <sphereGeometry args={[0.11, 32, 32]} />
                <meshPhysicalMaterial
                  color={item.color}
                  emissive={item.emissive}
                  emissiveIntensity={emphasized ? 0.55 : active ? 0.28 : 0.08}
                  metalness={0.88}
                  roughness={0.18}
                  clearcoat={0.6}
                  clearcoatRoughness={0.2}
                />
              </mesh>
              <mesh scale={1.85}>
                <sphereGeometry args={[0.11, 16, 16]} />
                <meshBasicMaterial
                  color={item.emissive}
                  transparent
                  opacity={emphasized ? 0.14 : active ? 0.06 : 0}
                />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

export default function Hero3DCanvas({
  focusDivision,
  onSelectDivision,
  inView,
  reducedMotion,
  isMobile,
}: {
  focusDivision: HeroDivisionFocus;
  onSelectDivision: (division: HeroDivisionFocus) => void;
  inView: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
}) {
  return (
    <Canvas
      dpr={isMobile ? [1, 1.25] : [1, 1.5]}
      camera={{ position: [0, 0.15, 5.2], fov: 38 }}
      frameloop={inView && !reducedMotion ? "always" : "demand"}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.15;
        gl.setClearColor(0x000000, 0);
      }}
      className="h-full w-full"
    >
      <ambientLight intensity={0.85} />
      <hemisphereLight args={["#e0f2fe", "#0f172a", 0.7]} />
      <directionalLight
        position={[4, 6, 5]}
        intensity={1.35}
        color={COLORS.rim}
        castShadow
        shadow-mapSize={[512, 512]}
      />
      <directionalLight position={[-5, 2, -3]} intensity={0.65} color={COLORS.tech} />
      <pointLight position={[0, 1.5, 3.5]} intensity={0.9} color="#ffffff" distance={10} />

      <Suspense fallback={null}>
        <Environment preset="city" environmentIntensity={0.55} />

        <BrandEmblem
          focusDivision={focusDivision}
          onSelectDivision={onSelectDivision}
        />
      </Suspense>

      <Sparkles
        count={isMobile ? 24 : 48}
        scale={[5, 3.5, 4]}
        size={1.2}
        speed={0.22}
        opacity={0.35}
        color={COLORS.tech}
      />

      <ContactShadows
        position={[0, -1.65, 0]}
        opacity={0.22}
        scale={6}
        blur={2.8}
        far={2.8}
        color="#020617"
      />
    </Canvas>
  );
}