import React, { useRef, useMemo, useLayoutEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Instances, Instance } from '@react-three/drei';
import { useTheme } from '@/contexts/ThemeContext';
import * as THREE from 'three';

const MAX_TILES = 3000;
const RINGS = 2; // extra tile rings beyond every edge
const GAP = 1.12; // pitch / tile size => visible grout

type Pointer = { x: number; z: number; active: boolean };

const mulberry = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Pointy-top hex field (world units == CSS pixels) covering w x h with RINGS spare rings.
const buildField = (w: number, h: number, isDark: boolean) => {
  let R = w < 600 ? 22 : 30;
  const count = (r: number) => {
    const xs = Math.sqrt(3) * r * GAP;
    const zs = 1.5 * r * GAP;
    return (Math.ceil(w / xs) + 2 * RINGS + 1) * (Math.ceil(h / zs) + 2 * RINGS + 1);
  };
  while (count(R) > MAX_TILES) R *= 1.06;
  const xs = Math.sqrt(3) * R * GAP;
  const zs = 1.5 * R * GAP;
  const rows = Math.ceil(h / zs) + 2 * RINGS + 1;
  const cols = Math.ceil(w / xs) + 2 * RINGS + 1;
  const rnd = mulberry(7);

  const shades = isDark ? ['#1e293b', '#243349', '#1a2436'] : ['#93b0d8', '#9ab6dc', '#8aa8d2'];
  const items: { position: [number, number, number]; color: string; restY: number }[] = [];
  for (let r = 0; r < rows; r++) {
    const z = (r - (rows - 1) / 2) * zs;
    const off = (r % 2) * xs * 0.5;
    for (let c = 0; c < cols; c++) {
      const x = (c - (cols - 1) / 2) * xs + off - xs * 0.25;
      const v = rnd();
      let color = shades[Math.floor(rnd() * shades.length)];
      let restY = 0;
      if (v > 0.95) { color = '#3b82f6'; restY = R * 0.12; }
      else if (v > 0.9) { color = '#6366f1'; restY = R * 0.12; }
      items.push({ position: [x, restY, z], color, restY });
    }
  }
  return { items, R };
};

const Hexagon = ({ position, color, restY, pointer, R, lift }: any) => {
  const ref = useRef<any>();
  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    const p: Pointer = pointer.current;
    const dx = position[0] - p.x;
    const dz = position[2] - p.z;
    const close = p.active && dx * dx + dz * dz < R * 3 * (R * 3);
    const s = close ? 1.12 : 1;
    const y = restY + (close ? R * 0.35 : 0) + lift;
    m.scale.x = THREE.MathUtils.lerp(m.scale.x, s, 0.12);
    m.scale.z = THREE.MathUtils.lerp(m.scale.z, s, 0.12);
    m.position.y = THREE.MathUtils.lerp(m.position.y, y, 0.12);
  });
  return <Instance ref={ref} position={position} color={color} />;
};

const Field = ({ isDark }: { isDark: boolean }) => {
  const { size, camera, pointer: ndc } = useThree();
  const { items, R } = useMemo(
    () => buildField(size.width, size.height, isDark),
    [size.width, size.height, isDark]
  );
  const group = useRef<THREE.Group>(null);
  const pointer = useRef<Pointer>({ x: 0, z: 0, active: false });
  const rim = isDark ? '#0b1220' : '#64748b';

  useLayoutEffect(() => {
    camera.up.set(0, 0, -1);
    camera.position.set(0, 500, 0);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  useFrame(() => {
    pointer.current.x = (ndc.x * size.width) / 2;
    pointer.current.z = (-ndc.y * size.height) / 2;
    pointer.current.active = ndc.x !== 0 || ndc.y !== 0;
    if (group.current) {
      // very small mouse parallax, bounded well inside the spare rings
      group.current.position.x = THREE.MathUtils.lerp(group.current.position.x, -ndc.x * R * 0.25, 0.05);
      group.current.position.z = THREE.MathUtils.lerp(group.current.position.z, ndc.y * R * 0.25, 0.05);
    }
  });

  const n = items.length;
  return (
    <group ref={group}>
      <Instances key={`s${n}${isDark}`} range={n} limit={MAX_TILES + 200}>
        <cylinderGeometry args={[R, R, R * 0.5, 6]} />
        <meshStandardMaterial roughness={0.8} metalness={0.05} />
        {items.map((d, i) => (
          <Hexagon key={i} {...d} color={rim} pointer={pointer} R={R} lift={0} />
        ))}
      </Instances>
      <Instances key={`t${n}${isDark}`} range={n} limit={MAX_TILES + 200}>
        <cylinderGeometry args={[R * 0.86, R * 0.86, R * 0.5, 6]} />
        <meshStandardMaterial roughness={0.55} metalness={0.05} />
        {items.map((d, i) => (
          <Hexagon key={i} {...d} pointer={pointer} R={R} lift={R * 0.06} />
        ))}
      </Instances>
    </group>
  );
};

export const HeroHexagonBackground = () => {
  const { actualTheme } = useTheme();
  const isDark = actualTheme === 'dark';

  return (
    <div className="absolute inset-0 z-0" style={{ backgroundColor: isDark ? '#0f172a' : '#a3b1c6' }}>
      <Canvas
        orthographic
        camera={{ position: [0, 500, 0], zoom: 1, near: 0.1, far: 2000 }}
        eventSource={document.body}
        eventPrefix="client"
      >
        <ambientLight intensity={isDark ? 0.9 : 1.0} />
        <directionalLight position={[120, 400, 80]} intensity={isDark ? 1.1 : 1.3} />
        <Field isDark={isDark} />
      </Canvas>
    </div>
  );
};
