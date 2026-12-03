import React, { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Instances, Instance, Environment, Float } from '@react-three/drei';
import { useTheme } from '@/contexts/ThemeContext';
import * as THREE from 'three';

const Hexagon = ({ position, color, restY = 0,...props }: any) => {
  const ref = useRef<any>();
  const [hovered, setHover] = useState(false);
  
  useFrame((state) => {
    if (!ref.current) return;
    
    // Mouse interaction
    const vec = new THREE.Vector3(position[0], position[1], position[2]);
    vec.project(state.camera);
    
    const mouseX = state.mouse.x;
    const mouseY = state.mouse.y;
    
    const dist = Math.sqrt(
      Math.pow(vec.x - mouseX, 2) + 
      Math.pow(vec.y - mouseY, 2)
    );
    
    // Ripple/Wave effect
    // When mouse is close, scale up and move up
    const isClose = dist < 0.3;
    
    const targetScale = isClose ? 1.4 : 1;
    const targetY = isClose ? restY + 0.5 : restY;
    const targetRotation = isClose ? Math.PI / 6 : 0;

    ref.current.scale.x = THREE.MathUtils.lerp(ref.current.scale.x, targetScale, 0.1);
    ref.current.scale.z = THREE.MathUtils.lerp(ref.current.scale.z, targetScale, 0.1);
    ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, targetY, 0.1);
    ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, targetRotation, 0.05);
    
    // Color shift on hover (handled by material prop usually, but we can try to animate if needed)
  });

  return (
    <Instance
      ref={ref}
      position={position}
      color={color}
      {...props}
    />
  );
};

const HexGrid = ({ theme }: { theme: 'light' | 'dark' }) => {
  const { items, rim } = useMemo(() => {
    const items = [];
    const radius = 20; // Grid size
    const hexRadius = 0.6;
    // Edge-to-edge tiling for a 6-segment cylinder (vertices on +z, edge normals on x).
    // 1.03 spacing leaves a ~3% hairline gap that reads as grout.
    const isDark = theme === 'dark';
    // Light: real edge-to-edge layout with a visible grout gap (15%).
    // Dark: original layout, unchanged.
    const spacing = 1.15;
    const xStep = isDark ? hexRadius * 2 : Math.sqrt(3) * hexRadius * spacing;
    const zStep = isDark ? Math.sqrt(3) * hexRadius : 1.5 * hexRadius * spacing;

    const colors = {
      base: isDark ? "#1e293b" : "#93b0d8", // slate-800 : pale blue-gray
      highlight: isDark ? "#3b82f6" : "#3b82f6", // blue-500
      accent: isDark ? "#6366f1" : "#6366f1", // indigo-500
    };
    const rim = "#64748b"; // slate-500 outline (light only)

    // Hexagon grid logic
    for (let q = -radius; q <= radius; q++) {
      const r1 = Math.max(-radius, -q - radius);
      const r2 = Math.min(radius, -q + radius);
      for (let r = r1; r <= r2; r++) {
        const x = xStep * (q + r/2);
        const z = zStep * r;
        
        // Randomize initial height slightly
        let y = (Math.random() - 0.5) * 0.2;

        let color = colors.base;
        let restY = 0;
        const rand = Math.random();
        if (rand > 0.95) { color = colors.highlight; restY = 0.12; }
        else if (rand > 0.9) { color = colors.accent; restY = 0.12; }
        if (!isDark) y = restY;

        items.push({ position: [x, y, z], color, restY: isDark ? 0 : restY });
      }
    }
    return { items, colors, rim };
  }, [theme]);

  if (theme === 'dark') {
    return (
      <Instances range={1500}>
        <cylinderGeometry args={[0.6, 0.6, 0.2, 6]} />
        <meshStandardMaterial roughness={0.2} metalness={0.5} />
        {items.map((data, i) => (
          <Hexagon key={i} {...data} />
        ))}
      </Instances>
    );
  }

  // Light: dark outlined base slab + slightly smaller, taller, lighter top => bevelled tile with a rim line
  return (
    <>
      <Instances range={1500}>
        <cylinderGeometry args={[0.6, 0.6, 0.38, 6]} />
        <meshStandardMaterial roughness={0.7} metalness={0.05} />
        {items.map((data, i) => (
          <Hexagon key={i} {...data} color={rim} />
        ))}
      </Instances>
      <Instances range={1500}>
        <cylinderGeometry args={[0.53, 0.53, 0.42, 6]} />
        <meshStandardMaterial roughness={0.55} metalness={0.05} />
        {items.map((data, i) => (
          <Hexagon key={i} {...data} />
        ))}
      </Instances>
    </>
  );
};

export const HeroHexagonBackground = () => {
  const { actualTheme } = useTheme();

  return (
    <div className="absolute inset-0 z-0" style={{ backgroundColor: actualTheme === 'dark' ? 'transparent' : '#a3b1c6' }}>
      <Canvas
        camera={{ position: [0, 10, 10], fov: 40 }}
        eventSource={document.body}
        eventPrefix="client"
        shadows
      >
        <ambientLight intensity={actualTheme === 'dark' ? 0.5 : 0.55} />
        <directionalLight
          position={actualTheme === 'dark' ? [10, 10, 5] : [12, 8, 3]}
          intensity={actualTheme === 'dark' ? 1 : 1.1}
          castShadow 
        />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#3b82f6" />
        
        {actualTheme === 'dark' && <Environment preset="city" />}
        
        <SceneContent theme={actualTheme} />
      </Canvas>
      
      <div className={`absolute inset-0 bg-gradient-to-b from-transparent via-transparent ${actualTheme === 'dark' ? 'to-background' : 'to-background/30'} pointer-events-none`} />
    </div>
  );
};

function SceneContent({ theme }: { theme: 'light' | 'dark' }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      // Scroll interaction: Tilt the whole grid
      const scrollY = window.scrollY;
      const targetRotationX = -Math.PI / 6 + (scrollY * 0.0005);
      
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotationX, 0.1);
      
      // Mouse interaction: Slight tilt
      const { mouse } = state;
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, mouse.x * 0.05, 0.05);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, mouse.y * 0.05, 0.05);
    }
  });

  return (
    <group ref={groupRef} rotation={[-Math.PI / 6, 0, 0]}>
       <HexGrid theme={theme} />
    </group>
  );
}
