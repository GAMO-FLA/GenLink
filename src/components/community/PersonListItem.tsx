import { Link } from 'react-router-dom';
import { MonoLabel } from '@/components/site';
import { Avatar, rowLink, rowClass, startAtTop } from './BrowseControls';

interface PersonListItemProps {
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
  /** Profile page; the whole row links to it. */
  href?: string;
  index?: number;
}

export const PersonListItem = ({
  name,
  title,
  photo,
  location,
  xp,
  contributions,
  href,
}: PersonListItemProps) => {
  const score = typeof xp === 'number' ? xp : (contributions || 0);

  return (
    <li className={rowClass}>
      <Avatar name={name} photo={photo} />
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-base font-semibold text-site-ink">
          <Link to={href ?? '#'} onClick={startAtTop} className={rowLink}>
            {name}
          </Link>
        </h3>
        {title && <p className="truncate text-sm text-site-body">{title}</p>}
        {location && <MonoLabel as="p" className="mt-1 truncate md:hidden">{location}</MonoLabel>}
      </div>
      {location && <MonoLabel className="hidden max-w-[14rem] shrink-0 truncate md:block">{location}</MonoLabel>}
      <MonoLabel className="w-16 shrink-0 text-right tabular-nums">{score} XP</MonoLabel>
    </li>
  );
};
