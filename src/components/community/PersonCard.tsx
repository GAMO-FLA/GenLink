import { Link } from 'react-router-dom';
import { Github, Twitter, Linkedin } from 'lucide-react';
import { Avatar, MonoLabel, SiteCard, StatusTag, safeExternalUrl } from '@/components/site';
import { cardClass, coverLink, startAtTop } from './BrowseControls';

interface PersonCardProps {
  id: string;
  name: string;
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
  /** Profile page; the whole card links to it. */
  href?: string;
  index?: number;
}

const socialLink =
  'relative z-10 flex size-10 items-center justify-center rounded-full text-site-body transition-colors duration-150 hover:bg-site-ink/[0.06] hover:text-site-ink [&_svg]:size-4';

export const PersonCard = ({
  name,
  title,
  photo,
  location,
  badges = [],
  xp,
  contributions = 0,
  skills = [],
  social,
  href,
}: PersonCardProps) => {
  const score = typeof xp === 'number' ? xp : contributions;
  // Links come from profile data: only http(s) addresses are rendered.
  const github = safeExternalUrl(social?.github);
  const twitter = safeExternalUrl(social?.twitter);
  const linkedin = safeExternalUrl(social?.linkedin);
  const hasSocial = !!(github || twitter || linkedin);

  return (
    <SiteCard as="article" padded={false} interactive className={cardClass}>
      <div className="flex items-start justify-between gap-4">
        <Avatar name={name} photo={photo} size="lg" />
        <MonoLabel className="mt-1 shrink-0 tabular-nums">{score} XP</MonoLabel>
      </div>

      <h3 className="mt-5 line-clamp-1 break-words text-xl font-semibold leading-tight tracking-[-0.02em] text-site-ink">
        <Link to={href ?? '#'} onClick={startAtTop} className={coverLink}>
          {name}
        </Link>
      </h3>
      {title && <p className="mt-1 line-clamp-1 break-words text-site-body">{title}</p>}
      {location && <MonoLabel as="p" className="mt-3 truncate">{location}</MonoLabel>}

      {skills && skills.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {skills.slice(0, 3).map((skill, idx) => (
            <li key={idx} className="min-w-0 max-w-full">
              <StatusTag className="block max-w-full truncate">{skill}</StatusTag>
            </li>
          ))}
          {skills.length > 3 && (
            <li>
              <StatusTag className="tabular-nums">+{skills.length - 3}</StatusTag>
            </li>
          )}
        </ul>
      )}

      {badges && badges.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {badges.slice(0, 2).map((badge, idx) => (
            <li key={idx} className="min-w-0 max-w-full">
              <StatusTag tone="success" className="block max-w-full truncate">{badge}</StatusTag>
            </li>
          ))}
        </ul>
      )}

      {hasSocial && (
        <div className="-mx-2 -mb-2 mt-auto flex items-center gap-1 pt-4">
          {github && (
            <a href={github} target="_blank" rel="noopener noreferrer" aria-label={`${name}: GitHub`} className={socialLink}>
              <Github aria-hidden="true" />
            </a>
          )}
          {twitter && (
            <a href={twitter} target="_blank" rel="noopener noreferrer" aria-label={`${name}: Twitter`} className={socialLink}>
              <Twitter aria-hidden="true" />
            </a>
          )}
          {linkedin && (
            <a href={linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${name}: LinkedIn`} className={socialLink}>
              <Linkedin aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </SiteCard>
  );
};
