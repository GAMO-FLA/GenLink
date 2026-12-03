import React, { useState, useEffect } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '@/lib/firebase';
import { useDebounce } from '@/hooks/useDebounce';
import { toast } from 'sonner';
import { Project } from '@/types/project';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { useI18n } from '@/contexts/I18nContext';
import { cn } from '@/lib/utils';
import {
  EmptyState,
  ErrorState,
  Heading,
  Lede,
  MonoLabel,
  PillButton,
  PillTabs,
  Section,
  Shimmer,
  SiteCard,
  SiteInput,
  SitePage,
  SkeletonGrid,
  StatusTag,
  siteInputClass,
} from '@/components/site';

const getProjectsFunction = httpsCallable(functions, 'projects');

// Projects carry no image, so each cover is one of the site gradients, always the same for a given id.
const COVER_GRADIENTS = [
  { className: 'site-gradient-sunrise', ink: 'text-[#131619]' },
  { className: 'site-gradient-meadow', ink: 'text-[#131619]' },
  { className: 'site-gradient-ocean', ink: 'text-[#fff]' },
  { className: 'site-gradient-blossom', ink: 'text-[#131619]' },
  { className: 'site-gradient-dusk', ink: 'text-[#fff]' },
] as const;

function coverFor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return COVER_GRADIENTS[hash % COVER_GRADIENTS.length];
}

const MAX_TAGS = 3;

// Helper to safely format date
function formatDate(date: Date | undefined | string | unknown) {
  if (!date) return null;
  try {
    const dateObj = date instanceof Date ? date : new Date(date as string);
    if (isNaN(dateObj.getTime())) return null;
    return format(dateObj, 'MMM d, yyyy');
  } catch {
    return null;
  }
}

function FilterSelect({ label, className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  return (
    <div className={cn('relative min-w-0', className)}>
      <select aria-label={label} className={cn(siteInputClass, 'cursor-pointer appearance-none truncate pr-10 text-[15px]')} {...props}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-site-body" aria-hidden="true" />
    </div>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 max-w-full">
      <MonoLabel as="dt" className="block text-[11px]">{label}</MonoLabel>
      <dd className="mt-1 truncate text-[15px] font-medium tabular-nums text-site-ink">{children}</dd>
    </div>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const { t } = useI18n();
  const cover = coverFor(project.id);
  const formattedDate = formatDate(project.submittedAt);
  const categories = project.categories ?? [];
  const title = String(project.title ?? '').trim();

  return (
    <SiteCard as="article" padded={false} interactive className="group relative flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[16/9] shrink-0 overflow-hidden bg-site-sunken">
        <div className={cn('site-grain flex size-full items-end overflow-hidden p-5', cover.className)} aria-hidden="true">
          <span className={cn('select-none text-[104px] font-semibold leading-[0.72] tracking-[-0.06em] opacity-25', cover.ink)}>
            {Array.from(title)[0]?.toUpperCase()}
          </span>
        </div>
        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
          <span className="site-mono rounded-full bg-site-card px-2.5 py-1 text-[11px] text-site-ink shadow-site">
            {project.teamId ? t('common.projectShowcase.team', 'Team') : t('common.site.projects.solo', 'Solo')}
          </span>
          {project.youtubeVideoId && (
            <span className="site-mono shrink-0 rounded-full bg-site-ink px-2.5 py-1 text-[11px] text-site-canvas">
              {t('common.site.projects.hasVideo', 'Video')}
            </span>
          )}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-6">
        <h2 className="site-h4 line-clamp-2 break-words">
          <Link
            to={`/p/${project.id}`}
            className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-site-ink"
          >
            {title || t('common.site.projects.untitled', 'Untitled project')}
          </Link>
        </h2>

        {project.description && (
          <p className="mt-3 line-clamp-2 break-words text-[15px] leading-6 text-site-body">{project.description}</p>
        )}

        {categories.length > 0 && (
          <ul className="mt-4 flex min-w-0 flex-wrap gap-1.5" aria-label={t('common.projects.categories', 'Categories')}>
            {categories.slice(0, MAX_TAGS).map((category) => (
              <li key={category} className="min-w-0 max-w-full">
                <StatusTag className="block max-w-full truncate">{category}</StatusTag>
              </li>
            ))}
            {categories.length > MAX_TAGS && (
              <li>
                <StatusTag className="tabular-nums">+{categories.length - MAX_TAGS}</StatusTag>
              </li>
            )}
          </ul>
        )}

        {(project.challengeTitle || formattedDate) && (
          <div className="mt-auto pt-6">
            <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 border-t border-site-hairline pt-5">
              {project.challengeTitle ? (
                <Fact label={t('common.projectShowcase.challenge', 'Challenge')}>{project.challengeTitle}</Fact>
              ) : (
                <div />
              )}
              {formattedDate && <Fact label={t('common.projects.submitted', 'Submitted')}>{formattedDate}</Fact>}
            </dl>
          </div>
        )}
      </div>
    </SiteCard>
  );
}

const Projects = () => {
  const { t } = useI18n();
  const [projects, setProjects] = useState<Project[]>([]);
  const [allProjects, setAllProjects] = useState<Project[]>([]); // Store all for category calculation
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
  const [dateFilter, setDateFilter] = useState<'all' | 'week' | 'month'>('all');
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(false); // presentational: swaps the grid for the error block
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);

  // Debounce search query
  const debouncedSearch = useDebounce(searchQuery, 500);

  // Calculate available categories from all projects
  useEffect(() => {
    const categorySet = new Set<string>();
    allProjects.forEach(project => {
      if (project.categories && project.categories.length > 0) {
        project.categories.forEach(cat => categorySet.add(cat));
      }
    });
    setAvailableCategories(Array.from(categorySet).sort());
  }, [allProjects]);

  // Fetch projects when filters change
  useEffect(() => {
    fetchProjects(true);
  }, [debouncedSearch, selectedCategory]);

  // Apply client-side filters (sort, date)
  const filteredAndSortedProjects = React.useMemo(() => {
    let filtered = [...projects];

    // Apply date filter
    if (dateFilter !== 'all') {
      const now = new Date();
      let cutoffDate = new Date();

      if (dateFilter === 'week') {
        cutoffDate.setDate(now.getDate() - 7);
      } else if (dateFilter === 'month') {
        cutoffDate.setMonth(now.getMonth() - 1);
      }

      filtered = filtered.filter(project => {
        if (!project.submittedAt) return false;
        const submitDate = project.submittedAt instanceof Date
          ? project.submittedAt
          : new Date(project.submittedAt);
        return submitDate >= cutoffDate;
      });
    }

    // Apply sort
    filtered.sort((a, b) => {
      const dateA = a.submittedAt
        ? (a.submittedAt instanceof Date ? a.submittedAt : new Date(a.submittedAt))
        : new Date(0);
      const dateB = b.submittedAt
        ? (b.submittedAt instanceof Date ? b.submittedAt : new Date(b.submittedAt))
        : new Date(0);

      return sortBy === 'newest'
        ? dateB.getTime() - dateA.getTime()
        : dateA.getTime() - dateB.getTime();
    });

    return filtered;
  }, [projects, dateFilter, sortBy]);

  const fetchProjects = async (reset: boolean = false) => {
    try {
      if (reset) {
        setLoading(true);
        setLoadError(false);
        setCursor(null);
      } else {
        setLoadingMore(true);
      }

      const result = await getProjectsFunction({
        limit: 24,
        cursor: reset ? null : cursor,
        searchQuery: debouncedSearch,
        categoryFilter: selectedCategory,
      });

      const data = result.data as {
        success: boolean;
        projects: Project[];
        hasMore: boolean;
        nextCursor: string | null;
      };

      if (data.success) {
        const fetchedProjects = data.projects;
        if (reset) {
          setProjects(fetchedProjects);
          setAllProjects(fetchedProjects);
        } else {
          const updatedProjects = [...projects, ...fetchedProjects];
          setProjects(updatedProjects);
          setAllProjects(updatedProjects);
        }
        setHasMore(data.hasMore);
        setCursor(data.nextCursor);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
      if (reset) setLoadError(true);
      toast.error(t('common.feedback.networkError', 'Network error. Please try again.'));
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const hasActiveFilters = Boolean(searchQuery) || selectedCategory !== 'All' || dateFilter !== 'all' || sortBy !== 'newest';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setDateFilter('all');
    setSortBy('newest');
  };

  const count = filteredAndSortedProjects.length;
  const hasCategories = availableCategories.length > 0;

  return (
    <SitePage>
      <Section className="pb-16 pt-12 md:pb-24 md:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <Heading level={1}>{t('common.site.projects.title', 'Projects')}</Heading>
          <div className="pb-1 md:pb-3" aria-live="polite">
            {loading ? (
              <Shimmer className="h-4 w-24" />
            ) : loadError ? null : (
              <MonoLabel as="p" className="tabular-nums">
                <span className="text-site-ink">
                  {count}
                  {hasMore ? '+' : ''}
                </span>{' '}
                {count !== 1 ? t('common.projects.projects', 'projects') : t('common.projects.project', 'project')}
              </MonoLabel>
            )}
          </div>
        </div>
        <Lede className="mt-5 max-w-[52ch] text-pretty">
          {t('common.site.projects.lede', 'Work that participants submitted to challenges and made public. Open one to read the write-up and watch the demo.')}
        </Lede>

        {/* Search is inlined here so the input keeps focus across re-renders. */}
        <div
          className={cn(
            'mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2',
            hasCategories ? 'lg:grid-cols-[minmax(0,1fr)_220px_180px]' : 'sm:grid-cols-[minmax(0,1fr)_180px]',
          )}
        >
          <div className={hasCategories ? 'sm:col-span-2 lg:col-span-1' : undefined}>
            <SiteInput
              type="search"
              icon={<Search />}
              aria-label={t('common.site.projects.searchLabel', 'Search projects')}
              placeholder={t('common.site.projects.searchPlaceholder', 'Search by title, description or challenge')}
              autoComplete="off"
              enterKeyHint="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          {hasCategories && (
            <FilterSelect
              label={t('common.projects.categories', 'Categories')}
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="All">{t('common.projects.allCategories', 'All Categories')}</option>
              {availableCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </FilterSelect>
          )}
          <FilterSelect
            label={t('common.projects.sortBy', 'Sort By')}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest')}
          >
            <option value="newest">{t('common.site.projects.sortNewest', 'Newest first')}</option>
            <option value="oldest">{t('common.site.projects.sortOldest', 'Oldest first')}</option>
          </FilterSelect>
        </div>

        <div className="mt-4 flex items-center justify-between gap-4">
          <PillTabs
            label={t('common.projects.submitted', 'Submitted')}
            value={dateFilter}
            onChange={(value) => setDateFilter(value as 'all' | 'week' | 'month')}
            className="min-w-0"
            tabs={[
              { value: 'all', label: t('common.site.projects.dateAll', 'All time') },
              { value: 'week', label: t('common.site.projects.dateWeek', 'This week') },
              { value: 'month', label: t('common.site.projects.dateMonth', 'This month') },
            ]}
          />
          {hasActiveFilters && (
            <PillButton variant="ghost" size="sm" className="hidden shrink-0 sm:inline-flex" onClick={clearFilters}>
              <X aria-hidden="true" />
              {t('common.site.projects.clear', 'Clear filters')}
            </PillButton>
          )}
        </div>

        <div className="mt-8 min-h-[420px]">
          {loading ? (
            <SkeletonGrid count={6} columns={3} media />
          ) : loadError ? (
            <ErrorState onRetry={() => fetchProjects(true)} />
          ) : count === 0 ? (
            hasActiveFilters ? (
              <EmptyState
                icon={<Search />}
                title={t('common.site.projects.emptyTitle', 'No projects match')}
                description={t('common.site.projects.emptyBody', 'Try a different search, or clear the filters to see every public project.')}
                action={
                  <PillButton variant="outline" onClick={clearFilters}>
                    {t('common.site.projects.clear', 'Clear filters')}
                  </PillButton>
                }
              />
            ) : (
              <EmptyState
                icon={<Search />}
                title={t('common.emptyStates.noProjects', 'No projects yet')}
                description={t('common.site.projects.noneBody', 'Public projects appear here once participants submit them to a challenge.')}
                action={
                  <PillButton asChild variant="outline">
                    <Link to="/challenges">{t('common.site.projects.seeChallenges', 'See challenges')}</Link>
                  </PillButton>
                }
              />
            )
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredAndSortedProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>

              {hasMore && (
                <div className="mt-10 flex justify-center">
                  <PillButton variant="outline" loading={loadingMore} onClick={() => fetchProjects(false)}>
                    {t('common.site.projects.loadMore', 'Load more')}
                  </PillButton>
                </div>
              )}
            </>
          )}
        </div>
      </Section>
    </SitePage>
  );
};

export default Projects;
