import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useI18n } from '@/contexts/I18nContext';
import {
  SitePage, Section, Panel, SiteCard, Heading, MonoLabel, StatusTag, PillButton, EmptyState, Shimmer, safeExternalUrl,
} from '@/components/site';
import {
  MapPin,
  Globe,
  Linkedin,
  Github,
  Twitter,
  Award,
  ArrowLeft,
  ArrowUpRight,
  UserRound,
} from 'lucide-react';

interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  title: string;
  photo: string;
  location: string;
  about: string;
  skills: string[];
  badges: string[];
  xp: number;
  contributions: number;
  social?: {
    linkedin?: string;
    github?: string;
    twitter?: string;
    website?: string;
  };
  experience?: Array<{
    role: string;
    company: string;
    startDate: string;
    endDate?: string;
    current: boolean;
    description: string;
  }>;
  education?: Array<{
    degree: string;
    institution: string;
    field: string;
    startDate: string;
    endDate?: string;
    current: boolean;
  }>;
}

const UserProfile = () => {
  const { t } = useI18n();
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        let profileDoc;
        let profileId = id;
        
        // First, try to find by username
        const usernameQuery = query(
          collection(db, 'profiles'),
          where('username', '==', id)
        );
        const usernameSnapshot = await getDocs(usernameQuery);
        
        if (!usernameSnapshot.empty) {
          // Found by username
          profileDoc = usernameSnapshot.docs[0];
          profileId = profileDoc.id;
        } else {
          // Try to find by document ID
          profileDoc = await getDoc(doc(db, 'profiles', id));
          if (!profileDoc.exists()) {
            setError(true);
            setLoading(false);
            return;
          }
        }
        
        if (profileDoc && profileDoc.exists()) {
          const data = profileDoc.data();
          setProfile({
            id: profileId,
            firstName: data.firstName || '',
            lastName: data.lastName || '',
            title: data.title || '',
            photo: data.photo || '/placeholder user.svg',
            location: data.location || '',
            about: data.about || '',
            skills: data.skills || [],
            badges: data.badges || [],
            xp: data.xp ?? data.contributions ?? 0,
            contributions: data.contributions || 0,
            social: data.social || {},
            experience: data.experience || [],
            education: data.education || [],
          });
        } else {
          setError(true);
        }
      } catch (err) {
        console.error('Error fetching profile:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [id]);

  const backLabel = t('common.site.profile.back', 'All people');

  if (loading) {
    return (
      <SitePage>
        <div role="status" aria-label={t('common.site.states.loading', 'Loading')}>
          <Section flush className="pt-4 md:pt-6">
            <Panel>
              <Shimmer className="h-24 w-full rounded-none md:h-32" />
              <div className="px-6 pb-8 md:px-10 md:pb-10">
                <div className="-mt-10 size-20 rounded-full border-4 border-site-card bg-site-sunken md:-mt-12 md:size-24" />
                <Shimmer className="mt-6 h-10 w-2/3 max-w-md" />
                <Shimmer className="mt-4 h-5 w-1/2 max-w-xs" />
                <div className="mt-8 flex gap-10 border-t border-site-hairline pt-6">
                  <Shimmer className="h-11 w-16" />
                  <Shimmer className="h-11 w-16" />
                  <Shimmer className="h-11 w-24" />
                </div>
              </div>
            </Panel>
          </Section>
          <Section flush className="mt-6 pb-16 md:mt-8 md:pb-24">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
              <div className="space-y-6">
                {[4, 2, 5].map((lines, i) => (
                  <div key={i} className="rounded-card border border-site-hairline bg-site-card p-6 md:p-8">
                    <Shimmer className="h-6 w-32" />
                    <div className="mt-5 space-y-3">
                      {Array.from({ length: lines }).map((_, j) => (
                        <Shimmer key={j} className={j === lines - 1 ? 'h-4 w-1/2' : 'h-4 w-full'} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="rounded-card border border-site-hairline bg-site-card p-6 lg:self-start">
                <Shimmer className="h-3 w-20" />
                <Shimmer className="mt-5 h-10 w-full" />
                <Shimmer className="mt-3 h-10 w-full" />
                <Shimmer className="mt-3 h-10 w-full" />
              </div>
            </div>
          </Section>
        </div>
      </SitePage>
    );
  }

  if (error || !profile) {
    return (
      <SitePage>
        <Section width="narrow" className="pb-16 md:pb-24">
          <h1 className="sr-only">{t('common.site.profile.notFoundTitle', 'Profile not found')}</h1>
          <EmptyState
            icon={<UserRound />}
            title={t('common.site.profile.notFoundTitle', 'Profile not found')}
            description={t('common.site.profile.notFoundBody', 'This profile does not exist or has been removed.')}
            action={
              <PillButton asChild variant="outline">
                <Link to="/community/people">
                  <ArrowLeft aria-hidden="true" />
                  {backLabel}
                </Link>
              </PillButton>
            }
          />
        </Section>
      </SitePage>
    );
  }

  const fullName = `${profile.firstName} ${profile.lastName}`.trim() || t('common.userProfile.anonymousUser', 'Anonymous User');
  const initials = `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase() || fullName.charAt(0).toUpperCase();
  const hasPhoto = !!profile.photo && profile.photo !== '/placeholder user.svg' && !photoFailed;

  const formatMonth = (value?: string) => {
    const date = new Date(value || '');
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
  };
  const formatRange = (startDate: string, endDate: string | undefined, current: boolean) =>
    [formatMonth(startDate), current ? t('common.userProfile.present', 'Present') : formatMonth(endDate)].filter(Boolean).join(' – ');

  const links = [
    { href: safeExternalUrl(profile.social?.website), label: t('common.userProfile.website', 'Website'), Icon: Globe },
    { href: safeExternalUrl(profile.social?.linkedin), label: t('common.userProfile.linkedin', 'LinkedIn'), Icon: Linkedin },
    { href: safeExternalUrl(profile.social?.github), label: t('common.userProfile.github', 'GitHub'), Icon: Github },
    { href: safeExternalUrl(profile.social?.twitter), label: t('common.userProfile.twitter', 'Twitter'), Icon: Twitter },
  ].filter((link) => !!link.href);

  const experience = profile.experience || [];
  const education = profile.education || [];
  const hasDetails =
    !!profile.about || profile.skills.length > 0 || experience.length > 0 || education.length > 0 || profile.badges.length > 0;

  return (
    <SitePage>
      <Section flush className="pt-4 md:pt-6">
        <Panel>
          {/* Colour band: ocean marks people pages. */}
          <div className="site-gradient-ocean site-grain h-24 p-4 md:h-32 md:p-6">
            <PillButton asChild variant="white">
              <Link to="/community/people">
                <ArrowLeft aria-hidden="true" />
                {backLabel}
              </Link>
            </PillButton>
          </div>

          <div className="px-6 pb-8 md:px-10 md:pb-10">
            <div className="relative z-10 -mt-10 flex size-20 items-center justify-center overflow-hidden rounded-full border-4 border-site-card bg-site-sunken md:-mt-12 md:size-24">
              {hasPhoto ? (
                <img
                  src={profile.photo}
                  alt={fullName}
                  className="size-full object-cover"
                  onError={() => setPhotoFailed(true)}
                />
              ) : (
                <span className="text-2xl font-semibold text-site-ink md:text-3xl" aria-hidden="true">
                  {initials}
                </span>
              )}
            </div>

            <Heading level={1} className="mt-5 max-w-4xl !text-[clamp(2rem,1.4rem+2.6vw,3.25rem)] [overflow-wrap:anywhere]">
              {fullName}
            </Heading>
            <p className="mt-3 max-w-[65ch] text-lg leading-7 text-site-body text-pretty [overflow-wrap:anywhere]">
              {profile.title || t('common.site.profile.member', 'Community member')}
            </p>

            <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-site-hairline pt-6 sm:flex sm:flex-wrap sm:gap-x-12">
              <div>
                <MonoLabel as="dt">{t('common.userProfile.xp', 'XP')}</MonoLabel>
                <dd className="mt-1.5 text-lg font-semibold leading-6 tabular-nums text-site-ink">{profile.xp}</dd>
              </div>
              <div>
                <MonoLabel as="dt">{t('common.userProfile.badges', 'Badges')}</MonoLabel>
                <dd className="mt-1.5 text-lg font-semibold leading-6 tabular-nums text-site-ink">{profile.badges.length}</dd>
              </div>
              {profile.location && (
                <div className="col-span-2 min-w-0">
                  <MonoLabel as="dt">{t('common.site.profile.location', 'Location')}</MonoLabel>
                  <dd className="mt-1.5 flex items-center gap-2 text-lg font-semibold leading-6 text-site-ink">
                    <MapPin className="size-4 shrink-0 text-site-body" aria-hidden="true" />
                    <span className="min-w-0 [overflow-wrap:anywhere]">{profile.location}</span>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </Panel>
      </Section>

      <Section flush className="mt-6 pb-16 md:mt-8 md:pb-24">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
          <div className="min-w-0 space-y-6">
            {profile.about && (
              <SiteCard as="section">
                <h2 className="site-h4">{t('common.userProfile.about', 'About')}</h2>
                <p className="mt-4 max-w-[65ch] whitespace-pre-wrap text-base leading-7 text-site-body text-pretty [overflow-wrap:anywhere]">
                  {profile.about}
                </p>
              </SiteCard>
            )}

            {profile.skills.length > 0 && (
              <SiteCard as="section">
                <h2 className="site-h4">{t('common.userProfile.skills', 'Skills')}</h2>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {profile.skills.map((skill, index) => (
                    <li key={index} className="max-w-full">
                      <StatusTag className="max-w-full !whitespace-normal [overflow-wrap:anywhere]">{skill}</StatusTag>
                    </li>
                  ))}
                </ul>
              </SiteCard>
            )}

            {experience.length > 0 && (
              <SiteCard as="section">
                <h2 className="site-h4">{t('common.userProfile.experience', 'Experience')}</h2>
                <ol className="mt-5 divide-y divide-site-hairline border-t border-site-hairline">
                  {experience.map((exp, index) => (
                    <li key={index} className="grid gap-x-8 gap-y-1.5 py-5 last:pb-0 sm:grid-cols-[11rem_minmax(0,1fr)]">
                      <MonoLabel as="p" className="tabular-nums sm:pt-1">
                        {formatRange(exp.startDate, exp.endDate, exp.current)}
                      </MonoLabel>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-site-ink [overflow-wrap:anywhere]">{exp.role}</h3>
                        <p className="text-site-body [overflow-wrap:anywhere]">{exp.company}</p>
                        {exp.description && (
                          <p className="mt-2 max-w-[65ch] whitespace-pre-wrap leading-7 text-site-body text-pretty [overflow-wrap:anywhere]">
                            {exp.description}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </SiteCard>
            )}

            {education.length > 0 && (
              <SiteCard as="section">
                <h2 className="site-h4">{t('common.userProfile.education', 'Education')}</h2>
                <ol className="mt-5 divide-y divide-site-hairline border-t border-site-hairline">
                  {education.map((edu, index) => (
                    <li key={index} className="grid gap-x-8 gap-y-1.5 py-5 last:pb-0 sm:grid-cols-[11rem_minmax(0,1fr)]">
                      <MonoLabel as="p" className="tabular-nums sm:pt-1">
                        {formatRange(edu.startDate, edu.endDate, edu.current)}
                      </MonoLabel>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-site-ink [overflow-wrap:anywhere]">{edu.degree}</h3>
                        <p className="text-site-body [overflow-wrap:anywhere]">{edu.institution}</p>
                        {edu.field && <p className="text-sm text-site-body [overflow-wrap:anywhere]">{edu.field}</p>}
                      </div>
                    </li>
                  ))}
                </ol>
              </SiteCard>
            )}

            {profile.badges.length > 0 && (
              <SiteCard as="section">
                <h2 className="site-h4">{t('common.userProfile.badges', 'Badges')}</h2>
                <ul className="mt-5 divide-y divide-site-hairline border-t border-site-hairline">
                  {profile.badges.map((badge, index) => (
                    <li key={index} className="flex items-center gap-3 py-3.5 last:pb-0">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-site-sunken text-site-ink">
                        <Award className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 font-medium text-site-ink [overflow-wrap:anywhere]">{badge}</span>
                    </li>
                  ))}
                </ul>
              </SiteCard>
            )}

            {!hasDetails && (
              <EmptyState
                icon={<UserRound />}
                title={t('common.site.profile.emptyTitle', 'Nothing here yet')}
                description={t('common.site.profile.emptyBody', 'This member has not added details to their profile.')}
              />
            )}
          </div>

          <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <SiteCard className="!p-6">
              <MonoLabel as="h2">{t('common.site.profile.links', 'Links')}</MonoLabel>
              {links.length > 0 ? (
                <ul className="mt-3 divide-y divide-site-hairline">
                  {links.map(({ href, label, Icon }) => (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex min-h-12 items-center gap-3 py-2 font-medium text-site-ink"
                      >
                        <Icon className="size-4 shrink-0 text-site-body" aria-hidden="true" />
                        <span className="underline-offset-4 group-hover:underline">{label}</span>
                        <ArrowUpRight className="ml-auto size-4 shrink-0 text-site-body" aria-hidden="true" />
                        <span className="sr-only">{t('common.site.profile.newTab', '(opens in a new tab)')}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-site-body text-pretty">
                  {t('common.site.profile.noLinks', 'This member has not shared any links.')}
                </p>
              )}
            </SiteCard>
          </aside>
        </div>
      </Section>
    </SitePage>
  );
};

export default UserProfile;
