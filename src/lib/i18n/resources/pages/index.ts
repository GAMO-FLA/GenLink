import type { SupportedLanguage } from '@/lib/i18n/config';
import { challengesPageTranslations } from './challenges';
import { projectsPageTranslations } from './projects';
import { communityPageTranslations } from './community';
import { teamsPageTranslations } from './teams';
import { eventsPageTranslations } from './events';
import { dashboardPageTranslations } from './dashboard';
import { settingsPageTranslations } from './settings';
import { adminPageTranslations } from './admin';
import { partnerPageTranslations } from './partner';
import { homePageTranslations } from './home';
import { sitePageTranslations } from './site';

export const pagesTranslations: Record<SupportedLanguage, Record<string, unknown>> = {
  en: {
      ...challengesPageTranslations.en,
      ...projectsPageTranslations.en,
      ...communityPageTranslations.en,
      ...teamsPageTranslations.en,
      ...eventsPageTranslations.en,
      ...dashboardPageTranslations.en,
      ...settingsPageTranslations.en,
      ...adminPageTranslations.en,
      ...partnerPageTranslations.en,
      ...homePageTranslations.en,
      ...sitePageTranslations.en,
  },
  fr: {
      ...challengesPageTranslations.fr,
      ...projectsPageTranslations.fr,
      ...communityPageTranslations.fr,
      ...teamsPageTranslations.fr,
      ...eventsPageTranslations.fr,
      ...dashboardPageTranslations.fr,
      ...settingsPageTranslations.fr,
      ...adminPageTranslations.fr,
      ...partnerPageTranslations.fr,
      ...homePageTranslations.fr,
      ...sitePageTranslations.fr,
  },
  rw: {
      ...challengesPageTranslations.rw,
      ...projectsPageTranslations.rw,
      ...communityPageTranslations.rw,
      ...teamsPageTranslations.rw,
      ...eventsPageTranslations.rw,
      ...dashboardPageTranslations.rw,
      ...settingsPageTranslations.rw,
      ...adminPageTranslations.rw,
      ...partnerPageTranslations.rw,
      ...homePageTranslations.rw,
      ...sitePageTranslations.rw,
  },
  sw: {
      ...challengesPageTranslations.sw,
      ...projectsPageTranslations.sw,
      ...communityPageTranslations.sw,
      ...teamsPageTranslations.sw,
      ...eventsPageTranslations.sw,
      ...dashboardPageTranslations.sw,
      ...settingsPageTranslations.sw,
      ...adminPageTranslations.sw,
      ...partnerPageTranslations.sw,
      ...homePageTranslations.sw,
      ...sitePageTranslations.sw,
  },
};
