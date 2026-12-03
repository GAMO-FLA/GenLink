import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Heading, Lede, PillTabs, SceneCluster, Section, SitePage } from '@/components/site';
import { PeopleTab } from '@/components/community/PeopleTab';
import { TeamsTab } from '@/components/community/TeamsTab';
import { EventsTab } from '@/components/community/EventsTab';
import { useI18n } from '@/contexts/I18nContext';

const Community = () => {
  const { t } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();
  
  // Get initial tab from URL path
  const getTabFromPath = (pathname: string): 'people' | 'teams' | 'events' => {
    if (pathname.includes('/community/teams')) return 'teams';
    if (pathname.includes('/community/events')) return 'events';
    return 'people';
  };
  
  const [activeTab, setActiveTab] = useState<'people' | 'teams' | 'events'>(() => 
    getTabFromPath(location.pathname)
  );
  
  // Update tab when URL changes
  useEffect(() => {
    const newTab = getTabFromPath(location.pathname);
    setActiveTab(newTab);
  }, [location.pathname]);
  
  // Handle tab change and update URL
  const handleTabChange = (value: string) => {
    setActiveTab(value as 'people' | 'teams' | 'events');
    
    // Update URL without page reload
    const newPath = value === 'people' ? '/community' : `/community/${value}`;
    if (location.pathname !== newPath) {
      navigate(newPath, { replace: true });
    }
  };

  const tabs = [
    { value: 'people', label: t('common.community.people', 'People'), controls: 'community-panel' },
    { value: 'teams', label: t('common.teams.title', 'Teams'), controls: 'community-panel' },
    { value: 'events', label: t('common.events.title', 'Events'), controls: 'community-panel' },
  ];

  return (
    <SitePage>
      <Section className="pb-16 pt-12 md:pb-24 md:pt-20">
        <header className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)] lg:gap-16">
          <div className="max-w-3xl">
            <Heading level={1}>{t('common.site.community.title', 'Community')}</Heading>
            <Lede className="mt-5">
              {t('common.site.community.lede', 'Find people to build with, teams with an open seat and events worth showing up for.')}
            </Lede>
          </div>
          <SceneCluster scenes={['education', 'mobileMoney', 'farming']} className="order-first mx-auto max-w-[280px] lg:order-none lg:max-w-none" />
        </header>

        <PillTabs
          label={t('common.site.community.tabsLabel', 'Community sections')}
          tabs={tabs}
          value={activeTab}
          onChange={handleTabChange}
          className="mt-10"
        />

        <div id="community-panel" role="tabpanel" aria-label={tabs.find((tab) => tab.value === activeTab)?.label} className="mt-6">
          {activeTab === 'people' && <PeopleTab />}
          {activeTab === 'teams' && <TeamsTab />}
          {activeTab === 'events' && <EventsTab />}
        </div>
      </Section>
    </SitePage>
  );
};

export default Community;
