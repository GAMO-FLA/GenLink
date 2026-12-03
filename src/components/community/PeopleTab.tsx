import { useState, useEffect } from 'react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '@/lib/firebase';
import { useI18n } from '@/contexts/I18nContext';
import { SearchBar } from './SearchBar';
import { PersonListItem } from './PersonListItem';
import { PersonCard } from './PersonCard';
import { ControlsRow, RowSkeletons, rowListClass, type BrowseView } from './BrowseControls';
import { ClearFilters, EmptyState, ErrorState, LoadMore, PillButton, SiteSelect, SkeletonGrid, siteGridColumns } from '@/components/site';
import { Users } from 'lucide-react';
import ProfileModal from '@/components/ProfileModal';
import { useDebounce } from '@/hooks/useDebounce';
import { toast } from 'sonner';

interface Profile {
  id: string;
  username?: string;
  firstName: string;
  lastName: string;
  name: string; // Computed from firstName + lastName for display
  title?: string;
  photo?: string;
  location?: string;
  badges?: string[];
  xp?: number;
  contributions?: number;
  skills?: string[];
  social?: {
    github?: string;
    twitter?: string;
    linkedin?: string;
  };
  // Additional profile fields for modal
  email?: string;
  phone?: string;
  website?: string;
  about?: string;
  experience?: any[];
  education?: any[];
  projects?: any[];
  coverPhoto?: string;
  projectsCount?: number;
}

// Initialize the cloud function
const getPeopleFunction = httpsCallable(functions, 'people');

export const PeopleTab = () => {
  const { t } = useI18n();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPerson, setSelectedPerson] = useState<Profile | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<string | null>(null);
  // Presentational only: layout choice and whether the first page failed to load
  const [view, setView] = useState<BrowseView>('grid');
  const [loadError, setLoadError] = useState(false);
  
  // Filters
  const [locationFilter, setLocationFilter] = useState('All');
  const [skillFilter, setSkillFilter] = useState('All');

  // Debounce search query for optimization
  const debouncedSearch = useDebounce(searchQuery, 500);

  // Fetch profiles when search query or filters change
  useEffect(() => {
    fetchProfiles(true);
  }, [debouncedSearch, locationFilter, skillFilter]);

  const fetchProfiles = async (reset: boolean = false) => {
    try {
      if (reset) {
        setLoading(true);
        setLoadError(false);
        setCursor(null);
      } else {
        setLoadingMore(true);
      }

      const result = await getPeopleFunction({
        limit: 24,
        cursor: reset ? null : cursor,
        searchQuery: debouncedSearch,
        locationFilter: locationFilter !== 'All' ? locationFilter : undefined,
        skillFilter: skillFilter !== 'All' ? skillFilter : undefined,
      });

      const data = result.data as {
        success: boolean;
        profiles: Profile[];
        hasMore: boolean;
        nextCursor: string | null;
      };

      if (data.success) {
        if (reset) {
          setProfiles(data.profiles);
        } else {
          setProfiles(prev => [...prev, ...data.profiles]);
        }
        setHasMore(data.hasMore);
        setCursor(data.nextCursor);
      }
    } catch (error) {
      console.error('Error fetching profiles:', error);
      toast.error(t('common.community.failedToLoadPeople', 'Failed to load people. Please try again.'));
      if (reset) setLoadError(true);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const personHref = (person: Profile) => {
    // Profile page uses the username if available, otherwise the id
    const identifier = person.username || person.id;
    return `/u/${identifier}`;
  };

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      fetchProfiles(false);
    }
  };

  const isInitialLoad = loading && profiles.length === 0;
  const filtersActive = locationFilter !== 'All' || skillFilter !== 'All';
  const clearFilters = () => {
    setLocationFilter('All');
    setSkillFilter('All');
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
            placeholder={t('common.site.community.searchPeople', 'Search people')}
          />
        }
        filters={
          <>
            <SiteSelect compact label={t('common.community.location', 'Location')} value={locationFilter} onValueChange={setLocationFilter}>
              <option value="All">{t('common.site.community.anyLocation', 'Any location')}</option>
              <option value="Rwanda">Rwanda</option>
              <option value="Uganda">Uganda</option>
              <option value="Tanzania">Tanzania</option>
              <option value="Kenya">Kenya</option>
              <option value="Burundi">Burundi</option>
              <option value="South Sudan">South Sudan</option>
              <option value="Ethiopia">Ethiopia</option>
              {/* The phone filter used to offer these four; kept so no choice is lost. */}
              <option value="South Africa">South Africa</option>
              <option value="Nigeria">Nigeria</option>
              <option value="Ghana">Ghana</option>
              <option value="Egypt">Egypt</option>
              <option value="Other">{t('common.site.community.otherLocation', 'Other')}</option>
            </SiteSelect>
            <SiteSelect compact label={t('common.community.skill', 'Skill')} value={skillFilter} onValueChange={setSkillFilter}>
              <option value="All">{t('common.site.community.anySkill', 'Any skill')}</option>
              <option value="React">React</option>
              <option value="Node.js">Node.js</option>
              <option value="Python">Python</option>
              <option value="UI/UX Design">UI/UX Design</option>
              <option value="Machine Learning">Machine Learning</option>
              <option value="Mobile Development">Mobile Development</option>
            </SiteSelect>
            {filtersActive && (
              <ClearFilters onClick={clearFilters} className="col-span-2 justify-self-start">
                {t('common.site.community.clearFilters', 'Clear filters')}
              </ClearFilters>
            )}
          </>
        }
        count={isInitialLoad || loadError ? null : profiles.length}
        hasMore={hasMore}
        one={t('common.site.community.personOne', 'person')}
        many={t('common.site.community.personMany', 'people')}
        view={view}
        onViewChange={setView}
      />

      {isInitialLoad ? (
        view === 'grid' ? <SkeletonGrid count={6} columns={3} lines={2} /> : <RowSkeletons />
      ) : loadError && profiles.length === 0 ? (
        <ErrorState
          title={t('common.site.community.peopleErrorTitle', 'People did not load')}
          description={t('common.site.community.peopleErrorBody', 'The member list is not responding right now. Try again in a moment; teams and events are still available.')}
          onRetry={() => fetchProfiles(true)}
        />
      ) : profiles.length > 0 ? (
        <>
          {view === 'grid' ? (
            <div className={`grid gap-6 ${siteGridColumns[3]}`}>
              {profiles.map((person, index) => (
                <PersonCard key={person.id} {...person} href={personHref(person)} index={index} />
              ))}
            </div>
          ) : (
            <ul className={rowListClass}>
              {profiles.map((person, index) => (
                <PersonListItem key={person.id} {...person} href={personHref(person)} index={index} />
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
          icon={<Users />}
          title={t('common.site.community.noPeopleMatch', 'No people match')}
          description={t('common.site.community.tryOtherFilters', 'Try a different search, or clear the filters to see everyone.')}
          action={
            <PillButton variant="outline" onClick={clearAll}>
              {t('common.site.community.clearFilters', 'Clear filters')}
            </PillButton>
          }
        />
      ) : (
        <EmptyState
          icon={<Users />}
          title={t('common.site.community.noPeopleYet', 'No people yet')}
          description={t('common.site.community.noPeopleYetBody', 'Public profiles appear here as members join.')}
        />
      )}

      {/* Profile Modal */}
      <ProfileModal
        selectedMember={selectedPerson}
        isProfileOpen={isProfileOpen}
        setIsProfileOpen={setIsProfileOpen}
      />
    </div>
  );
};
