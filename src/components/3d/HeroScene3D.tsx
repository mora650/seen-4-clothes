"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { SEEN_LOGO_SHAPES } from "./seenLogoShapes";

/**
 * Direct Imperative Three.js Mirror-Chrome 3D Sculpture of the complete
 * official SEEN ✓✓ 4 clothes brand logo on a clean cinematic studio stage
 * using RoomEnvironment PMREM and dual sweeping specular studio lights.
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

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, container.clientWidth < 768 ? 1.5 : 2)
    );
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.34;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 0, 5.75);

    // Authentic Studio Mirror-Chrome Environment via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    // Cinematic 3-Point Studio Lighting + Dual Sweeping Specular Lights
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(5, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xdce3f2, 2.2, 18);
    rimLight.position.set(-4, 2, 3.5);
    scene.add(rimLight);

    const underLight = new THREE.PointLight(0x9ca5b8, 1.2, 15);
    underLight.position.set(2, -4, 3);
    scene.add(underLight);

    const sweepKeyLight = new THREE.PointLight(0xffffff, 3.4, 15);
    sweepKeyLight.position.set(0, 1.3, 3.4);
    scene.add(sweepKeyLight);

    const sweepRimLight = new THREE.PointLight(0xcbd8f0, 2.4, 14);
    sweepRimLight.position.set(-2, -0.8, 2.8);
    scene.add(sweepRimLight);

    // Root sculpture positioned cleanly by viewport width & aspect ratio
    const rootGroup = new THREE.Group();
    const updatePositionForWidth = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      if (w >= 1024) {
        camera.position.z = Math.max(5.75, 4.8 / Math.max(0.75, aspect));
        rootGroup.position.set(1.22, 0.05, 0);
        rootGroup.scale.setScalar(1.04);
      } else {
        // Dedicated upper 3D showcase stage on Mobile & Tablet — centered with zero clipping
        camera.position.z = Math.max(4.4, 3.35 / (0.6886 * Math.max(0.55, aspect)));
        rootGroup.position.set(0, 0.02, 0);
        rootGroup.scale.setScalar(0.96);
      }
    };
    updatePositionForWidth(container.clientWidth, container.clientHeight);
    scene.add(rootGroup);

    // Haute-horlogerie 3-finish chrome materials
    const wordmarkChromeMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.93,
      roughness: 0.07,
      envMapIntensity: 2.45,
    });

    const emblemMirrorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 1.0,
      roughness: 0.035,
      envMapIntensity: 2.85,
    });

    const sideTitaniumMat = new THREE.MeshStandardMaterial({
      color: 0x6b778f,
      metalness: 1.0,
      roughness: 0.16,
      envMapIntensity: 2.0,
    });

    const wordmarkMaterials: THREE.Material[] = [
      wordmarkChromeMat,
      sideTitaniumMat,
    ];
    const emblemMaterials: THREE.Material[] = [
      emblemMirrorMat,
      sideTitaniumMat,
    ];

    // Sculpt complete unobstructed SEEN ✓✓ 4 clothes 3D logo with layered Z-relief
    const logoGroup = new THREE.Group();
    const checksGroup = new THREE.Group();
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

      const isChecks = item.part === "checks";
      const depth = isChecks ? 0.23 : item.part === "seen" ? 0.17 : 0.14;
      const zShift = isChecks ? -0.09 : item.part === "seen" ? -0.085 : -0.07;

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.011,
        bevelSize: 0.0028,
        bevelSegments: 3,
        curveSegments: 8,
      });
      geo.translate(0, 0, zShift);
      logoGeometries.push(geo);

      const mesh = new THREE.Mesh(
        geo,
        isChecks ? emblemMaterials : wordmarkMaterials
      );
      if (isChecks) {
        checksGroup.add(mesh);
      } else {
        logoGroup.add(mesh);
      }
    }

    logoGroup.add(checksGroup);
    rootGroup.add(logoGroup);

    // Ultra-fine subtle studio air motes
    const particleCount = 40;
    const posArray = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      posArray[i * 3] = (Math.random() - 0.5) * 9;
      posArray[i * 3 + 1] = (Math.random() - 0.5) * 5.2;
      posArray[i * 3 + 2] = (Math.random() - 0.5) * 3.5;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(posArray, 3)
    );
    const particleMat = new THREE.PointsMaterial({
      color: 0xdce3f2,
      size: 0.02,
      transparent: true,
      opacity: 0.3,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Pointer & touch tracking
    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e: MouseEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      pointer.x = (t.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(t.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    // Resize handling
    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, w < 768 ? 1.5 : 2)
      );
      renderer.setSize(w, h);
      updatePositionForWidth(w, h);
    });
    ro.observe(container);

    // Animation loop
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const sp = scrollRef.current;

      const targetY = pointer.x * 0.42 + sp * 0.95;
      const targetX = -pointer.y * 0.22 + sp * 0.2;

      rootGroup.rotation.y += (targetY - rootGroup.rotation.y) * 0.05;
      rootGroup.rotation.x += (targetX - rootGroup.rotation.x) * 0.05;
      rootGroup.position.y = 0.05 + Math.sin(t * 0.95) * 0.09 - sp * 0.6;

      // Fluid unobstructed 3D showcase turn on SEEN ✓✓ 4 clothes
      logoGroup.rotation.y = Math.sin(t * 0.58) * 0.33;
      logoGroup.rotation.x = Math.sin(t * 0.42) * 0.085;
      logoGroup.rotation.z = Math.cos(t * 0.38) * 0.022;

      // Subtle layered breathing Z-relief on the double-check wing emblem
      checksGroup.position.z = 0.018 + Math.sin(t * 1.15) * 0.015;

      // Dual counter-orbiting specular highlights sweeping across the chrome letters
      sweepKeyLight.position.x = Math.sin(t * 0.85) * 3.4;
      sweepKeyLight.position.y = 1.2 + Math.cos(t * 0.62) * 1.1;
      sweepRimLight.position.x = -Math.sin(t * 0.7) * 3.0;
      sweepRimLight.position.y = -0.9 + Math.sin(t * 0.55) * 0.9;

      particles.rotation.y = t * 0.022;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
      ro.disconnect();
      for (const g of logoGeometries) g.dispose();
      particleGeo.dispose();
      wordmarkChromeMat.dispose();
      emblemMirrorMat.dispose();
      sideTitaniumMat.dispose();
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
