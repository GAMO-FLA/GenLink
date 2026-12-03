import { useEffect, useState } from 'react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '@/lib/firebase';
import { CardFacts, CardMedia, LiveBlock, LiveCard, LiveCardTitle } from '@/components/HackathonCard';
import { MonoLabel, StatusTag } from '@/components/site';
import { Project } from '@/types/project';
import { format } from 'date-fns';
import { useI18n } from '@/contexts/I18nContext';

export default function FeaturedProjects() {
  const { t } = useI18n();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedProjects = async () => {
      try {
        const getProjectsFunction = httpsCallable(functions, 'projects');
        
        // Fetch public submitted projects
        const result = await getProjectsFunction({
          limit: 50, // Fetch more to get better random selection
          cursor: null,
          searchQuery: '',
          categoryFilter: undefined,
        });

        const data = result.data as {
          success: boolean;
          projects: Project[];
          hasMore: boolean;
          nextCursor: string | null;
        };

        if (data.success && data.projects.length > 0) {
          // Randomly select 3 projects
          const shuffled = [...data.projects].sort(() => 0.5 - Math.random());
          const selectedProjects = shuffled.slice(0, 3);
          setProjects(selectedProjects);
        }
        setLoading(false);
      } catch (error) {
        console.error('Error fetching featured projects:', error);
        setLoading(false);
      }
    };

    fetchFeaturedProjects();
  }, []);

  // Don't render section if there are no projects and loading is complete
  if (!loading && projects.length === 0) {
    return null;
  }

  // Helper to safely format date
  const formatDate = (date: Date | undefined | string | any) => {
    if (!date) return null;
    try {
      const dateObj = date instanceof Date ? date : new Date(date);
      if (isNaN(dateObj.getTime())) return null;
      return format(dateObj, 'MMM d, yyyy');
    } catch {
      return null;
    }
  };

  return (
    <LiveBlock
      title={t('common.site.live.projectsTitle', 'Submitted projects')}
      viewAllTo="/projects"
      viewAllLabel={t('common.site.live.viewAllProjects', 'View all projects')}
      loading={loading}
      media
    >
      {projects.map((project) => {
        const formattedDate = formatDate(project.submittedAt);
        const youtubeId = project.youtubeVideoId;
        const thumbnailUrl = youtubeId ? `https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg` : null;
        const category = project.categories && project.categories.length > 0 ? project.categories[0] : null;

        return (
          <LiveCard key={project.id} to={`/p/${project.id}`}>
            <CardMedia src={thumbnailUrl} seed={project.title || project.id} />
            <div className="flex min-w-0 flex-1 flex-col px-1 pb-1 pt-5 sm:px-2">
              {(project.challengeTitle || category) && (
                <div className="mb-4 flex min-w-0 items-center justify-between gap-3">
                  <MonoLabel className="min-w-0 truncate">{project.challengeTitle}</MonoLabel>
                  {category && <StatusTag className="!block max-w-[45%] shrink-0 truncate">{category}</StatusTag>}
                </div>
              )}
              <LiveCardTitle>{project.title}</LiveCardTitle>
              {project.description && (
                <p className="mt-3 line-clamp-2 text-sm leading-6 text-site-body [overflow-wrap:anywhere]">
                  {project.description}
                </p>
              )}
              <div className="min-h-6 flex-1" />
              <CardFacts
                facts={[
                  {
                    label: t('common.marketing.submittedOn', 'Submitted'),
                    value: formattedDate ?? t('common.site.live.recently', 'Recently'),
                  },
                ]}
              />
            </div>
          </LiveCard>
        );
      })}
    </LiveBlock>
  );
}
