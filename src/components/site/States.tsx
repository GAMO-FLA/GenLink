import * as React from 'react';
import { RotateCw, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/contexts/I18nContext';
import { PillButton } from './PillButton';
import { SceneTile, sceneFor, type SceneKey } from './SceneArt';

interface EmptyStateProps {
  /** Kept for callers that pass one; the brand scene is shown instead. */
  icon?: React.ReactNode;
  /** Which brand scene to show. Defaults to one picked from the title, so a given message always gets the same picture. */
  scene?: SceneKey;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** One action, e.g. a PillButton that clears filters. */
  action?: React.ReactNode;
  className?: string;
}

/** One sentence and one action, inside a dashed card that keeps the page's shape. */
export function EmptyState({ scene, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center rounded-card border border-dashed border-site-hairline px-6 py-12 text-center', className)}>
      <SceneTile scene={scene ?? sceneFor(typeof title === 'string' ? title : 'empty')} className="mb-6 size-28 -rotate-3" tilt={-3} />
      <p className="site-h4">{title}</p>
      {description && <p className="mt-2 max-w-md text-site-body text-pretty">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

interface ErrorStateProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({ title, description, onRetry, className }: ErrorStateProps) {
  const { t } = useI18n();
  return (
    <div role="alert" className={cn('flex flex-col items-center rounded-card border border-site-hairline bg-site-card px-6 py-16 text-center', className)}>
      <div className="mb-5 flex size-12 items-center justify-center rounded-full bg-site-danger/10 text-site-danger" aria-hidden="true">
        <TriangleAlert className="size-5" />
      </div>
      <p className="site-h4">{title ?? t('common.site.states.errorTitle', 'Something went wrong')}</p>
      <p className="mt-2 max-w-md text-site-body text-pretty">
        {description ?? t('common.site.states.errorBody', 'We could not load this. Check your connection and try again.')}
      </p>
      {onRetry && (
        <PillButton variant="outline" className="mt-6" onClick={onRetry}>
          <RotateCw aria-hidden="true" />
          {t('common.site.states.retry', 'Try again')}
        </PillButton>
      )}
    </div>
  );
}

/** Block of placeholder shimmer. Size it with classes so it mirrors the real content. */
export function Shimmer({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-md bg-site-ink/[0.07]', className)} aria-hidden="true" />;
}

/** Placeholder with the same outline as a SiteCard holding a title and a few lines. */
export function CardSkeleton({ lines = 3, media = false, className }: { lines?: number; media?: boolean; className?: string }) {
  return (
    <div className={cn('overflow-hidden rounded-card border border-site-hairline bg-site-card', className)} aria-hidden="true">
      {/* Full-bleed like the covers on the real cards. */}
      {media && <Shimmer className="aspect-[16/9] w-full rounded-none" />}
      <div className="p-6">
        <Shimmer className="h-3 w-20" />
        <Shimmer className="mt-4 h-6 w-3/4" />
        <div className="mt-4 space-y-2.5">
          {Array.from({ length: lines }).map((_, i) => (
            <Shimmer key={i} className={cn('h-3.5', i === lines - 1 ? 'w-1/2' : 'w-full')} />
          ))}
        </div>
      </div>
    </div>
  );
}

const GRID_COLUMNS = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
} as const;

interface SkeletonGridProps {
  count?: number;
  columns?: keyof typeof GRID_COLUMNS;
  lines?: number;
  media?: boolean;
  className?: string;
}

/** Loading grid. Use the same `columns` as the real grid so nothing shifts when data arrives. */
export function SkeletonGrid({ count = 6, columns = 3, lines = 3, media = false, className }: SkeletonGridProps) {
  const { t } = useI18n();
  return (
    <div role="status" aria-label={t('common.site.states.loading', 'Loading')} className={cn('grid gap-6', GRID_COLUMNS[columns], className)}>
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} lines={lines} media={media} />
      ))}
    </div>
  );
}

export const siteGridColumns = GRID_COLUMNS;
