import { useState, useEffect } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { formatCurrency, convertToUSD } from '@/lib/currency';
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
  SkeletonGrid,
  StatusTag,
  siteInputClass,
} from '@/components/site';

const PLACEHOLDER_IMAGE = '/placeholder.svg';

// Cover used when a challenge has no image: one of the site gradients, always the same for a given id.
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

function Fact({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn('min-w-0', className)}>
      <MonoLabel as="dt" className="block text-[11px]">{label}</MonoLabel>
      <dd className="mt-1 truncate text-[15px] font-medium tabular-nums text-site-ink">{children}</dd>
    </div>
  );
}

function ChallengeCard({ challenge }) {
  const { t } = useI18n();
  const [imageFailed, setImageFailed] = useState(false);
  const hasImage = challenge.image && challenge.image !== PLACEHOLDER_IMAGE && !imageFailed;
  const cover = coverFor(challenge.id);
  const closingSoon = !challenge.isEnded && challenge.daysLeft !== null && challenge.daysLeft <= 3 && challenge.daysLeft > 0;
  const deadlineDate = challenge.deadline ? new Date(challenge.deadline) : null;
  const hasDeadline = deadlineDate !== null && !Number.isNaN(deadlineDate.getTime());
  const hasPrize = challenge.total_prize > 0 || challenge.prize !== t('common.marketing.noPrize', 'No prize');
  const category = challenge.categories && challenge.categories.length > 0 ? challenge.categories[0] : null;
  // One plain line for scanning: markdown marks and line breaks are dropped, the rest is clamped by CSS.
  const summary = String(challenge.description || '').replace(/[#*_`>~]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 200);

  return (
    <SiteCard as="article" padded={false} interactive className="group relative flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[16/9] shrink-0 overflow-hidden bg-site-sunken">
        {hasImage ? (
          <img
            src={challenge.image}
            alt=""
            loading="lazy"
            className="size-full object-cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className={cn('site-grain flex size-full items-end overflow-hidden p-5', cover.className)} aria-hidden="true">
            <span className={cn('select-none text-[104px] font-semibold leading-[0.72] tracking-[-0.06em] opacity-25', cover.ink)}>
              {Array.from(String(challenge.title).trim())[0]?.toUpperCase()}
            </span>
          </div>
        )}
        {(category || challenge.featured) && (
          <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
            {category ? (
              <span className="site-mono max-w-[70%] truncate rounded-full bg-site-card px-2.5 py-1 text-[11px] text-site-ink shadow-site">
                {category}
              </span>
            ) : (
              <span />
            )}
            {challenge.featured && (
              <span className="site-mono shrink-0 rounded-full bg-site-ink px-2.5 py-1 text-[11px] text-site-canvas">
                {t('common.challenges.featured', 'Featured')}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {challenge.isEnded ? (
            <StatusTag>{t('common.challenges.ended', 'Ended')}</StatusTag>
          ) : closingSoon ? (
            <StatusTag tone="warning">{t('common.site.challenges.tagClosing', 'Closing soon')}</StatusTag>
          ) : (
            <StatusTag tone="success">{t('common.site.challenges.tagOpen', 'Open')}</StatusTag>
          )}
          {!challenge.isEnded && (
            <MonoLabel className="text-[11px] tabular-nums">
              {challenge.daysLeft === null
                ? t('common.challenges.noDeadline', 'No deadline')
                : challenge.daysLeft === 1
                  ? t('common.site.challenges.oneDayLeft', '1 day left')
                  : `${challenge.daysLeft} ${t('common.challenges.daysLeft', 'days left')}`}
            </MonoLabel>
          )}
        </div>

        <h2 className="site-h4 mt-4 line-clamp-2 break-words">
          <Link
            to={`/challenge/${challenge.id}`}
            className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-site-ink"
          >
            {challenge.title}
          </Link>
        </h2>

        {challenge.organizer && (
          <p className="mt-3 flex min-w-0 items-center gap-2 text-sm text-site-body">
            {challenge.organizerLogo && (
              <img
                src={challenge.organizerLogo}
                alt=""
                loading="lazy"
                className="size-5 shrink-0 rounded-full bg-site-sunken object-contain"
              />
            )}
            <span className="truncate">{challenge.organizer}</span>
          </p>
        )}

        {summary && <p className="mt-3 truncate text-sm leading-6 text-site-body">{summary}</p>}

        <div className="mt-auto pt-6">
          <dl className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-x-6 gap-y-3 border-t border-site-hairline pt-5">
            {hasPrize && (
              <Fact
                label={t('common.site.challenges.factPrize', 'Prize')}
                className="col-span-full min-[380px]:col-span-1 lg:col-span-full xl:col-span-1"
              >
                {challenge.total_prize > 0 ? formatCurrency(challenge.total_prize, challenge.currency) : challenge.prize}
              </Fact>
            )}
            {hasDeadline && (
              <Fact label={t('common.site.challenges.factDeadline', 'Deadline')}>{format(deadlineDate, 'MMM d, yyyy')}</Fact>
            )}
            <Fact label={t('common.site.challenges.factJoined', 'Joined')}>{challenge.participants}</Fact>
          </dl>
        </div>
      </div>
    </SiteCard>
  );
}

export default function PublicChallenges() {
  const { t } = useI18n();
  const [challenges, setChallenges] = useState([]);
  const [filteredChallenges, setFilteredChallenges] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [availableCategories, setAvailableCategories] = useState([]);
  const [sortBy, setSortBy] = useState('newest');
  const [loadError, setLoadError] = useState(false);
  const [filters, setFilters] = useState({
    status: {
      active: true,
      upcoming: false,
      ended: false,
    },
    prizeRange: {
      any: true,
      under1k: false,
      '1k-5k': false,
      '5k-10k': false,
      over10k: false
    }
  });

  // Fetch challenges from Firebase
  useEffect(() => {
    const fetchChallenges = async () => {
      try {
        setIsLoading(true);
        setLoadError(false);
        
        // Create a query for public challenges only
        const challengesRef = collection(db, 'challenges');
        const challengesQuery = query(
          challengesRef,
          where('visibility', '==', 'public'),
          where('status', 'in', ['active', 'judging', 'completed']),
          orderBy('createdAt', 'desc'),
          limit(50)
        );
        
        const challengesSnapshot = await getDocs(challengesQuery);
        // Offline, Firestore answers from its empty cache instead of throwing: show the error, not "nothing open".
        if (challengesSnapshot.empty && challengesSnapshot.metadata.fromCache) setLoadError(true);
        const challengesList = [];
        const categoriesSet = new Set();
        
        challengesSnapshot.forEach((doc) => {
          const data = doc.data();
          
          // Convert Firebase timestamp to JS Date
          const createdAt = data.createdAt ? new Date(data.createdAt.seconds * 1000) : new Date();
          const deadlineDate = data.deadline ? new Date(data.deadline) : null;
          
          // Calculate days left till deadline
          const today = new Date();
          // null = no deadline set (open-ended while status is 'active')
          const daysLeft: number | null = deadlineDate 
            ? Math.ceil((deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
            : null;
          
          // Add all categories to our set
          if (data.categories && data.categories.length) {
            data.categories.forEach(category => categoriesSet.add(category));
          }
          
          // Create challenge object
          const isEnded = data.status === 'judging' || data.status === 'completed' || (daysLeft !== null && daysLeft <= 0);

          const challenge = {
            id: doc.id,
            title: data.title || t('common.marketing.unnamedChallenge', 'Unnamed Challenge'),
            organizer: data.companyInfo?.name || t('common.marketing.unknownOrganization', 'Unknown Organization'),
            organizerLogo: data.companyInfo?.logoUrl || null,
            prize: data.prize || t('common.marketing.noPrize', 'No prize'),
            total_prize: data.total_prize || 0,
            currency: data.currency,
            participants: data.participants || 0,
            daysLeft: daysLeft,
            image: data.coverImageUrl || "/placeholder.svg",
            category: data.categories && data.categories.length ? data.categories[0] : t('common.challenges.uncategorized', 'Uncategorized'),
            categories: data.categories || [],
            featured: data.featured || false,
            deadline: data.deadline || null,
            description: data.description || '',
            skills: data.skills || [],
            createdAt: createdAt,
            challengeStatus: data.status as string,
            isEnded,
          };
          
          challengesList.push(challenge);
        });
        
        setChallenges(challengesList);
        setFilteredChallenges(challengesList);
        setAvailableCategories(Array.from(categoriesSet));
      } catch (error) {
        console.error("Error fetching challenges:", error);
        setLoadError(true);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchChallenges();
  }, [t]);

  // Update filters
  const updateFilter = (section, key) => {
    setFilters(prev => {
      const newFilters = { ...prev };
      // If it's a single selection section like status, uncheck all others
      if (['status', 'prizeRange'].includes(section)) {
        Object.keys(newFilters[section]).forEach(k => {
          newFilters[section][k] = k === key;
        });
      } else {
        // Toggle the value
        newFilters[section][key] = !newFilters[section][key];
      }
      return newFilters;
    });
  };

  // Filter challenges based on all criteria
  useEffect(() => {
    let results = challenges;
    
    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      results = results.filter(challenge => 
        challenge.title.toLowerCase().includes(term) || 
        challenge.organizer.toLowerCase().includes(term) ||
        challenge.description.toLowerCase().includes(term) ||
        challenge.categories.some(cat => cat.toLowerCase().includes(term)) ||
        challenge.skills.some(skill => skill.toLowerCase().includes(term))
      );
    }
    
    // Filter by category
    if (selectedCategory) {
      results = results.filter(challenge => 
        challenge.categories.includes(selectedCategory)
      );
    }
    
    // Filter by status
    if (filters.status.active && !filters.status.upcoming && !filters.status.ended) {
      results = results.filter(challenge => !challenge.isEnded);
    } else if (!filters.status.active && filters.status.upcoming) {
      // For future use: filter for challenges with a future start date
    } else if (!filters.status.active && !filters.status.upcoming && filters.status.ended) {
      results = results.filter(challenge => challenge.isEnded);
    }
    
    // Filter by prize range (convert each challenge's prize to USD for comparison)
    if (!filters.prizeRange.any) {
      if (filters.prizeRange.under1k) {
        results = results.filter(challenge => convertToUSD(challenge.total_prize, challenge.currency) < 1000);
      } else if (filters.prizeRange['1k-5k']) {
        results = results.filter(challenge => {
          const usd = convertToUSD(challenge.total_prize, challenge.currency);
          return usd >= 1000 && usd < 5000;
        });
      } else if (filters.prizeRange['5k-10k']) {
        results = results.filter(challenge => {
          const usd = convertToUSD(challenge.total_prize, challenge.currency);
          return usd >= 5000 && usd < 10000;
        });
      } else if (filters.prizeRange.over10k) {
        results = results.filter(challenge => convertToUSD(challenge.total_prize, challenge.currency) >= 10000);
      }
    }
    
    // Apply sorting
    if (sortBy === 'newest') {
      results = [...results].sort((a, b) => b.createdAt - a.createdAt);
    } else if (sortBy === 'prize') {
      results = [...results].sort((a, b) => convertToUSD(b.total_prize, b.currency) - convertToUSD(a.total_prize, a.currency));
    } else if (sortBy === 'deadline') {
      results = [...results].sort((a, b) => (a.daysLeft ?? Infinity) - (b.daysLeft ?? Infinity));
    }
    
    setFilteredChallenges(results);
  }, [challenges, searchTerm, selectedCategory, sortBy, filters]);

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSortBy('newest');
    setFilters({
      status: { active: true, upcoming: false, ended: false },
      prizeRange: { any: true, under1k: false, '1k-5k': false, '5k-10k': false, over10k: false }
    });
  };

  const activeStatus = Object.keys(filters.status).find((key) => filters.status[key]) ?? 'active';
  const activePrizeRange = Object.keys(filters.prizeRange).find((key) => filters.prizeRange[key]) ?? 'any';
  const hasActiveFilters =
    searchTerm !== '' || selectedCategory !== '' || sortBy !== 'newest' || activeStatus !== 'active' || activePrizeRange !== 'any';

  // The category select keeps its place while loading so the controls do not jump when data arrives.
  const showCategories = isLoading || availableCategories.length > 0;

  const count = filteredChallenges.length;
  const countLabel =
    activeStatus === 'active'
      ? t('common.site.challenges.countOpen', 'open')
      : activeStatus === 'ended'
        ? t('common.site.challenges.countEnded', 'ended')
        : t('common.challenges.challengesLabel', 'challenges');

  return (
    <Section className="pt-12 md:pt-20">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <Heading level={1}>{t('common.challenges.title', 'Challenges')}</Heading>
        <div className="pb-1 md:pb-3" aria-live="polite">
          {isLoading ? (
            <Shimmer className="h-4 w-20" />
          ) : loadError ? null : (
            <MonoLabel as="p" className="tabular-nums">
              <span className="text-site-ink">{count}</span> {countLabel}
            </MonoLabel>
          )}
        </div>
      </div>
      <Lede className="mt-5 max-w-[52ch] text-pretty">
        {t('common.site.challenges.lede', 'Real problems set by organizations. Pick one, build your answer alone or with a team, and submit it before the deadline.')}
      </Lede>

      {/* Search is inlined here so the input keeps focus across re-renders. */}
      <div
        className={cn(
          'mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2',
          showCategories ? 'lg:grid-cols-[minmax(0,1fr)_200px_200px_180px]' : 'lg:grid-cols-[minmax(0,1fr)_200px_180px]',
        )}
      >
        <div className="sm:col-span-2 lg:col-span-1">
          <SiteInput
            type="search"
            icon={<Search />}
            aria-label={t('common.site.challenges.searchLabel', 'Search challenges')}
            placeholder={t('common.site.challenges.searchPlaceholder', 'Search by title, organizer or skill')}
            autoComplete="off"
            enterKeyHint="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {showCategories && (
          <FilterSelect
            label={t('common.projects.categories', 'Categories')}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">{t('common.projects.allCategories', 'All Categories')}</option>
            {availableCategories.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </FilterSelect>
        )}
        <FilterSelect
          label={t('common.challenges.awardRange', 'Award Range')}
          value={activePrizeRange}
          onChange={(e) => updateFilter('prizeRange', e.target.value)}
        >
          {Object.keys(filters.prizeRange).map((range) => (
            <option key={range} value={range}>
              {range === 'any'
                ? t('common.site.challenges.anyPrize', 'Any prize')
                : range === 'under1k'
                  ? t('common.challenges.under1k', 'Under $1,000')
                  : range === '1k-5k'
                    ? t('common.challenges.prize1kTo5k', '$1,000 - $5,000')
                    : range === '5k-10k'
                      ? t('common.challenges.prize5kTo10k', '$5,000 - $10,000')
                      : t('common.challenges.over10k', 'Over $10,000')}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          label={t('common.projects.sortBy', 'Sort By')}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className={showCategories ? 'sm:col-span-2 lg:col-span-1' : undefined}
        >
          {['newest', 'prize', 'deadline'].map((option) => (
            <option key={option} value={option}>
              {option === 'newest'
                ? t('common.site.challenges.sortNewest', 'Newest first')
                : option === 'prize'
                  ? t('common.site.challenges.sortPrize', 'Highest prize')
                  : t('common.site.challenges.sortDeadline', 'Closing soon')}
            </option>
          ))}
        </FilterSelect>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <PillTabs
          label={t('common.challenges.status', 'Status')}
          value={activeStatus}
          onChange={(status) => updateFilter('status', status)}
          className="min-w-0"
          tabs={Object.keys(filters.status).map((status) => ({
            value: status,
            label:
              status === 'active'
                ? t('common.site.challenges.tabOpen', 'Open')
                : status === 'upcoming'
                  ? t('common.challenges.statusUpcoming', 'Upcoming')
                  : status === 'ended'
                    ? t('common.challenges.statusEnded', 'Ended')
                    : status,
          }))}
        />
        {hasActiveFilters && (
          <PillButton variant="ghost" size="sm" className="shrink-0" onClick={resetFilters}>
            <X aria-hidden="true" />
            {t('common.site.challenges.clear', 'Clear filters')}
          </PillButton>
        )}
      </div>

      <div className="mt-8 min-h-[420px]">
        {isLoading ? (
          <SkeletonGrid count={6} columns={3} media />
        ) : loadError ? (
          <ErrorState />
        ) : count === 0 ? (
          hasActiveFilters ? (
            <EmptyState
              icon={<Search />}
              title={t('common.site.challenges.emptyTitle', 'No challenges match')}
              description={t('common.site.challenges.emptyBody', 'Try a different search, or clear the filters to see every open challenge.')}
              action={
                <PillButton variant="outline" onClick={resetFilters}>
                  {t('common.site.challenges.clear', 'Clear filters')}
                </PillButton>
              }
            />
          ) : (
            <EmptyState
              icon={<Search />}
              title={t('common.site.challenges.noneOpenTitle', 'Nothing open right now')}
              description={t('common.site.challenges.noneOpenBody', 'No challenge is taking submissions at the moment. Past ones are still here to read.')}
              action={
                <PillButton variant="outline" onClick={() => updateFilter('status', 'ended')}>
                  {t('common.site.challenges.seeEnded', 'See ended')}
                </PillButton>
              }
            />
          )
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredChallenges.map((challenge) => (
              <ChallengeCard key={challenge.id} challenge={challenge} />
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}
