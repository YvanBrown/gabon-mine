import { memo, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, TrendingDown, TrendingUp, X } from 'lucide-react';

import logoImage from '@/assets/odg-legacy-navbar.png';
import { Button } from '@/components/ui/button';
import { useMarketTicker } from '@/hooks/useMarketTicker';

const navigation = [
  { name: 'Accueil', href: '/' },
  { name: 'A propos', href: '/about' },
  {
    name: 'Marketing minier',
    href: '/mining-marketing',
    submenu: [
      { name: 'Opérateurs', href: '/operators' },
      { name: 'Nos Projets', href: '/projects' },
    ],
  },
  {
    name: 'Blockchain',
    href: '/blockchain/tokenisation',
    submenu: [
      { name: 'Tokénisation', href: '/blockchain/tokenisation' },
      { name: 'Traçabilité', href: '/blockchain/tracabilite' },
    ],
  },
  {
    name: 'Geoportail',
    href: '/map',
    submenu: [
      { name: 'Carte Interactive', href: '/map' },
      { name: 'Base de Donnees', href: '/deposits' },
      { name: 'Infrastructure', href: '/infrastructure' },
    ],
  },
  { name: 'Blog', href: '/blog' },
  { name: 'Contact', href: '/contact' },
];

type ThemeKey = 'light' | 'dark' | 'gold' | 'forest' | 'slate';

const SECTION_THEME_ORDER: ThemeKey[] = ['light', 'slate', 'gold', 'dark', 'forest'];

const NAV_THEMES: Record<
  ThemeKey,
  {
    navTop: string;
    navScrolled: string;
    tickerTop: string;
    tickerScrolled: string;
    linkIdle: string;
    dropdown: string;
    dropdownItem: string;
    menuButton: string;
    mobileContainer: string;
    mobileIdle: string;
    progress: string;
  }
> = {
  light: {
    navTop: 'bg-white/12 border-white/35 backdrop-blur-md',
    navScrolled: 'bg-white/80 border-slate-200/80 backdrop-blur-xl shadow-[0_14px_34px_rgba(15,23,42,0.12)]',
    tickerTop: 'bg-white/8 border-white/25',
    tickerScrolled: 'bg-white/45 border-slate-200/80',
    linkIdle: 'text-slate-700 hover:text-slate-950 hover:bg-slate-900/5',
    dropdown: 'bg-white/95 border-slate-200/80',
    dropdownItem: 'text-slate-700 hover:text-slate-950',
    menuButton: 'border-slate-300/70 bg-white/50 text-slate-900 hover:bg-white',
    mobileContainer: 'bg-white/92 border-slate-200/80',
    mobileIdle: 'text-slate-700 hover:text-slate-950 hover:bg-slate-900/5',
    progress: 'from-amber-400 via-orange-500 to-amber-500',
  },
  dark: {
    navTop: 'bg-slate-950/24 border-white/10 backdrop-blur-md',
    navScrolled: 'bg-slate-950/72 border-white/10 backdrop-blur-xl shadow-[0_16px_40px_rgba(2,6,23,0.42)]',
    tickerTop: 'bg-slate-950/20 border-white/10',
    tickerScrolled: 'bg-slate-950/48 border-white/10',
    linkIdle: 'text-slate-100 hover:text-white hover:bg-white/10',
    dropdown: 'bg-slate-950/94 border-white/10',
    dropdownItem: 'text-slate-100 hover:text-white',
    menuButton: 'border-white/20 bg-white/10 text-white hover:bg-white/20',
    mobileContainer: 'bg-slate-950/90 border-white/10',
    mobileIdle: 'text-slate-200 hover:text-white hover:bg-white/10',
    progress: 'from-cyan-400 via-blue-500 to-indigo-500',
  },
  gold: {
    navTop: 'bg-amber-900/22 border-amber-300/20 backdrop-blur-md',
    navScrolled: 'bg-amber-950/66 border-amber-300/25 backdrop-blur-xl shadow-[0_16px_40px_rgba(120,53,15,0.34)]',
    tickerTop: 'bg-amber-900/18 border-amber-300/20',
    tickerScrolled: 'bg-amber-950/42 border-amber-300/20',
    linkIdle: 'text-amber-100 hover:text-white hover:bg-amber-400/12',
    dropdown: 'bg-amber-950/92 border-amber-300/25',
    dropdownItem: 'text-amber-100 hover:text-white',
    menuButton: 'border-amber-300/35 bg-amber-400/12 text-amber-50 hover:bg-amber-400/24',
    mobileContainer: 'bg-amber-950/90 border-amber-300/25',
    mobileIdle: 'text-amber-100 hover:text-white hover:bg-amber-400/14',
    progress: 'from-yellow-300 via-amber-400 to-orange-500',
  },
  forest: {
    navTop: 'bg-emerald-950/26 border-emerald-300/20 backdrop-blur-md',
    navScrolled: 'bg-emerald-950/72 border-emerald-300/20 backdrop-blur-xl shadow-[0_16px_40px_rgba(6,78,59,0.35)]',
    tickerTop: 'bg-emerald-900/18 border-emerald-300/15',
    tickerScrolled: 'bg-emerald-950/42 border-emerald-300/20',
    linkIdle: 'text-emerald-100 hover:text-white hover:bg-emerald-400/12',
    dropdown: 'bg-emerald-950/92 border-emerald-300/22',
    dropdownItem: 'text-emerald-100 hover:text-white',
    menuButton: 'border-emerald-300/35 bg-emerald-400/10 text-emerald-50 hover:bg-emerald-400/22',
    mobileContainer: 'bg-emerald-950/90 border-emerald-300/20',
    mobileIdle: 'text-emerald-100 hover:text-white hover:bg-emerald-400/14',
    progress: 'from-emerald-300 via-green-400 to-lime-400',
  },
  slate: {
    navTop: 'bg-slate-900/22 border-slate-300/15 backdrop-blur-md',
    navScrolled: 'bg-slate-900/70 border-slate-300/20 backdrop-blur-xl shadow-[0_16px_40px_rgba(15,23,42,0.42)]',
    tickerTop: 'bg-slate-800/18 border-slate-200/15',
    tickerScrolled: 'bg-slate-900/44 border-slate-200/20',
    linkIdle: 'text-slate-100 hover:text-white hover:bg-slate-50/10',
    dropdown: 'bg-slate-900/94 border-slate-200/20',
    dropdownItem: 'text-slate-100 hover:text-white',
    menuButton: 'border-slate-200/30 bg-slate-50/10 text-slate-100 hover:bg-slate-50/20',
    mobileContainer: 'bg-slate-900/90 border-slate-200/20',
    mobileIdle: 'text-slate-100 hover:text-white hover:bg-slate-50/10',
    progress: 'from-slate-200 via-slate-400 to-slate-500',
  },
};

const getTheme = (value: string | undefined): ThemeKey | null => {
  if (!value) {
    return null;
  }

  const normalized = value.trim().toLowerCase();
  if (normalized === 'light' || normalized === 'dark' || normalized === 'gold' || normalized === 'forest' || normalized === 'slate') {
    return normalized;
  }

  return null;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const getScrollProgress = () => {
  const viewport = window.innerHeight;
  const full = document.documentElement.scrollHeight - viewport;
  if (full <= 0) {
    return 0;
  }
  return clamp(window.scrollY / full, 0, 1);
};

const useNavbarScrollState = () => {
  const [isScrolled, setIsScrolled] = useState(false);

  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const updateFromScroll = () => {
      const currentY = window.scrollY;

      const nextScrolled = currentY > 8;
      setIsScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${getScrollProgress()})`;
      }

      frameRef.current = null;
    };

    const onScroll = () => {
      if (frameRef.current !== null) {
        return;
      }
      frameRef.current = window.requestAnimationFrame(updateFromScroll);
    };

    updateFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  return {
    isScrolled,
    progressBarRef,
  };
};

const useSectionTheme = (pathname: string) => {
  const [theme, setTheme] = useState<ThemeKey>('light');

  useEffect(() => {
    let observer: IntersectionObserver | null = null;
    let rafA: number | null = null;
    let rafB: number | null = null;

    const setupObserver = () => {
      const sectionList = Array.from(
        new Set(Array.from(document.querySelectorAll<HTMLElement>('main section, section[data-nav-theme], [data-nav-theme]')))
      );

      if (!sectionList.length) {
        setTheme('light');
        return;
      }

      const themeBySection = new Map<HTMLElement, ThemeKey>();
      sectionList.forEach((section, index) => {
        const explicitTheme = getTheme(section.dataset.navTheme);
        themeBySection.set(section, explicitTheme ?? SECTION_THEME_ORDER[index % SECTION_THEME_ORDER.length]);
      });

      const visibilityBySection = new Map<HTMLElement, number>();
      const updateTheme = () => {
        let activeSection = sectionList[0];
        let maxRatio = -1;

        for (const section of sectionList) {
          const ratio = visibilityBySection.get(section) ?? 0;
          if (ratio > maxRatio) {
            maxRatio = ratio;
            activeSection = section;
          }
        }

        const nextTheme = themeBySection.get(activeSection) ?? 'light';
        setTheme((prev) => (prev === nextTheme ? prev : nextTheme));
      };

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            visibilityBySection.set(entry.target as HTMLElement, entry.isIntersecting ? entry.intersectionRatio : 0);
          });
          updateTheme();
        },
        {
          threshold: [0.1, 0.25, 0.45, 0.65],
          rootMargin: '-18% 0px -56% 0px',
        }
      );

      sectionList.forEach((section) => {
        visibilityBySection.set(section, 0);
        observer?.observe(section);
      });

      updateTheme();
    };

    rafA = window.requestAnimationFrame(() => {
      rafB = window.requestAnimationFrame(setupObserver);
    });

    return () => {
      if (rafA !== null) {
        window.cancelAnimationFrame(rafA);
      }
      if (rafB !== null) {
        window.cancelAnimationFrame(rafB);
      }
      observer?.disconnect();
    };
  }, [pathname]);

  return theme;
};

export const Navbar = memo(function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMarketIndex, setCurrentMarketIndex] = useState(0);

  const location = useLocation();
  const { progressBarRef } = useNavbarScrollState();
  const themeClasses = NAV_THEMES[useSectionTheme(location.pathname)];
  const filteredMarketData = useMarketTicker();

  useEffect(() => {
    if (!filteredMarketData.length) {
      return;
    }

    const interval = window.setInterval(() => {
      setCurrentMarketIndex((prev) => (prev + 1) % filteredMarketData.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [filteredMarketData.length]);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const navSurfaceClass = 'bg-[rgba(10,20,40,0.85)] border-white/15 backdrop-blur-[12px]';
  const tickerSurfaceClass = 'bg-[rgba(8,14,28,0.88)] border-white/10 backdrop-blur-[12px]';
  const navLinkIdleClass =
    'text-white hover:text-[#E2C882] hover:bg-white/5 font-semibold transition-all duration-300 ease-out';
  const navLinkActiveClass =
    'text-[#E2C882] bg-white/8 font-semibold shadow-[inset_0_0_0_1px_rgba(226,200,130,0.34)]';
  const dropdownPanelClass = 'bg-[rgba(10,20,40,0.92)] border-white/15';
  const dropdownItemClass = 'text-white/95 hover:text-[#E2C882] hover:bg-white/5';
  const menuButtonClass = 'border-white/20 bg-white/10 text-white hover:bg-white/20';
  const mobileContainerClass = 'bg-[rgba(10,20,40,0.92)] border-white/15';
  const mobileItemClass = 'text-white/95 hover:text-[#E2C882] hover:bg-white/5';

  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-[1100] h-[3px] bg-transparent">
        <div
          ref={progressBarRef}
          className={`h-full origin-left scale-x-0 bg-gradient-to-r ${themeClasses.progress} transition-transform duration-150`}
        />
      </div>

      <div className="h-[124px] sm:h-[132px]" aria-hidden="true" />

      <header className="fixed top-0 left-0 right-0 z-[1090]">
        <div className={`border-b transition-all duration-300 ${tickerSurfaceClass}`}>
          <div className="mx-auto max-w-7xl px-3 sm:px-5 lg:px-8">
            <motion.div
              key={currentMarketIndex}
              className="flex h-12 items-center justify-center space-x-4 text-white/90 sm:space-x-8"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
            >
              {filteredMarketData.map((market, index) => (
                <motion.div
                  key={index}
                  className={`flex items-center space-x-1 text-sm font-semibold transition-all duration-300 sm:space-x-2 sm:text-base ${
                    index === currentMarketIndex ? 'scale-105 text-white' : 'hidden opacity-65 sm:flex'
                  }`}
                  animate={{
                    scale: index === currentMarketIndex ? 1.05 : 1,
                    opacity: index === currentMarketIndex ? 1 : 0.65,
                  }}
                >
                  <span className="font-bold">{market.symbol}</span>
                  <span className="hidden sm:inline">${market.price_usd.toLocaleString()}</span>
                  <span className="sm:hidden">${(market.price_usd / 1000).toFixed(1)}k</span>
                  <span className={market.change_24h >= 0 ? 'flex items-center text-emerald-300' : 'flex items-center text-red-300'}>
                    {market.change_24h >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                    {Math.abs(market.change_24h)}%
                  </span>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>

        <nav className={`border-b transition-all duration-300 ${navSurfaceClass}`}>
          <div className="mx-auto max-w-7xl px-3 sm:px-5 lg:px-8">
            <div className="flex h-[76px] items-center">
              <div className="flex h-full items-center">
                <Link to="/" className="group flex h-full items-center gap-3" aria-label="Accueil ODG Mining">
                  <motion.div
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="relative flex h-full flex-shrink-0 items-center"
                  >
                    <span className="pointer-events-none absolute inset-0 scale-[1.03] rounded-xl bg-amber-400/20 opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-100" />
                    <span className="relative inline-flex items-center overflow-hidden rounded-xl border border-amber-400/55 bg-black/95 px-1.5 py-1 shadow-[0_10px_26px_rgba(0,0,0,0.35)]">
                      <span className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-amber-400/28 to-transparent" />
                      <img
                        src={logoImage}
                        alt="Ogooue Digital Gold"
                        className="relative block h-7 w-auto max-w-[150px] object-contain transition-all duration-300 group-hover:brightness-110 sm:h-8 sm:max-w-[170px] md:h-9 md:max-w-[190px] xl:max-w-[210px]"
                        loading="eager"
                        onError={(event) => {
                          event.currentTarget.src = '/images/odg-dark.png';
                        }}
                      />
                    </span>
                  </motion.div>
                </Link>
              </div>

              <div className="hidden h-full flex-1 items-center justify-center gap-3 xl:flex 2xl:gap-4">
                {navigation.map((item) => {
                  const isActive =
                    location.pathname === item.href ||
                    Boolean(item.submenu?.some((sub) => location.pathname === sub.href));

                  return (
                    <div key={item.name} className="group relative">
                      <Link
                        to={item.href}
                        className={`relative inline-flex h-[44px] items-center justify-center whitespace-nowrap rounded-xl px-4 text-[15px] leading-none ${
                          isActive
                            ? navLinkActiveClass
                            : navLinkIdleClass
                        }`}
                      >
                        {item.name}
                        <span
                          className={`absolute bottom-0 left-4 right-4 h-px origin-left bg-gradient-to-r from-[#E2C882] to-[#C9A84C] transition-transform duration-300 ${
                            isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                          }`}
                        />
                      </Link>

                      {item.submenu && (
                        <div
                          className={`invisible absolute top-full left-0 mt-3 w-56 overflow-hidden rounded-2xl border opacity-0 shadow-elevated backdrop-blur-2xl transition-all duration-300 group-hover:visible group-hover:opacity-100 ${dropdownPanelClass}`}
                        >
                          {item.submenu.map((subItem) => (
                            <Link
                              key={subItem.name}
                              to={subItem.href}
                              className={`block px-4 py-3 text-base font-medium transition-all duration-300 ${dropdownItemClass}`}
                            >
                              {subItem.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="ml-auto flex h-full items-center xl:hidden">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsOpen((prev) => !prev)}
                  className={menuButtonClass}
                >
                  {isOpen ? <X className="h-5 w-5 sm:h-6 sm:w-6" /> : <Menu className="h-5 w-5 sm:h-6 sm:w-6" />}
                </Button>
              </div>
            </div>
          </div>

          {isOpen && (
            <motion.div
              className={`border-t backdrop-blur-2xl xl:hidden ${mobileContainerClass}`}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="space-y-2 px-4 pt-3 pb-6">
                {navigation.map((item) => (
                  <div key={item.name}>
                    <Link
                      to={item.href}
                      className={`block rounded-xl px-4 py-3 text-center text-lg transition-all duration-300 ${
                        location.pathname === item.href ? navLinkActiveClass : mobileItemClass
                      }`}
                    >
                      {item.name}
                    </Link>
                    {item.submenu && (
                      <div className="mt-1 ml-4 space-y-1">
                        {item.submenu.map((subItem) => (
                          <Link
                            key={subItem.name}
                            to={subItem.href}
                            className={`block rounded-lg px-4 py-2 text-base font-medium transition-colors duration-300 ${mobileItemClass}`}
                          >
                            {subItem.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </nav>
      </header>
    </>
  );
});
