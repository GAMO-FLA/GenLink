import React, { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { HeroVoxelBackground } from './hero-voxel-background';
import { HeroHexagonBackground } from './hero-hexagon-background';
import { HeroAuroraBackground } from './hero-aurora-background';

type BackgroundVariant = 'voxel' | 'hexagon' | 'aurora';
const BACKGROUND_VARIANTS: BackgroundVariant[] = ['hexagon', 'aurora', 'voxel'];
const ROTATION_INTERVAL_MS = 24 * 60 * 60 * 1000;
const STORAGE_KEY = 'heroBackgroundRotation';

const getInitialVariant = (): BackgroundVariant => {
  if (typeof window === 'undefined') {
    return 'hexagon';
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const now = Date.now();

    if (!raw) {
      const initial = {
        index: 0,
        lastRotatedAt: now,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return BACKGROUND_VARIANTS[initial.index];
    }

    const parsed = JSON.parse(raw) as { index?: unknown; lastRotatedAt?: unknown };
    const storedIndex = typeof parsed.index === 'number' ? parsed.index : 0;
    const safeIndex =
      storedIndex >= 0 && storedIndex < BACKGROUND_VARIANTS.length ? storedIndex : 0;
    const lastRotatedAt =
      typeof parsed.lastRotatedAt === 'number' ? parsed.lastRotatedAt : now;

    const shouldRotate = now - lastRotatedAt >= ROTATION_INTERVAL_MS;
    const nextIndex = shouldRotate
      ? (safeIndex + 1) % BACKGROUND_VARIANTS.length
      : safeIndex;

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        index: nextIndex,
        lastRotatedAt: shouldRotate ? now : lastRotatedAt,
      })
    );

    return BACKGROUND_VARIANTS[nextIndex];
  } catch {
    return 'hexagon';
  }
};

export const HeroBackground = () => {
  const { actualTheme } = useTheme();
  const isDark = actualTheme === 'dark';
  const [backgroundVariant] = useState<BackgroundVariant>(() => getInitialVariant());

  const renderBackground = () => {
    switch (backgroundVariant) {
      case 'hexagon':
        return <HeroHexagonBackground />;
      case 'aurora':
        return <HeroAuroraBackground />;
      case 'voxel':
      default:
        return <HeroVoxelBackground />;
    }
  };

  return (
    <div className={`absolute inset-0 overflow-hidden ${isDark ? 'bg-background' : 'bg-white'}`}>
      {/* 3D Scene Selection */}
      {renderBackground()}

      {/* Dark Mode Overlays */}
      {isDark && (
        <>
          {/* Grid lines commented out as requested */}
          {/* <div className="absolute inset-0 bg-tech-grid opacity-[0.02] pointer-events-none" /> */}
          
          <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-primary/5 pointer-events-none" />
          {/* Stronger fade at bottom for dark mode to blend with content */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background pointer-events-none" />
        </>
      )}

      {/* Light Mode Overlays */}
      {!isDark && (
        <>
          {/* Grid lines commented out as requested */}
          {/* <div 
            className="absolute inset-0 pointer-events-none" 
            style={{
              backgroundImage: `
                linear-gradient(to right, rgba(0, 0, 0, 0.03) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(0, 0, 0, 0.03) 1px, transparent 1px)
              `,
              backgroundSize: '40px 40px',
              maskImage: 'linear-gradient(to bottom, black 40%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, black 40%, transparent 100%)'
            }}
          /> */}
          
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] opacity-40 pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-b from-blue-50/80 via-indigo-50/50 to-transparent blur-3xl" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/50 to-white pointer-events-none" />
        </>
      )}
    </div>
  );
};
