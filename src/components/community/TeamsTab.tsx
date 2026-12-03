import { useState, useEffect } from 'react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '@/lib/firebase';
import { useI18n } from '@/contexts/I18nContext';
import { SearchBar } from './SearchBar';
import { TeamListItem } from './TeamListItem';
import { TeamCard } from './TeamCard';
import { ControlsRow, RowSkeletons, rowListClass, type BrowseView } from './BrowseControls';
import { ClearFilters, EmptyState, ErrorState, LoadMore, PillButton, SiteSelect, SkeletonGrid, siteGridColumns } from '@/components/site';
import { UsersRound } from 'lucide-react';
import TeamDetailsModal from '@/components/teams/TeamDetailsModal';
import { Team } from '@/types/team';
import { useDebounce } from '@/hooks/useDebounce';
import { toast } from 'sonner';

// Initialize the cloud function
const getTeamsFunction = httpsCallable(functions, 'teams');

export const TeamsTab = () => {
  const { t } = useI18n();
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<string | null>(null);
  // Presentational only: layout choice and whether the first page failed to load
  const [view, setView] = useState<BrowseView>('grid');
  const [loadError, setLoadError] = useState(false);
  
  // Filters
  const [availabilityFilter, setAvailabilityFilter] = useState<'All' | 'Available' | 'Full'>('All');
  const [submissionFilter, setSubmissionFilter] = useState<'All' | 'Submitted' | 'Not Submitted'>('All');

  // Debounce search query for optimization
  const debouncedSearch = useDebounce(searchQuery, 500);

  // Fetch teams when search query or filters change
  useEffect(() => {
    fetchTeams(true);
  }, [debouncedSearch, availabilityFilter, submissionFilter]);

  const fetchTeams = async (reset: boolean = false) => {
    try {
      if (reset) {
        setLoading(true);
        setLoadError(false);
        setCursor(null);
      } else {
        setLoadingMore(true);
      }

      const result = await getTeamsFunction({
        limit: 24,
        cursor: reset ? null : cursor,
        searchQuery: debouncedSearch,
        availabilityFilter,
        submissionFilter,
      });

      const data = result.data as {
        success: boolean;
        teams: Team[];
        hasMore: boolean;
        nextCursor: string | null;
      };

      if (data.success) {
        if (reset) {
          setTeams(data.teams);
        } else {
          setTeams(prev => [...prev, ...data.teams]);
        }
        setHasMore(data.hasMore);
        setCursor(data.nextCursor);
      }
    } catch (error) {
      console.error('Error fetching teams:', error);
      toast.error(t('common.teams.failedToLoadTeams', 'Failed to load teams. Please try again.'));
      if (reset) setLoadError(true);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // Team details page
  const teamHref = (team: Team) => `/t/${team.id}`;

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      fetchTeams(false);
    }
  };

  const isInitialLoad = loading && teams.length === 0;
  const filtersActive = availabilityFilter !== 'All' || submissionFilter !== 'All';
  const clearFilters = () => {
    setAvailabilityFilter('All');
    setSubmissionFilter('All');
  };
  const clearAll = () => {
    setSearchQuery('');
    clearFilters();
  };

  return (
    <div className="space-y-8">
      <ControlsRow
        search={
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder={t('common.site.community.searchTeams', 'Search teams')}
          />
        }
        filters={
          <>
            <SiteSelect compact
              label={t('common.teams.availability', 'Availability')}
              value={availabilityFilter}
              onValueChange={(value) => setAvailabilityFilter(value as typeof availabilityFilter)}
            >
              <option value="All">{t('common.site.community.anyAvailability', 'Any availability')}</option>
              <option value="Available">{t('common.site.community.openToJoin', 'Open to join')}</option>
              <option value="Full">{t('common.site.community.fullTeams', 'Full teams')}</option>
            </SiteSelect>
            <SiteSelect compact
              label={t('common.teams.submission', 'Submission')}
              value={submissionFilter}
              onValueChange={(value) => setSubmissionFilter(value as typeof submissionFilter)}
            >
              <option value="All">{t('common.site.community.anyStatus', 'Any status')}</option>
              <option value="Submitted">{t('common.site.community.hasSubmitted', 'Has submitted')}</option>
              <option value="Not Submitted">{t('common.site.community.notSubmitted', 'Not submitted')}</option>
            </SiteSelect>
            {filtersActive && (
              <ClearFilters onClick={clearFilters} className="col-span-2 justify-self-start">
                {t('common.site.community.clearFilters', 'Clear filters')}
              </ClearFilters>
            )}
          </>
        }
        count={isInitialLoad || loadError ? null : teams.length}
        hasMore={hasMore}
        one={t('common.site.community.teamOne', 'team')}
        many={t('common.site.community.teamMany', 'teams')}
        view={view}
        onViewChange={setView}
      />

      {isInitialLoad ? (
        view === 'grid' ? <SkeletonGrid count={6} columns={3} lines={2} /> : <RowSkeletons square />
      ) : loadError && teams.length === 0 ? (
        <ErrorState
          title={t('common.site.community.teamsErrorTitle', 'Teams did not load')}
          onRetry={() => fetchTeams(true)}
        />
      ) : teams.length > 0 ? (
        <>
          {view === 'grid' ? (
            <div className={`grid gap-6 ${siteGridColumns[3]}`}>
              {teams.map((team, index) => (
                <TeamCard key={team.id} {...team} href={teamHref(team)} index={index} />
              ))}
            </div>
          ) : (
            <ul className={rowListClass}>
              {teams.map((team, index) => (
                <TeamListItem key={team.id} {...team} href={teamHref(team)} index={index} />
              ))}
            </ul>
          )}

          {hasMore && (
            <LoadMore loading={loadingMore} onClick={handleLoadMore}>
              {t('common.site.community.loadMore', 'Load more')}
            </LoadMore>
          )}
        </>
      ) : searchQuery || filtersActive ? (
        <EmptyState
          icon={<UsersRound />}
          title={t('common.site.community.noTeamsMatch', 'No teams match')}
          description={t('common.site.community.tryOtherTeamFilters', 'Try a different search, or clear the filters to see every public team.')}
          action={
            <PillButton variant="outline" onClick={clearAll}>
              {t('common.site.community.clearFilters', 'Clear filters')}
            </PillButton>
          }
        />
      ) : (
        <EmptyState
          icon={<UsersRound />}
          title={t('common.site.community.noTeamsYet', 'No public teams yet')}
          description={t('common.site.community.noTeamsYetBody', 'Teams formed for a challenge appear here once they are public.')}
        />
      )}

      {/* Team Details Modal */}
      {isTeamModalOpen && selectedTeam && (
        <TeamDetailsModal
          team={selectedTeam}
          isMember={false}
          onClose={() => {
            setIsTeamModalOpen(false);
            setSelectedTeam(null);
          }}
          onUpdate={fetchTeams}
        />
      )}
    </div>
  );
};
