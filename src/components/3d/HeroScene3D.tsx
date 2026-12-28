"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * Direct Imperative Three.js Mirror-Chrome Sculpture of SEEN 4 clothes'
 * iconic Overlapping Double-Check Wing Emblem (✓✓) using RoomEnvironment PMREM.
 * Zero React reconciler overhead — locked 60fps studio reflections.
 */
export default function HeroScene3D({
  scrollProgress = 0,
}: {
  scrollProgress?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef(scrollProgress);

  useEffect(() => {
    scrollRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 0, 5.8);

    // Authentic Studio Mirror-Chrome Environment via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    // Dramatic 3-Point Runway Lighting
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(5, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xdce3f2, 2.2, 18);
    rimLight.position.set(-4, 2, 3);
    scene.add(rimLight);

    const underLight = new THREE.PointLight(0x9ca5b8, 1.2, 15);
    underLight.position.set(2, -4, 3);
    scene.add(underLight);

    // Root sculpture positioned gracefully on the right side of the Hero
    const rootGroup = new THREE.Group();
    const updatePositionForWidth = (w: number) => {
      rootGroup.position.set(w < 768 ? 0 : 1.45, 0.05, 0);
      rootGroup.scale.setScalar(w < 768 ? 0.72 : 1.05);
    };
    updatePositionForWidth(container.clientWidth);
    scene.add(rootGroup);

    // Sculpt Official SEEN Overlapping Double-Check Wing Emblem (✓✓)
    const extrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.048,
      bevelSize: 0.036,
      bevelSegments: 6,
    };

    const s1 = new THREE.Shape();
    s1.moveTo(-1.08, 0.06);
    s1.lineTo(-0.34, -0.72);
    s1.lineTo(0.68, 1.04);
    s1.lineTo(-0.24, -0.2);
    s1.closePath();

    const s2 = new THREE.Shape();
    s2.moveTo(-0.54, 0.06);
    s2.lineTo(0.2, -0.72);
    s2.lineTo(1.22, 1.04);
    s2.lineTo(0.3, -0.2);
    s2.closePath();

    const g1 = new THREE.ExtrudeGeometry(s1, extrudeSettings);
    const g2 = new THREE.ExtrudeGeometry(s2, extrudeSettings);
    g1.translate(-0.08, -0.12, -0.11);
    g2.translate(-0.08, -0.12, -0.11);

    const mirrorChromeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 1.0,
      roughness: 0.06,
      envMapIntensity: 2.2,
    });

    const champagneChromeMat = new THREE.MeshStandardMaterial({
      color: 0xc9d2e3,
      metalness: 0.96,
      roughness: 0.11,
      envMapIntensity: 1.95,
    });

    const emblemGroup = new THREE.Group();
    const mesh1 = new THREE.Mesh(g1, mirrorChromeMat);
    mesh1.position.z = 0.08;
    const mesh2 = new THREE.Mesh(g2, champagneChromeMat);
    mesh2.position.z = -0.08;
    emblemGroup.add(mesh1, mesh2);
    rootGroup.add(emblemGroup);

    // Ultra-thin Couture Orbital Rings
    const ringGeo1 = new THREE.TorusGeometry(1.78, 0.012, 16, 140);
    const ringGeo2 = new THREE.TorusGeometry(2.12, 0.008, 16, 140);
    const ringMat1 = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 1.0,
      roughness: 0.1,
      envMapIntensity: 2.4,
    });
    const ringMat2 = new THREE.MeshStandardMaterial({
      color: 0x9aa4b8,
      metalness: 0.95,
      roughness: 0.2,
    });

    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    rootGroup.add(ring1, ring2);

    // Subtle Silver Ambient Dust Particles
    const particleCount = 60;
    const posArray = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      posArray[i * 3] = (Math.random() - 0.5) * 9;
      posArray[i * 3 + 1] = (Math.random() - 0.5) * 5.5;
      posArray[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xdce3f2,
      size: 0.025,
      transparent: true,
      opacity: 0.45,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Pointer tracking
    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e: MouseEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", onPointerMove, { passive: true });

    // Resize handling
    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      updatePositionForWidth(w);
    });
    ro.observe(container);

    // Animation loop
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const sp = scrollRef.current;

      const targetY = pointer.x * 0.48 + sp * 1.1;
      const targetX = -pointer.y * 0.28 + sp * 0.25;

      rootGroup.rotation.y += (targetY - rootGroup.rotation.y) * 0.05;
      rootGroup.rotation.x += (targetX - rootGroup.rotation.x) * 0.05;
      rootGroup.position.y = Math.sin(t * 1.1) * 0.12 - sp * 0.7;

      emblemGroup.rotation.y = Math.sin(t * 0.55) * 0.34;
      emblemGroup.rotation.z = Math.cos(t * 0.4) * 0.04;

      ring1.rotation.x = t * 0.24 + 0.75;
      ring1.rotation.y = t * 0.14;
      ring2.rotation.x = -t * 0.18 - 0.55;
      ring2.rotation.z = t * 0.22;

      particles.rotation.y = t * 0.03;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onPointerMove);
      ro.disconnect();
      g1.dispose();
      g2.dispose();
      ringGeo1.dispose();
      ringGeo2.dispose();
      particleGeo.dispose();
      mirrorChromeMat.dispose();
      champagneChromeMat.dispose();
      ringMat1.dispose();
      ringMat2.dispose();
      particleMat.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="h-full w-full" />;
}
