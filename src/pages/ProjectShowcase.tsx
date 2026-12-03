import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, FileText, Share2 } from 'lucide-react';
import { doc, getDoc, collection, getDocs, query } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { db } from '@/lib/firebase';
import { cn, copyToClipboard } from '@/lib/utils';
import { toast } from 'sonner';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { format } from 'date-fns';
import { useI18n } from '@/contexts/I18nContext';
import {
  EmptyState,
  Heading,
  Lede,
  MonoLabel,
  Panel,
  PillButton,
  Section,
  Shimmer,
  SiteCard,
  SitePage,
  StatusTag,
  safeExternalUrl,
} from '@/components/site';

// Projects carry no image, so the header band is one of the site gradients, always the same for a given id.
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

// Long-form markdown from the project: 16/28, 65 characters wide, site colours in both themes.
const PROSE =
  'prose mt-6 max-w-[65ch] break-words text-base leading-7 text-site-body ' +
  'prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-site-ink prose-h2:mt-8 prose-h2:text-2xl prose-h3:text-xl ' +
  'prose-p:text-site-body prose-li:text-site-body prose-strong:text-site-ink prose-a:text-site-ink ' +
  'prose-blockquote:border-site-hairline prose-blockquote:text-site-body prose-hr:border-site-hairline ' +
  'prose-code:break-words prose-code:text-site-ink prose-pre:overflow-x-auto prose-pre:rounded-field ' +
  'prose-pre:border prose-pre:border-site-hairline prose-pre:bg-site-sunken prose-pre:text-site-ink ' +
  'prose-th:text-site-ink prose-td:text-site-body prose-thead:border-site-hairline prose-tr:border-site-hairline';

// A YouTube video id is exactly 11 URL-safe characters; anything else from project data is not embedded.
function youtubeId(value: unknown): string | undefined {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{11}$/.test(value) ? value : undefined;
}

/** Stand-in for a missing avatar: the first letter of the name on the sunken surface. */
function Initial({ name, className }: { name?: string; className?: string }) {
  return (
    <span
      className={cn('flex shrink-0 items-center justify-center rounded-full bg-site-sunken font-medium text-site-body', className)}
      aria-hidden="true"
    >
      {Array.from(String(name ?? '').trim())[0]?.toUpperCase() ?? ''}
    </span>
  );
}

const ProjectShowcase = () => {
  const { t } = useI18n();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<any>(null);
  const [challenge, setChallenge] = useState<any>(null);
  const [creator, setCreator] = useState<any>(null);
  const [team, setTeam] = useState<any>(null);
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [teamMembersWithProfiles, setTeamMembersWithProfiles] = useState<Array<{
    id: string;
    userId: string;
    name: string;
    username?: string;
    photo?: string;
  }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProject = async () => {
      if (!id) {
        navigate('/projects');
        return;
      }

      try {
        setLoading(true);
        
        // Fetch project
        const projectRef = doc(db, 'projects', id);
        const projectSnap = await getDoc(projectRef);
        
        if (!projectSnap.exists()) {
          toast.error(t('common.projectShowcase.projectNotFound', 'Project not found'));
          navigate('/projects');
          return;
        }

        const projectData = projectSnap.data();
        
        // Fetch challenge data
        let challengeData = null;
        if (projectData.challengeId) {
          const challengeRef = doc(db, 'challenges', projectData.challengeId);
          const challengeSnap = await getDoc(challengeRef);
          if (challengeSnap.exists()) {
            challengeData = challengeSnap.data();
          }
        }

        // Fetch creator data
        let creatorData = null;
        if (projectData.teamId) {
          // Team project - fetch team data directly (without TeamService for public access)
          // Note: Team must have visibility='public' to be readable by unauthenticated users
          try {
            const teamRef = doc(db, 'teams', projectData.teamId);
            const teamSnap = await getDoc(teamRef);
            if (teamSnap.exists()) {
              const teamData = teamSnap.data();
              setTeam({ id: teamSnap.id, ...teamData } as any);
              creatorData = {
                name: teamData.name || 'Team Project',
                type: 'team',
                description: teamData.description,
              };
              
              // Fetch team members if team is public
              if (teamData.visibility === 'public') {
                try {
                  const membersQuery = query(collection(db, 'teams', projectData.teamId, 'members'));
                  const membersSnap = await getDocs(membersQuery);
                  const members = membersSnap.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                  }));
                  setTeamMembers(members);
                  
                  // Fetch profile data for each member
                  const membersWithProfiles = await Promise.all(
                    members.map(async (member: any) => {
                      const userId = member.userId || member.id;
                      try {
                        const profileRef = doc(db, 'profiles', userId);
                        const profileSnap = await getDoc(profileRef);
                        if (profileSnap.exists()) {
                          const profileData = profileSnap.data();
                          const firstName = profileData.firstName || '';
                          const lastName = profileData.lastName || '';
                          const name = `${firstName} ${lastName}`.trim() || t('common.projectShowcase.anonymous', 'Anonymous');
                          return {
                            id: member.id,
                            userId,
                            name,
                            username: profileData.username,
                            photo: profileData.photo,
                          };
                        }
                      } catch (error) {
                        console.debug(`Could not fetch profile for ${userId}:`, error);
                      }
                      // Fallback if profile doesn't exist
                      return {
                        id: member.id,
                        userId,
                        name: t('common.projectShowcase.anonymous', 'Anonymous'),
                        username: undefined,
                        photo: undefined,
                      };
                    })
                  );
                  setTeamMembersWithProfiles(membersWithProfiles);
                } catch (error) {
                  // Silently fail - members are optional
                  console.debug('Team members not accessible:', error);
                }
              } else {
                console.warn('Team visibility is not public:', teamData.visibility);
              }
            } else {
              // Fallback if team not found but project references it
              console.warn('Team document does not exist:', projectData.teamId);
              creatorData = {
                name: 'Team Project',
                type: 'team',
              };
            }
          } catch (error: any) {
            // Team might be invite-only or not accessible - log for debugging
            console.error('Error fetching team:', {
              teamId: projectData.teamId,
              errorCode: error?.code,
              errorMessage: error?.message,
              errorDetails: error
            });
            creatorData = {
              name: 'Team Project',
              type: 'team',
            };
          }
        } else if (projectData.userId) {
          // Individual project - fetch user profile
          try {
            const profileRef = doc(db, 'profiles', projectData.userId);
            const profileSnap = await getDoc(profileRef);
            if (profileSnap.exists()) {
              const profileData = profileSnap.data();
              creatorData = {
                name: `${profileData.firstName || ''} ${profileData.lastName || ''}`.trim() || t('common.projectShowcase.anonymous', 'Anonymous'),
                type: 'individual',
                photo: profileData.photo,
                title: profileData.title,
              };
            } else {
              creatorData = {
                name: t('common.projectShowcase.anonymous', 'Anonymous'),
                type: 'individual',
              };
            }
          } catch (error) {
            console.error('Error fetching user profile:', error);
            creatorData = {
              name: t('common.projectShowcase.anonymous', 'Anonymous'),
              type: 'individual',
            };
          }
        }

        setProject({
          id: projectSnap.id,
          ...projectData,
          createdAt: projectData.createdAt?.toDate ? projectData.createdAt.toDate() : (projectData.createdAt ? new Date(projectData.createdAt) : null),
          updatedAt: projectData.updatedAt?.toDate ? projectData.updatedAt.toDate() : (projectData.updatedAt ? new Date(projectData.updatedAt) : null),
          submittedAt: projectData.submittedAt?.toDate ? projectData.submittedAt.toDate() : (projectData.submittedAt ? new Date(projectData.submittedAt) : null),
        });
        setChallenge(challengeData);
        setCreator(creatorData);
      } catch (error: any) {
        console.error('Error fetching project:', error);
        if (error?.code === 'permission-denied') {
          toast.error(t('common.projectShowcase.notPublic', 'Project is not available for public viewing'));
        } else {
          toast.error(t('common.projectShowcase.errorLoading', 'Error loading project'));
        }
        navigate('/projects');
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id, navigate, t]);

  if (loading) {
    return (
      <SitePage>
        <Section className="pb-16 pt-6 md:pb-24 md:pt-10">
          <div role="status" aria-label={t('common.site.states.loading', 'Loading')}>
            <div className="overflow-hidden rounded-panel border border-site-hairline bg-site-card">
              <Shimmer className="h-28 w-full rounded-none md:h-40" />
              <div className="p-6 md:p-10">
                <Shimmer className="h-4 w-32" />
                <div className="mt-8 flex gap-2">
                  <Shimmer className="h-6 w-24 rounded-full" />
                  <Shimmer className="h-6 w-20 rounded-full" />
                </div>
                <Shimmer className="mt-5 h-10 w-4/5 max-w-xl md:h-12" />
                <Shimmer className="mt-5 h-4 w-full max-w-2xl" />
                <Shimmer className="mt-2.5 h-4 w-2/3 max-w-lg" />
                <div className="mt-8 flex flex-wrap gap-x-12 gap-y-4 border-t border-site-hairline pt-6">
                  <Shimmer className="h-10 w-32" />
                  <Shimmer className="h-10 w-40" />
                  <Shimmer className="h-10 w-28" />
                </div>
              </div>
            </div>
            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
              <div className="min-w-0 space-y-6">
                <div className="rounded-card border border-site-hairline bg-site-card p-6 md:p-8">
                  <Shimmer className="h-6 w-40" />
                  <div className="mt-6 space-y-3">
                    <Shimmer className="h-4 w-full" />
                    <Shimmer className="h-4 w-full" />
                    <Shimmer className="h-4 w-11/12" />
                    <Shimmer className="h-4 w-3/4" />
                    <Shimmer className="h-4 w-full" />
                    <Shimmer className="h-4 w-1/2" />
                  </div>
                </div>
              </div>
              <div className="rounded-card border border-site-hairline bg-site-card p-6">
                <Shimmer className="h-10 w-full rounded-full" />
                <div className="mt-6 space-y-5 border-t border-site-hairline pt-6">
                  <Shimmer className="h-9 w-28" />
                  <Shimmer className="h-9 w-36" />
                  <Shimmer className="h-9 w-32" />
                </div>
              </div>
            </div>
          </div>
        </Section>
      </SitePage>
    );
  }

  // Missing and private projects are redirected to /projects by the effect above; this shows until that lands.
  if (!project) {
    return (
      <SitePage>
        <Section className="pb-16 pt-12 md:pb-24 md:pt-20">
          <EmptyState
            icon={<FileText />}
            title={t('common.projectShowcase.projectNotFound', 'Project not found')}
            description={t('common.site.project.missingBody', 'This project does not exist or is not public.')}
            action={
              <PillButton asChild variant="outline">
                <Link to="/projects">{t('common.site.project.back', 'All projects')}</Link>
              </PillButton>
            }
          />
        </Section>
      </SitePage>
    );
  }

  const cover = coverFor(String(project.id));
  const categories: string[] = Array.isArray(project.categories) ? project.categories : [];
  const title = String(project.title ?? '').trim() || t('common.site.projects.untitled', 'Untitled project');
  // Built from project data, so the id is format-checked before it is used in a link or an embed.
  const videoId = youtubeId(project.youtubeVideoId);
  const videoUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : undefined;
  const hasMembers = creator?.type === 'team' && teamMembersWithProfiles.length > 0;
  const creatorLabel = creator?.type === 'team' ? t('common.projectShowcase.team', 'Team') : t('common.projectShowcase.creator', 'Creator');

  const shareButton = (className: string) => (
    <PillButton
      variant="primary"
      className={className}
      onClick={() => {
        const url = `${window.location.origin}/p/${id}`;
        copyToClipboard(url);
        toast.success(t('common.projectShowcase.linkCopied', 'Project link copied to clipboard!'));
      }}
    >
      <Share2 aria-hidden="true" />
      {t('common.site.project.copyLink', 'Copy link')}
    </PillButton>
  );

  return (
    <SitePage>
      <Section className="pb-16 pt-6 md:pb-24 md:pt-10">
        <Panel gradient="plain">
          <div className={cn('site-grain flex h-28 items-end overflow-hidden px-6 md:h-40 md:px-10', cover.className)} aria-hidden="true">
            <span className={cn('select-none text-[120px] font-semibold leading-[0.72] tracking-[-0.06em] opacity-25 md:text-[180px]', cover.ink)}>
              {Array.from(title)[0]?.toUpperCase()}
            </span>
          </div>

          <div className="p-6 md:p-10">
            <Link
              to="/projects"
              className="-ml-3 inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-site-body transition-colors duration-150 hover:bg-site-ink/[0.06] hover:text-site-ink"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {t('common.site.project.back', 'All projects')}
            </Link>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              {project.status === 'submitted' ? (
                <StatusTag tone="success">{t('common.projectShowcase.submitted', 'Submitted')}</StatusTag>
              ) : (
                <StatusTag>{t('common.projectShowcase.draft', 'Draft')}</StatusTag>
              )}
              {categories.length > 0 && <StatusTag className="block max-w-full truncate">{categories[0]}</StatusTag>}
            </div>

            <Heading level={1} className="mt-5 max-w-[22ch] break-words !text-[clamp(2rem,1.4rem+2.6vw,3.25rem)]">
              {title}
            </Heading>

            {project.description && (
              <Lede className="mt-5 max-w-[65ch] break-words text-pretty">{project.description}</Lede>
            )}

            {(creator || challenge || project.submittedAt) && (
              <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-5 border-t border-site-hairline pt-6">
                {creator && (
                  <div className="min-w-0 max-w-full">
                    <MonoLabel as="dt" className="block text-[11px]">{creatorLabel}</MonoLabel>
                    <dd className="mt-1.5 flex min-w-0 items-center gap-2 text-[15px] font-medium text-site-ink">
                      {creator.type === 'individual' && creator.photo && (
                        <img src={creator.photo} alt="" className="size-6 shrink-0 rounded-full bg-site-sunken object-cover" />
                      )}
                      <span className="truncate">{creator.name}</span>
                    </dd>
                  </div>
                )}
                {challenge && (
                  <div className="min-w-0 max-w-full">
                    <MonoLabel as="dt" className="block text-[11px]">{t('common.projectShowcase.challenge', 'Challenge')}</MonoLabel>
                    <dd className="mt-1.5 truncate text-[15px] font-medium text-site-ink">{challenge.title}</dd>
                  </div>
                )}
                {project.submittedAt && (
                  <div className="min-w-0 max-w-full">
                    <MonoLabel as="dt" className="block text-[11px]">{t('common.projectShowcase.submittedLabel', 'Submitted')}</MonoLabel>
                    <dd className="mt-1.5 text-[15px] font-medium tabular-nums text-site-ink">{format(project.submittedAt, 'MMMM d, yyyy')}</dd>
                  </div>
                )}
              </dl>
            )}

            {/* Below lg the side card drops under the content, so the actions sit here instead. */}
            <div className="mt-8 flex flex-wrap gap-3 lg:hidden">
              {shareButton('w-full sm:w-auto')}
              {videoUrl && (
                <PillButton asChild variant="outline" className="w-full sm:w-auto">
                  <a href={videoUrl} target="_blank" rel="noopener noreferrer">
                    <Play aria-hidden="true" />
                    {t('common.site.project.watchVideo', 'Watch video')}
                  </a>
                </PillButton>
              )}
            </div>
          </div>
        </Panel>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* Main column */}
          <div className="min-w-0 space-y-6">
            {videoId && (
              <SiteCard as="section" aria-labelledby="project-demo">
                <h2 id="project-demo" className="site-h4">{t('common.site.project.demo', 'Demo')}</h2>
                <div className="mt-6 aspect-video w-full overflow-hidden rounded-field bg-site-sunken">
                  <iframe
                    src={`https://www.youtube.com/embed/${videoId}`}
                    title={`${t('common.site.project.demo', 'Demo')}: ${title}`}
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="size-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </SiteCard>
            )}

            <SiteCard as="section" aria-labelledby="project-about">
              <h2 id="project-about" className="site-h4">{t('common.site.project.about', 'About this project')}</h2>
              {project.readme ? (
                <div className={PROSE}>
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      h1: ({ node: _node, ...props }) => <h2 {...props} />,
                      // Links come from project data: only http(s) becomes a link, and it opens in a new tab.
                      a: ({ node: _node, href, children, ...props }) => {
                        const url = /^https?:\/\//i.test(String(href ?? '').trim()) ? safeExternalUrl(href) : undefined;
                        return url ? (
                          <a {...props} href={url} target="_blank" rel="noopener noreferrer">
                            {children}
                          </a>
                        ) : (
                          <span>{children}</span>
                        );
                      },
                      img: ({ node: _node, alt, ...props }) => (
                        <img {...props} alt={alt || title} loading="lazy" className="h-auto max-w-full rounded-field bg-site-sunken" />
                      ),
                      table: ({ node: _node, ...props }) => (
                        <div className="overflow-x-auto">
                          <table {...props} />
                        </div>
                      ),
                    }}
                  >
                    {project.readme}
                  </ReactMarkdown>
                </div>
              ) : (
                <p className="mt-4 max-w-[65ch] text-base leading-7 text-site-body">
                  {t('common.projectShowcase.noDetails', 'No additional project details available.')}
                </p>
              )}
            </SiteCard>

            {/* A team that exposes no members would repeat only the name already in the header. */}
            {creator && (creator.type !== 'team' || hasMembers) && (
              <SiteCard as="section" aria-labelledby="project-creator">
                <h2 id="project-creator" className="site-h4">{creatorLabel}</h2>
                <div className="mt-6 flex min-w-0 items-center gap-3">
                  {creator.type === 'individual' && creator.photo ? (
                    <img src={creator.photo} alt="" className="size-11 shrink-0 rounded-full bg-site-sunken object-cover" />
                  ) : (
                    <Initial name={creator.name} className="size-11 text-base" />
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-medium text-site-ink">{creator.name}</p>
                    {creator.title && <p className="truncate text-sm text-site-body">{creator.title}</p>}
                  </div>
                </div>

                {hasMembers && (
                  <div className="mt-6 border-t border-site-hairline pt-5">
                    <MonoLabel as="h3" className="text-[11px]">{t('common.projectShowcase.teamMembers', 'Team Members')}</MonoLabel>
                    <ul className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                      {teamMembersWithProfiles.slice(0, 5).map((member) => (
                        <li key={member.id} className="min-w-0">
                          <Link
                            to={member.username ? `/u/${member.username}` : `/u/${member.userId}`}
                            className="-mx-2 flex min-h-11 min-w-0 items-center gap-3 rounded-field px-2 text-[15px] font-medium text-site-ink transition-colors duration-150 hover:bg-site-ink/[0.06]"
                          >
                            {member.photo ? (
                              <img src={member.photo} alt="" loading="lazy" className="size-7 shrink-0 rounded-full bg-site-sunken object-cover" />
                            ) : (
                              <Initial name={member.name} className="size-7 text-xs" />
                            )}
                            <span className="truncate">{member.name}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    {teamMembersWithProfiles.length > 5 && (
                      <p className="mt-3 text-sm tabular-nums text-site-body">
                        +{teamMembersWithProfiles.length - 5} {t('common.projectShowcase.more', 'more')}
                      </p>
                    )}
                  </div>
                )}
              </SiteCard>
            )}
          </div>

          {/* Side card */}
          <SiteCard as="aside" padded={false} className="p-6 lg:sticky lg:top-24" aria-label={t('common.projectShowcase.projectDetails', 'Project Details')}>
            <div className="hidden space-y-3 lg:block">
              {shareButton('w-full')}
              {videoUrl && (
                <PillButton asChild variant="outline" className="w-full">
                  <a href={videoUrl} target="_blank" rel="noopener noreferrer">
                    <Play aria-hidden="true" />
                    {t('common.site.project.watchVideo', 'Watch video')}
                  </a>
                </PillButton>
              )}
            </div>

            <dl className="space-y-5 lg:mt-6 lg:border-t lg:border-site-hairline lg:pt-6">
              <div>
                <MonoLabel as="dt" className="block text-[11px]">{t('common.projectShowcase.status', 'Status')}</MonoLabel>
                <dd className="mt-1.5 text-[15px] font-medium text-site-ink">
                  {project.status === 'submitted' ? t('common.projectShowcase.submitted', 'Submitted') : t('common.projectShowcase.draft', 'Draft')}
                </dd>
              </div>

              {project.submittedAt && (
                <div>
                  <MonoLabel as="dt" className="block text-[11px]">{t('common.projectShowcase.submittedLabel', 'Submitted')}</MonoLabel>
                  <dd className="mt-1.5 text-[15px] font-medium tabular-nums text-site-ink">{format(project.submittedAt, 'MMMM d, yyyy')}</dd>
                </div>
              )}

              {project.createdAt && (
                <div>
                  <MonoLabel as="dt" className="block text-[11px]">{t('common.projectShowcase.created', 'Created')}</MonoLabel>
                  <dd className="mt-1.5 text-[15px] font-medium tabular-nums text-site-ink">{format(project.createdAt, 'MMMM d, yyyy')}</dd>
                </div>
              )}

              {challenge && (
                <div className="min-w-0">
                  <MonoLabel as="dt" className="block text-[11px]">{t('common.projectShowcase.challenge', 'Challenge')}</MonoLabel>
                  <dd className="mt-1.5 min-w-0">
                    <p className="line-clamp-2 break-words text-[15px] font-medium text-site-ink">{challenge.title}</p>
                    {challenge.companyInfo?.name && (
                      <p className="mt-0.5 truncate text-sm text-site-body">
                        {t('common.projectShowcase.by', 'by')} {challenge.companyInfo.name}
                      </p>
                    )}
                  </dd>
                </div>
              )}

              {categories.length > 0 && (
                <div className="min-w-0">
                  <MonoLabel as="dt" className="block text-[11px]">{t('common.projectShowcase.categories', 'Categories')}</MonoLabel>
                  <dd className="mt-2 flex min-w-0 flex-wrap gap-1.5">
                    {categories.map((category) => (
                      <StatusTag key={category} className="block max-w-full truncate">
                        {category}
                      </StatusTag>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </SiteCard>
        </div>
      </Section>
    </SitePage>
  );
};

export default ProjectShowcase;
