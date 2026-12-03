import React, { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { HeroVoxelBackground } from './hero-voxel-background';
import { HeroHexagonBackground } from './hero-hexagon-background';
import { HeroAuroraBackground } from './hero-aurora-background';

type BackgroundVariant = 'voxel' | 'hexagon' | 'aurora';
// Only the hexagon field is in use: it fills the hero edge to edge and keeps the text readable.
// Aurora leaves a bare corner on wide screens and voxel is too busy behind text; add them back here to rotate again.
const BACKGROUND_VARIANTS: BackgroundVariant[] = ['hexagon'];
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
    <div className={`absolute inset-0 overflow-hidden bg-background`}>
      {/* 3D Scene Selection */}
      {renderBackground()}

      {/* Subtle tint (dark only) and a short fade at the bottom edge */}
      {isDark && (
        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-primary/5 pointer-events-none" />
      )}
      <div className="absolute inset-x-0 bottom-0 h-[15%] bg-gradient-to-b from-transparent to-background pointer-events-none" />
    </div>
  );
};
