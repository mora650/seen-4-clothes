"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { SEEN_LOGO_SHAPES } from "./seenLogoShapes";

/**
 * Direct Imperative Three.js Mirror-Chrome 3D Sculpture of the complete
 * official SEEN ✓✓ 4 clothes brand logo floating inside multi-axis
 * metallic orbital rings using RoomEnvironment PMREM.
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
    renderer.toneMappingExposure = 1.32;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 0, 6.45);

    // Authentic Studio Mirror-Chrome Environment via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    // Dramatic 3-Point Runway Lighting + Orbiting Specular Sweep Light
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(5, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xdce3f2, 2.3, 18);
    rimLight.position.set(-4, 2, 3.5);
    scene.add(rimLight);

    const underLight = new THREE.PointLight(0x9ca5b8, 1.3, 15);
    underLight.position.set(2, -4, 3);
    scene.add(underLight);

    const sweepLight = new THREE.PointLight(0xffffff, 3.2, 14);
    sweepLight.position.set(0, 1.2, 3.4);
    scene.add(sweepLight);

    // Root sculpture positioned gracefully on the right side of the Hero
    const rootGroup = new THREE.Group();
    const updatePositionForWidth = (w: number) => {
      if (w >= 1024) {
        rootGroup.position.set(1.3, 0.04, 0);
        rootGroup.scale.setScalar(1.0);
      } else if (w >= 768) {
        rootGroup.position.set(0.92, 0.04, 0);
        rootGroup.scale.setScalar(0.8);
      } else {
        rootGroup.position.set(0, -0.08, 0);
        rootGroup.scale.setScalar(0.62);
      }
    };
    updatePositionForWidth(container.clientWidth);
    scene.add(rootGroup);

    // Dual-material 3D chrome: bright mirror-platinum caps + deep liquid titanium sides
    const faceMirrorChromeMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.92,
      roughness: 0.08,
      envMapIntensity: 2.35,
    });

    const sideLiquidTitaniumMat = new THREE.MeshStandardMaterial({
      color: 0x7c889e,
      metalness: 1.0,
      roughness: 0.17,
      envMapIntensity: 1.9,
    });

    const logoMaterials: THREE.Material[] = [
      faceMirrorChromeMat,
      sideLiquidTitaniumMat,
    ];

    // Sculpt complete official SEEN ✓✓ 4 clothes 3D logo with layered depth
    const logoGroup = new THREE.Group();
    const logoGeometries: THREE.BufferGeometry[] = [];

    for (const item of SEEN_LOGO_SHAPES) {
      const shape = new THREE.Shape();
      for (let i = 0; i < item.outer.length; i += 2) {
        if (i === 0) shape.moveTo(item.outer[i], item.outer[i + 1]);
        else shape.lineTo(item.outer[i], item.outer[i + 1]);
      }
      shape.closePath();

      for (const holeFlat of item.holes) {
        const holePath = new THREE.Path();
        for (let i = 0; i < holeFlat.length; i += 2) {
          if (i === 0) holePath.moveTo(holeFlat[i], holeFlat[i + 1]);
          else holePath.lineTo(holeFlat[i], holeFlat[i + 1]);
        }
        holePath.closePath();
        shape.holes.push(holePath);
      }

      const depth =
        item.part === "checks" ? 0.21 : item.part === "seen" ? 0.16 : 0.13;
      const zShift =
        item.part === "checks" ? -0.085 : item.part === "seen" ? -0.08 : -0.065;

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.0028,
        bevelSegments: 3,
        curveSegments: 8,
      });
      geo.translate(0, 0, zShift);
      logoGeometries.push(geo);

      const mesh = new THREE.Mesh(geo, logoMaterials);
      logoGroup.add(mesh);
    }

    rootGroup.add(logoGroup);

    // 3 Gyroscopic Couture Orbital Rings surrounding the full 3D logo
    const ringGeo1 = new THREE.TorusGeometry(1.78, 0.013, 16, 160);
    const ringGeo2 = new THREE.TorusGeometry(1.98, 0.009, 16, 160);
    const ringGeo3 = new THREE.TorusGeometry(2.14, 0.006, 12, 160);

    const ringMat1 = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 1.0,
      roughness: 0.09,
      envMapIntensity: 2.4,
    });
    const ringMat2 = new THREE.MeshStandardMaterial({
      color: 0xb8c2d4,
      metalness: 0.96,
      roughness: 0.16,
      envMapIntensity: 2.0,
    });
    const ringMat3 = new THREE.MeshStandardMaterial({
      color: 0x7b869c,
      metalness: 0.95,
      roughness: 0.24,
      envMapIntensity: 1.7,
    });

    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    const ring3 = new THREE.Mesh(ringGeo3, ringMat3);
    rootGroup.add(ring1, ring2, ring3);

    // Subtle Silver Ambient Dust Particles
    const particleCount = 65;
    const posArray = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      posArray[i * 3] = (Math.random() - 0.5) * 9.5;
      posArray[i * 3 + 1] = (Math.random() - 0.5) * 5.8;
      posArray[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(posArray, 3)
    );
    const particleMat = new THREE.PointsMaterial({
      color: 0xdce3f2,
      size: 0.024,
      transparent: true,
      opacity: 0.42,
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

      const targetY = pointer.x * 0.44 + sp * 1.05;
      const targetX = -pointer.y * 0.24 + sp * 0.22;

      rootGroup.rotation.y += (targetY - rootGroup.rotation.y) * 0.05;
      rootGroup.rotation.x += (targetX - rootGroup.rotation.x) * 0.05;
      rootGroup.position.y = Math.sin(t * 1.05) * 0.11 - sp * 0.65;

      // Fluid 3D floating rotation on the full SEEN ✓✓ 4 clothes logo
      logoGroup.rotation.y = Math.sin(t * 0.65) * 0.38;
      logoGroup.rotation.x = Math.sin(t * 0.48) * 0.11;
      logoGroup.rotation.z = Math.cos(t * 0.42) * 0.03;

      // Sweeping specular highlight gliding across the chrome logo
      sweepLight.position.x = Math.sin(t * 0.85) * 3.2;
      sweepLight.position.y = 1.1 + Math.cos(t * 0.6) * 1.1;

      // Counter-rotating gyroscopic orbital rings
      ring1.rotation.x = t * 0.24 + 0.72;
      ring1.rotation.y = t * 0.15;
      ring2.rotation.x = -t * 0.18 - 0.52;
      ring2.rotation.z = t * 0.22;
      ring3.rotation.y = -t * 0.14 + 0.4;
      ring3.rotation.x = Math.sin(t * 0.25) * 0.35 + 1.15;

      particles.rotation.y = t * 0.028;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onPointerMove);
      ro.disconnect();
      for (const g of logoGeometries) g.dispose();
      ringGeo1.dispose();
      ringGeo2.dispose();
      ringGeo3.dispose();
      particleGeo.dispose();
      faceMirrorChromeMat.dispose();
      sideLiquidTitaniumMat.dispose();
      ringMat1.dispose();
      ringMat2.dispose();
      ringMat3.dispose();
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
