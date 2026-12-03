import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import { useTheme } from '@/contexts/ThemeContext';
import * as THREE from 'three';

const GRID = 72;
const SPACING = 0.27;

function WaveField({ theme }: { theme: 'light' | 'dark' }) {
  const pointsRef = useRef<THREE.Points>(null);
  const groupRef = useRef<THREE.Group>(null);
  const isDark = theme === 'dark';
  const smoothMouse = useRef({ x: 0, y: 0 });

  const geometry = useMemo(() => {
    const count = GRID * GRID;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    let idx = 0;
    for (let i = 0; i < GRID; i++) {
      for (let j = 0; j < GRID; j++) {
        positions[idx] = (i - GRID / 2) * SPACING;
        positions[idx + 1] = 0;
        positions[idx + 2] = (j - GRID / 2) * SPACING;
        colors[idx] = 0.2;
        colors[idx + 1] = 0.4;
        colors[idx + 2] = 0.9;
        idx += 3;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const pos = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const col = pointsRef.current.geometry.attributes.color as THREE.BufferAttribute;
    const time = state.clock.getElapsedTime();

    smoothMouse.current.x += (state.mouse.x - smoothMouse.current.x) * 0.03;
    smoothMouse.current.y += (state.mouse.y - smoothMouse.current.y) * 0.03;
    const mx = smoothMouse.current.x;
    const my = smoothMouse.current.y;

    const posArr = pos.array as Float32Array;
    const colArr = col.array as Float32Array;

    for (let i = 0; i < GRID; i++) {
      for (let j = 0; j < GRID; j++) {
        const idx = (i * GRID + j) * 3;
        const x = (i - GRID / 2) * SPACING;
        const z = (j - GRID / 2) * SPACING;

        let y =
          Math.sin(x * 0.5 + time * 0.6) * 0.5 +
          Math.cos(z * 0.4 + time * 0.4) * 0.4 +
          Math.sin((x + z) * 0.25 + time * 0.8) * 0.3 +
          Math.cos(x * 0.15 - z * 0.2 + time * 0.3) * 0.2;

        const mouseWorldX = mx * 8;
        const mouseWorldZ = my * 8;
        const dist = Math.sqrt((x - mouseWorldX) ** 2 + (z - mouseWorldZ) ** 2);
        if (dist < 5) {
          y += Math.sin(dist * 3 - time * 4) * Math.max(0, 1 - dist / 5) * 0.6;
        }

        posArr[idx + 1] = y;

        const t = Math.max(0, Math.min(1, (y + 1.5) / 3));

        if (isDark) {
          colArr[idx]     = 0.04 + t * 0.35;
          colArr[idx + 1] = 0.10 + t * 0.55;
          colArr[idx + 2] = 0.45 + t * 0.55;
        } else {
          colArr[idx]     = 0.05 + t * 0.30;
          colArr[idx + 1] = 0.15 - t * 0.02;
          colArr[idx + 2] = 0.65 - t * 0.05;
        }
      }
    }

    pos.needsUpdate = true;
    col.needsUpdate = true;

    if (groupRef.current) {
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        Math.PI / 8 + mx * 0.1,
        0.03
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -Math.PI / 2.8 + my * 0.08,
        0.03
      );

      const scrollY = window.scrollY || 0;
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        -scrollY * 0.003,
        0.05
      );
    }
  });

  return (
    <group ref={groupRef} rotation={[-Math.PI / 2.8, 0, Math.PI / 8]}>
      <points ref={pointsRef} geometry={geometry}>
        <pointsMaterial
          size={isDark ? 0.07 : 0.13}
          vertexColors
          transparent
          opacity={isDark ? 0.85 : 1}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
}

function AccentOrbs({ theme }: { theme: 'light' | 'dark' }) {
  const isDark = theme === 'dark';

  const orbs = useMemo(
    () => [
      { position: [-3, 2, -2] as [number, number, number], color: isDark ? '#60a5fa' : '#3b82f6', size: 0.15, speed: 1.5 },
      { position: [4, 1.5, -1] as [number, number, number], color: isDark ? '#a78bfa' : '#7c3aed', size: 0.12, speed: 2 },
      { position: [1, 3, -3] as [number, number, number], color: isDark ? '#22d3ee' : '#06b6d4', size: 0.1, speed: 1.8 },
      { position: [-2, 2.5, 1] as [number, number, number], color: isDark ? '#818cf8' : '#6366f1', size: 0.08, speed: 1.2 },
    ],
    [isDark],
  );

  return (
    <>
      {orbs.map((orb, i) => (
        <Float key={i} speed={orb.speed} rotationIntensity={0} floatIntensity={1.5}>
          <mesh position={orb.position}>
            <sphereGeometry args={[orb.size, 16, 16]} />
            <meshBasicMaterial color={orb.color} transparent opacity={isDark ? 0.6 : 0.7} />
          </mesh>
          <mesh position={orb.position}>
            <sphereGeometry args={[orb.size * 3, 16, 16]} />
            <meshBasicMaterial color={orb.color} transparent opacity={isDark ? 0.08 : 0.12} />
          </mesh>
        </Float>
      ))}
    </>
  );
}

export const HeroAuroraBackground = () => {
  const { actualTheme } = useTheme();
  const isDark = actualTheme === 'dark';

  return (
    <div className="absolute inset-0 z-0" style={{ backgroundColor: isDark ? 'transparent' : '#e2e8f0' }}>
      <Canvas
        camera={{ position: [0, 5, 10], fov: 50 }}
        eventSource={document.body}
        eventPrefix="client"
      >
        <WaveField theme={actualTheme} />
        <AccentOrbs theme={actualTheme} />
      </Canvas>

      <div
        className={`absolute inset-0 bg-gradient-to-b from-transparent via-transparent ${
          isDark ? 'to-background' : 'to-background/30'
        } pointer-events-none`}
      />
    </div>
  );
};
