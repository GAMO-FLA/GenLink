import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, LayoutDashboard, LogOut, Menu, User } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import { signOut } from '@/services/auth';
import { SHOW_LIVE_DATA } from '@/config/features';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import NotificationsDropdown from './dashboard/NotificationsDropdown';
import { PillButton } from './site/PillButton';
import { SiteLanguageMenu, SiteLogo, SiteThemeToggle } from './site/controls';

const menuItemClass =
  'flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-site-ink focus:bg-site-ink/[0.06] focus:text-site-ink';

// The bell and its panel are the dashboard's component and are used as they are. These rules give them the
// site's shapes and colours while they sit in this header, and keep the panel on screen on a phone.
const notificationsSkin = [
  '[&>div>button]:size-10 [&>div>button]:rounded-full [&>div>button]:border-site-hairline [&>div>button]:bg-site-card',
  '[&>div>button:hover]:border-site-ink/30 [&>div>button:hover]:bg-site-card [&>div>button_svg]:text-site-ink',
  '[&>div>div.absolute]:rounded-field [&>div>div.absolute]:border-site-hairline [&>div>div.absolute]:bg-site-card',
  '[&>div>div.absolute]:text-site-ink [&>div>div.absolute]:shadow-site-lg [&>div>div.absolute]:backdrop-blur-none',
  '[&>div>div.absolute_h3]:font-semibold [&>div>div.absolute_h3]:text-site-ink',
  '[&>div>div.absolute_button]:text-site-ink [&>div>div.absolute_button:hover]:bg-site-ink/[0.06]',
  'max-sm:[&>div>div.absolute]:fixed max-sm:[&>div>div.absolute]:inset-x-4 max-sm:[&>div>div.absolute]:top-[68px]',
  'max-sm:[&>div>div.absolute]:mt-0 max-sm:[&>div>div.absolute]:w-auto',
].join(' ');

/** Notifications bell for the site header: adds a name for screen readers and Escape to close. */
const SiteNotifications = () => {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const label = t('common.site.nav.notifications', 'Notifications');

  useEffect(() => {
    ref.current?.querySelector('button')?.setAttribute('aria-label', label);
  }, [label]);

  return (
    <div
      ref={ref}
      className={notificationsSkin}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        // The panel is open when its click-away layer is present; pressing the bell closes it.
        if (!e.currentTarget.querySelector('.fixed.inset-0')) return;
        const bell = e.currentTarget.querySelector('button');
        bell?.click();
        bell?.focus();
      }}
    >
      <NotificationsDropdown />
    </div>
  );
};

export const Header = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Pages that only make sense once there is real data stay out of the menu until SHOW_LIVE_DATA is on.
  const navItems = [
    { label: t('common.nav.home', 'Home'), path: '/', needsData: false },
    { label: t('common.nav.challenges', 'Challenges'), path: '/challenges', needsData: true },
    { label: t('common.nav.projects', 'Projects'), path: '/projects', needsData: true },
    { label: t('common.nav.community', 'Community'), path: '/community', needsData: true },
    { label: t('common.nav.organizers', 'Organizers'), path: '/organizers', needsData: false },
    { label: t('common.nav.help', 'Help Center'), path: '/help', needsData: false },
  ].filter((item) => SHOW_LIVE_DATA || !item.needsData);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success(t('common.site.auth.loggedOut', 'Logged out successfully'));
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error(t('common.site.auth.logOutError', 'Error logging out'));
    }
  };

  const handleDashboardClick = () => {
    if (user?.userType === 'partner') {
      navigate('/partner/dashboard');
    } else if (user?.userType === 'admin') {
      navigate('/admin/dashboard');
    } else {
      navigate('/dashboard');
    }
  };

  const displayName = user
    ? user.firstName && user.lastName
      ? `${user.firstName} ${user.lastName}`
      : user.firstName || user.lastName || t('common.dashboard.user', 'User')
    : '';

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-[45] border-b bg-site-canvas text-site-ink transition-[border-color] duration-200',
        scrolled ? 'border-site-hairline' : 'border-transparent',
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center gap-4 px-4 sm:px-6 lg:gap-10">
        <SiteLogo className="shrink-0" />

        <nav aria-label={t('common.site.nav.primary', 'Main')} className="hidden min-w-0 flex-1 items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                cn(
                  'whitespace-nowrap rounded-field px-3 py-2 text-[15px] transition-colors duration-150 hover:bg-site-ink/[0.06]',
                  isActive ? 'font-medium text-site-ink' : 'text-site-ink',
                )
              }
            >
              {({ isActive }) => (
                <span className={cn(isActive && 'underline decoration-2 underline-offset-[6px]')}>{item.label}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <SiteThemeToggle className="hidden sm:inline-flex" />
          {user ? (
            <>
              <SiteNotifications />
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={t('common.site.nav.account', 'Account menu')}
                  className="hidden h-10 items-center gap-1.5 rounded-full border border-site-hairline bg-site-card pl-1.5 pr-2.5 text-site-ink transition-colors duration-150 hover:border-site-ink/30 lg:inline-flex"
                >
                  <span className="flex size-7 items-center justify-center rounded-full bg-site-sunken">
                    <User className="size-4" aria-hidden="true" />
                  </span>
                  <ChevronDown className="size-4 text-site-body" aria-hidden="true" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" sideOffset={8} className="z-[110] w-60 rounded-field border-site-hairline bg-site-card p-1.5 text-site-ink shadow-site-lg">
                  <div className="border-b border-site-hairline px-3 pb-2.5 pt-1.5">
                    <p className="truncate text-sm font-medium text-site-ink">{displayName}</p>
                    <p className="truncate text-xs text-site-body">{user.email}</p>
                  </div>
                  <DropdownMenuItem onClick={handleDashboardClick} className={cn(menuItemClass, 'mt-1.5')}>
                    <LayoutDashboard className="size-4" aria-hidden="true" />
                    {t('common.nav.dashboard', 'Dashboard')}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-site-hairline" />
                  <DropdownMenuItem onClick={() => handleLogout()} className={menuItemClass}>
                    <LogOut className="size-4" aria-hidden="true" />
                    {t('common.site.nav.logOut', 'Log out')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link
                to="/signin"
                className="hidden whitespace-nowrap rounded-field px-3 py-2 text-[15px] text-site-ink transition-colors duration-150 hover:bg-site-ink/[0.06] sm:inline-flex"
              >
                {t('common.site.nav.logIn', 'Log in')}
              </Link>
              <PillButton asChild>
                <Link to="/signup">{t('common.site.nav.signUp', 'Sign up')}</Link>
              </PillButton>
            </>
          )}

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger
              aria-label={t('common.site.nav.openMenu', 'Open menu')}
              className="inline-flex size-10 items-center justify-center rounded-full text-site-ink transition-colors duration-150 hover:bg-site-ink/[0.06] lg:hidden"
            >
              <Menu className="size-5" aria-hidden="true" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="site z-[110] flex w-full flex-col overflow-y-auto border-site-hairline bg-site-canvas p-6 text-site-ink sm:max-w-sm"
            >
              <SheetTitle className="site-mono text-left text-site-body">{t('common.site.nav.menu', 'Menu')}</SheetTitle>
              <SheetDescription className="sr-only">{t('common.site.nav.menuDescription', 'Site navigation and account links')}</SheetDescription>
              <nav aria-label={t('common.site.nav.primary', 'Main')} className="mt-6 flex flex-col border-t border-site-hairline">
                {navItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={() => setMenuOpen(false)}
                    className="border-b border-site-hairline py-4 text-2xl font-semibold tracking-[-0.02em] text-site-ink"
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>

              <div className="mt-8 flex flex-col gap-3">
                {user ? (
                  <>
                    <div className="mb-1 min-w-0">
                      <p className="truncate text-[15px] font-medium text-site-ink">{displayName}</p>
                      <p className="truncate text-sm text-site-body">{user.email}</p>
                    </div>
                    <PillButton
                      size="lg"
                      onClick={() => {
                        handleDashboardClick();
                        setMenuOpen(false);
                      }}
                    >
                      <LayoutDashboard aria-hidden="true" />
                      {t('common.nav.dashboard', 'Dashboard')}
                    </PillButton>
                    <PillButton
                      size="lg"
                      variant="outline"
                      onClick={() => {
                        setMenuOpen(false);
                        handleLogout();
                      }}
                    >
                      <LogOut aria-hidden="true" />
                      {t('common.site.nav.logOut', 'Log out')}
                    </PillButton>
                  </>
                ) : (
                  <>
                    <PillButton asChild size="lg">
                      <Link to="/signup" onClick={() => setMenuOpen(false)}>
                        {t('common.site.nav.signUp', 'Sign up')}
                      </Link>
                    </PillButton>
                    <PillButton asChild size="lg" variant="outline">
                      <Link to="/signin" onClick={() => setMenuOpen(false)}>
                        {t('common.site.nav.logIn', 'Log in')}
                      </Link>
                    </PillButton>
                  </>
                )}
              </div>

              <div className="mt-auto flex items-center justify-between pt-8">
                <SiteLanguageMenu align="start" className="-ml-3" />
                <SiteThemeToggle />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Header;
