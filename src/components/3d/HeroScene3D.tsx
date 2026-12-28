"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, Sparkles } from "@react-three/drei";
import * as THREE from "three";

/**
 * Undulating sculptural dark-silk fabric wave behind the 3D SEEN emblem
 */
function FabricWaveBackdrop() {
  const meshRef = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => {
    return new THREE.PlaneGeometry(14, 9, 48, 32);
  }, []);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = clock.getElapsedTime();
    const pos = mesh.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z =
        Math.sin(x * 0.55 + t * 0.7) * 0.35 +
        Math.cos(y * 0.6 + t * 0.55) * 0.28;
      pos.setZ(i, z);
    }
    pos.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      position={[0, 0, -2.5]}
      rotation={[-0.12, 0, 0]}
    >
      <meshPhysicalMaterial
        color="#0c0d12"
        metalness={0.82}
        roughness={0.32}
        clearcoat={0.6}
        clearcoatRoughness={0.25}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

/**
 * Custom 3D Extruded Liquid-Chrome Sculpture of SEEN 4 clothes' iconic
 * Overlapping Double-Check Wing Emblem (✓✓) inside dual orbital chrome rings.
 */
function SeenDoubleCheckSculpture({
  scrollProgress,
}: {
  scrollProgress: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const emblemRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  const { leftWingGeo, rightWingGeo } = useMemo(() => {
    const extrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: 0.2,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.032,
      bevelSegments: 5,
    };

    // Left sharp checkmark wing
    const s1 = new THREE.Shape();
    s1.moveTo(-1.08, 0.06);
    s1.lineTo(-0.34, -0.72);
    s1.lineTo(0.68, 1.02);
    s1.lineTo(-0.24, -0.2);
    s1.closePath();

    // Right parallel sharp checkmark wing
    const s2 = new THREE.Shape();
    s2.moveTo(-0.56, 0.06);
    s2.lineTo(0.18, -0.72);
    s2.lineTo(1.2, 1.02);
    s2.lineTo(0.28, -0.2);
    s2.closePath();

    const g1 = new THREE.ExtrudeGeometry(s1, extrudeSettings);
    const g2 = new THREE.ExtrudeGeometry(s2, extrudeSettings);

    // Center both wings around origin
    g1.translate(-0.06, -0.1, -0.1);
    g2.translate(-0.06, -0.1, -0.1);

    return { leftWingGeo: g1, rightWingGeo: g2 };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const targetRotY = state.pointer.x * 0.6 + scrollProgress * 1.35;
    const targetRotX = -state.pointer.y * 0.35 + scrollProgress * 0.28;

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        Math.min(1, delta * 3.5)
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        Math.min(1, delta * 3.5)
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        -scrollProgress * 0.85,
        Math.min(1, delta * 4)
      );
    }

    if (emblemRef.current) {
      emblemRef.current.rotation.y = Math.sin(t * 0.55) * 0.32;
      emblemRef.current.rotation.z = Math.cos(t * 0.4) * 0.05;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = t * 0.32 + 0.6;
      ring1Ref.current.rotation.y = t * 0.18;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x = -t * 0.22 - 0.5;
      ring2Ref.current.rotation.z = t * 0.28;
    }
  });

  return (
    <group ref={groupRef} position={[1.15, 0.05, 0]}>
      <Float speed={1.7} rotationIntensity={0.22} floatIntensity={0.5}>
        {/* Official SEEN Overlapping Double-Check Wing Emblem in 3D Liquid Chrome */}
        <group ref={emblemRef} scale={1.08}>
          <mesh geometry={leftWingGeo} position={[0, 0, 0.06]} castShadow>
            <meshPhysicalMaterial
              color="#f2f5fb"
              metalness={0.98}
              roughness={0.07}
              clearcoat={1}
              clearcoatRoughness={0.04}
              reflectivity={1}
              envMapIntensity={1.9}
            />
          </mesh>

          <mesh geometry={rightWingGeo} position={[0, 0, -0.06]} castShadow>
            <meshPhysicalMaterial
              color="#cfd6e3"
              metalness={0.96}
              roughness={0.11}
              clearcoat={1}
              clearcoatRoughness={0.06}
              reflectivity={1}
              envMapIntensity={1.75}
            />
          </mesh>
        </group>

        {/* Outer Brushed Chrome Orbital Ring 1 */}
        <mesh ref={ring1Ref}>
          <torusGeometry args={[1.75, 0.02, 16, 120]} />
          <meshPhysicalMaterial
            color="#ffffff"
            metalness={1}
            roughness={0.12}
            envMapIntensity={2}
          />
        </mesh>

        {/* Outer Brushed Chrome Orbital Ring 2 */}
        <mesh ref={ring2Ref}>
          <torusGeometry args={[2.06, 0.013, 16, 120]} />
          <meshPhysicalMaterial
            color="#9aa1b0"
            metalness={0.95}
            roughness={0.22}
          />
        </mesh>
      </Float>
    </group>
  );
}

export default function HeroScene3D({
  scrollProgress = 0,
}: {
  scrollProgress?: number;
}) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 5.4], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      {/* Procedural Studio Lighting — Zero External HDR Fetches */}
      <ambientLight intensity={0.25} />
      <spotLight
        position={[6, 6, 6]}
        angle={0.45}
        penumbra={0.8}
        intensity={2.6}
        color="#ffffff"
      />
      <pointLight position={[-5, -3, 3]} intensity={1.5} color="#a4b1cc" />
      <pointLight position={[0, 4, -3]} intensity={1.3} color="#dce3f0" />

      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={3.4}
          position={[0, 5, 2]}
          scale={[10, 2, 1]}
          color="#ffffff"
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[-6, 1, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[6, 4, 1]}
          color="#c9d3e8"
        />
        <Lightformer
          form="ring"
          intensity={2.6}
          position={[5, -2, 3]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={4}
          color="#e5e9f2"
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          position={[0, -5, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[12, 6, 1]}
          color="#1f232e"
        />
      </Environment>

      <FabricWaveBackdrop />
      <SeenDoubleCheckSculpture scrollProgress={scrollProgress} />

      <Sparkles
        count={48}
        scale={[10, 6, 5]}
        size={1.6}
        speed={0.35}
        opacity={0.45}
        color="#e2e7f0"
      />
    </Canvas>
  );
}
