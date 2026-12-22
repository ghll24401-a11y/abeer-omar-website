import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type ScienceModelType = 'dna' | 'atom' | 'solar';

interface ScienceCanvas3DProps {
  model: ScienceModelType;
  heightClass?: string;
  interactive?: boolean;
  paused?: boolean;
  backgroundHex?: string;
  testId?: string;
}

const _vec3 = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function buildDnaModel(): { group: THREE.Group; update: (t: number) => void } {
  const group = new THREE.Group();
  const strandMatA = new THREE.MeshStandardMaterial({
    color: 0x49c6c0,
    roughness: 0.25,
    metalness: 0.25,
  });
  const strandMatB = new THREE.MeshStandardMaterial({
    color: 0x142b49,
    roughness: 0.35,
    metalness: 0.45,
  });
  const baseMats = [
    new THREE.MeshStandardMaterial({ color: 0xff765e, roughness: 0.38, metalness: 0.1 }),
    new THREE.MeshStandardMaterial({ color: 0xffc94a, roughness: 0.32, metalness: 0.2 }),
    new THREE.MeshStandardMaterial({ color: 0xb5dca8, roughness: 0.45, metalness: 0.08 }),
    new THREE.MeshStandardMaterial({ color: 0x49c6c0, roughness: 0.3, metalness: 0.15 }),
  ];

  const sphereGeo = new THREE.SphereGeometry(0.16, 18, 14);
  const rungGeo = new THREE.CylinderGeometry(0.055, 0.055, 1.0, 10);
  rungGeo.rotateZ(Math.PI / 2);

  const curvePointsA: THREE.Vector3[] = [];
  const curvePointsB: THREE.Vector3[] = [];
  const count = 18;
  const radius = 0.88;
  const height = 4.6;

  for (let i = 0; i < count; i++) {
    const u = i / (count - 1);
    const angle = u * Math.PI * 3.0;
    const y = (u - 0.5) * height;
    const ax = Math.cos(angle) * radius;
    const az = Math.sin(angle) * radius;
    const bx = Math.cos(angle + Math.PI) * radius;
    const bz = Math.sin(angle + Math.PI) * radius;

    curvePointsA.push(new THREE.Vector3(ax, y, az));
    curvePointsB.push(new THREE.Vector3(bx, y, bz));

    const nodeA = new THREE.Mesh(sphereGeo, strandMatA);
    nodeA.position.set(ax, y, az);
    group.add(nodeA);

    const nodeB = new THREE.Mesh(sphereGeo, strandMatB);
    nodeB.position.set(bx, y, bz);
    group.add(nodeB);

    // Base pair half-rungs meeting at center
    const mid = new THREE.Vector3((ax + bx) * 0.5, y, (az + bz) * 0.5);
    const halfA = new THREE.Mesh(rungGeo, baseMats[i % baseMats.length]);
    halfA.scale.set(radius * 0.92, 1, 1);
    halfA.position.copy(mid).lerp(new THREE.Vector3(ax, y, az), 0.45);
    halfA.rotation.y = -angle;
    group.add(halfA);

    const halfB = new THREE.Mesh(rungGeo, baseMats[(i + 1) % baseMats.length]);
    halfB.scale.set(radius * 0.92, 1, 1);
    halfB.position.copy(mid).lerp(new THREE.Vector3(bx, y, bz), 0.45);
    halfB.rotation.y = -angle;
    group.add(halfB);
  }

  const tubeA = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePointsA), 48, 0.065, 10, false),
    strandMatA,
  );
  const tubeB = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePointsB), 48, 0.065, 10, false),
    strandMatB,
  );
  group.add(tubeA, tubeB);
  group.rotation.z = 0.28;

  return {
    group,
    update: (t: number) => {
      group.rotation.y = t * 0.55;
      group.position.y = Math.sin(t * 1.1) * 0.14;
    },
  };
}

function buildAtomModel(): { group: THREE.Group; update: (t: number) => void } {
  const group = new THREE.Group();

  const protonMat = new THREE.MeshStandardMaterial({ color: 0xff765e, roughness: 0.3, metalness: 0.25 });
  const neutronMat = new THREE.MeshStandardMaterial({ color: 0x142b49, roughness: 0.4, metalness: 0.45 });
  const electronMat = new THREE.MeshStandardMaterial({
    color: 0x49c6c0,
    roughness: 0.15,
    metalness: 0.3,
    emissive: 0x49c6c0,
    emissiveIntensity: 0.25,
  });
  const orbitMat = new THREE.MeshStandardMaterial({ color: 0xffc94a, roughness: 0.28, metalness: 0.65 });

  // Cluster nucleus
  const nucGeo = new THREE.SphereGeometry(0.24, 16, 14);
  const offsets = [
    [0.14, 0.1, 0.05],
    [-0.14, -0.08, 0.12],
    [0.02, -0.15, -0.12],
    [-0.08, 0.14, -0.1],
    [0.12, -0.04, -0.14],
    [-0.1, 0.02, 0.16],
  ];
  offsets.forEach(([x, y, z], idx) => {
    const m = new THREE.Mesh(nucGeo, idx % 2 === 0 ? protonMat : neutronMat);
    m.position.set(x, y, z);
    group.add(m);
  });

  // 3 orbital rings + electrons
  const orbits: { pivot: THREE.Group; electron: THREE.Mesh; speed: number; radius: number; phase: number }[] = [];
  const ringConfigs = [
    { radius: 1.45, rotX: 1.12, rotY: 0.25, speed: 1.45, phase: 0 },
    { radius: 1.85, rotX: 1.05, rotY: 2.05, speed: 1.08, phase: 2.1 },
    { radius: 2.15, rotX: 0.65, rotY: -1.15, speed: 0.82, phase: 4.0 },
  ];

  const electronGeo = new THREE.SphereGeometry(0.14, 14, 12);

  ringConfigs.forEach((cfg) => {
    const pivot = new THREE.Group();
    pivot.rotation.set(cfg.rotX, cfg.rotY, 0);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(cfg.radius, 0.028, 10, 64),
      orbitMat,
    );
    pivot.add(ring);

    const electron = new THREE.Mesh(electronGeo, electronMat);
    electron.position.set(cfg.radius, 0, 0);
    pivot.add(electron);

    group.add(pivot);
    orbits.push({ pivot, electron, speed: cfg.speed, radius: cfg.radius, phase: cfg.phase });
  });

  return {
    group,
    update: (t: number) => {
      group.rotation.y = t * 0.25;
      for (const o of orbits) {
        const a = t * o.speed + o.phase;
        o.electron.position.set(Math.cos(a) * o.radius, Math.sin(a) * o.radius, 0);
      }
    },
  };
}

function buildSolarModel(): { group: THREE.Group; update: (t: number) => void } {
  const group = new THREE.Group();
  group.rotation.x = 0.42;

  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 24, 20),
    new THREE.MeshStandardMaterial({
      color: 0xffc94a,
      emissive: 0xffb32b,
      emissiveIntensity: 0.55,
      roughness: 0.35,
      metalness: 0.1,
    }),
  );
  group.add(sun);

  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.6,
    metalness: 0.2,
    transparent: true,
    opacity: 0.32,
  });

  const planetSpecs = [
    { r: 0.95, size: 0.11, color: 0xfff9ef, speed: 1.8, phase: 0.4 },
    { r: 1.38, size: 0.17, color: 0x49c6c0, speed: 1.25, phase: 2.0 },
    { r: 1.82, size: 0.14, color: 0xff765e, speed: 0.9, phase: 3.9 },
    { r: 2.32, size: 0.22, color: 0xb5dca8, speed: 0.62, phase: 1.2, hasRing: true },
  ];

  const planets: { mesh: THREE.Object3D; r: number; speed: number; phase: number }[] = [];

  for (const spec of planetSpecs) {
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(spec.r, 0.012, 8, 64), ringMat);
    orbit.rotation.x = Math.PI / 2;
    group.add(orbit);

    const holder = new THREE.Group();
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(spec.size, 18, 14),
      new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.42, metalness: 0.12 }),
    );
    holder.add(p);

    if (spec.hasRing) {
      const satRing = new THREE.Mesh(
        new THREE.RingGeometry(spec.size * 1.35, spec.size * 1.95, 32),
        new THREE.MeshStandardMaterial({
          color: 0xffc94a,
          side: THREE.DoubleSide,
          roughness: 0.45,
          transparent: true,
          opacity: 0.85,
        }),
      );
      satRing.rotation.x = Math.PI * 0.42;
      holder.add(satRing);
    }

    holder.position.set(Math.cos(spec.phase) * spec.r, 0, Math.sin(spec.phase) * spec.r);
    group.add(holder);
    planets.push({ mesh: holder, r: spec.r, speed: spec.speed, phase: spec.phase });
  }

  return {
    group,
    update: (t: number) => {
      sun.rotation.y = t * 0.35;
      for (const pl of planets) {
        const a = t * pl.speed + pl.phase;
        pl.mesh.position.set(Math.cos(a) * pl.r, 0, Math.sin(a) * pl.r);
      }
    },
  };
}

export const ScienceCanvas3D: React.FC<ScienceCanvas3DProps> = ({
  model,
  heightClass = 'h-[360px]',
  interactive = true,
  paused = false,
  backgroundHex = '#FDF6E9',
  testId,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(paused);
  const pointerOffsetRef = useRef({ targetX: 0, targetY: 0, currX: 0, currY: 0, dragging: false, lastX: 0, lastY: 0 });

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(new THREE.Color(backgroundHex), 0);

    const width = Math.max(100, container.clientWidth);
    const height = Math.max(100, container.clientHeight);
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.4, 6.2);
    camera.lookAt(_vec3.set(0, 0, 0));

    // Balanced warm/cool 3-point lighting rig
    const hemi = new THREE.HemisphereLight(0xfff9ef, 0x142b49, 0.9);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff2d6, 2.0);
    key.position.set(5, 6, 5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x49c6c0, 1.15);
    rim.position.set(-5, -2, -4);
    scene.add(rim);

    const built =
      model === 'atom'
        ? buildAtomModel()
        : model === 'solar'
          ? buildSolarModel()
          : buildDnaModel();
    scene.add(built.group);

    // Subtle floating molecular dust via InstancedMesh
    const dustCount = 28;
    const dustGeo = new THREE.SphereGeometry(0.045, 8, 8);
    const dustMat = new THREE.MeshStandardMaterial({
      color: model === 'solar' ? 0xffc94a : 0x49c6c0,
      roughness: 0.4,
      transparent: true,
      opacity: 0.45,
    });
    const dust = new THREE.InstancedMesh(dustGeo, dustMat, dustCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < dustCount; i++) {
      const a = (i / dustCount) * Math.PI * 2;
      const rad = 2.1 + (i % 5) * 0.42;
      dummy.position.set(Math.cos(a) * rad, ((i % 7) - 3) * 0.65, Math.sin(a) * rad * 0.65 - 0.8);
      dummy.scale.setScalar(0.65 + (i % 4) * 0.25);
      dummy.updateMatrix();
      dust.setMatrixAt(i, dummy.matrix);
    }
    dust.computeBoundingSphere();
    scene.add(dust);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    // Initial render right away
    built.update(0.6);
    renderer.render(scene, camera);

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 120);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 90);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      if (!pausedRef.current && !prefersReduced) {
        elapsed += dt;
      }

      const p = pointerOffsetRef.current;
      p.currX += (p.targetX - p.currX) * 0.08;
      p.currY += (p.targetY - p.currY) * 0.08;

      built.update(elapsed);
      if (interactive) {
        built.group.rotation.y += p.currX;
        built.group.rotation.x = p.currY * 0.45 + (model === 'solar' ? 0.42 : 0);
      }

      renderer.render(scene, camera);

      if (prefersReduced && !p.dragging) {
        // Still allow manual drag updates without burning CPU
        frameId = window.setTimeout(tick, 220);
      } else if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    const onResize = () => {
      if (!container || disposed) return;
      const w = Math.max(100, container.clientWidth);
      const h = Math.max(100, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', onResize);

    const domEl = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      if (!interactive) return;
      pointerOffsetRef.current.dragging = true;
      pointerOffsetRef.current.lastX = e.clientX;
      pointerOffsetRef.current.lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!interactive || !pointerOffsetRef.current.dragging) return;
      const dx = e.clientX - pointerOffsetRef.current.lastX;
      const dy = e.clientY - pointerOffsetRef.current.lastY;
      pointerOffsetRef.current.lastX = e.clientX;
      pointerOffsetRef.current.lastY = e.clientY;
      pointerOffsetRef.current.targetX += dx * 0.012;
      pointerOffsetRef.current.targetY = Math.max(-1.1, Math.min(1.1, pointerOffsetRef.current.targetY + dy * 0.008));
    };
    const onPointerUp = () => {
      pointerOffsetRef.current.dragging = false;
    };

    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
          else mesh.material?.dispose();
        }
      });
      renderer.dispose();
    };
  }, [model, backgroundHex, interactive]);

  return (
    <div
      ref={mountRef}
      data-testid={testId || `science-3d-${model}`}
      data-model={model}
      aria-label={
        model === 'dna'
          ? 'مجسم الحمض النووي DNA ثلاثي الأبعاد تفاعلي'
          : model === 'atom'
            ? 'مجسم الذرة ثلاثي الأبعاد تفاعلي'
            : 'مجسم المجموعة الشمسية ثلاثي الأبعاد تفاعلي'
      }
      className={`relative w-full ${heightClass} cursor-grab active:cursor-grabbing select-none overflow-hidden`}
    />
  );
};
