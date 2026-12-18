import { KeyRound, Moon, Sun, ArrowUpRight } from 'lucide-react';
import { AppRoute, Language, ThemeMode } from '../types/analysis';
import { COPY } from '../data/i18n';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  lang: Language;
  onToggleLang: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  portfolioCount: number;
  hasGeminiKey: boolean;
  onOpenSettings: () => void;
  onQuickAnalyze: () => void;
}

export function Navbar({
  route,
  onNavigate,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  portfolioCount,
  hasGeminiKey,
  onOpenSettings,
  onQuickAnalyze,
}: NavbarProps) {
  const t = COPY[lang].nav;

  const navItems: { id: AppRoute; label: string; badge?: number }[] = [
    { id: 'landing', label: t.overview },
    { id: 'workbench', label: t.workbench },
    { id: 'portfolio', label: t.portfolio, badge: portfolioCount },
    { id: 'methodology', label: t.methodology },
  ];

  return (
    <header className="sticky top-0 z-40 border-b bg-[var(--md-sys-color-surface)] border-[var(--md-sys-color-outline-variant)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2.5 text-left cursor-pointer m3-focus-ring rounded-lg pr-2"
        >
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] shrink-0"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.8" />
              <path d="M12 2.5v19M2.5 12h19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="15.5" cy="8.5" r="2.2" fill="#34D399" />
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-bold text-base tracking-tight">Meridian</span>
            <span className="text-[11px] font-mono-tabular text-[var(--md-sys-color-on-surface-variant)] hidden sm:block">
              ODI GAP ENGINE
            </span>
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-1 p-1 rounded-full m3-card-low">
          {navItems.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] font-semibold'
                    : 'text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]'
                }`}
              >
                <span>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="px-1.5 py-0.5 text-[11px] rounded-full font-mono-tabular bg-[var(--md-sys-color-surface-container-lowest)] border border-[var(--md-sys-color-outline-variant)]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            title="Switch language (EN / ID)"
            className="h-9 px-2.5 sm:px-3 rounded-full text-xs font-mono-tabular font-semibold m3-card-low hover:bg-[var(--md-sys-color-surface-container)] transition-colors cursor-pointer shrink-0"
          >
            {lang.toUpperCase()}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            className="w-9 h-9 rounded-full flex items-center justify-center m3-card-low hover:bg-[var(--md-sys-color-surface-container)] transition-colors cursor-pointer shrink-0"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            title={t.apiKeys}
            className="h-9 px-2.5 sm:px-3 rounded-full flex items-center gap-1.5 text-xs font-medium m3-card-low hover:bg-[var(--md-sys-color-surface-container)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <KeyRound className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{t.apiKeys}</span>
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                hasGeminiKey ? 'bg-[var(--md-sys-color-tertiary)]' : 'bg-[var(--md-sys-color-outline)]'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={onQuickAnalyze}
            className="h-9 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-semibold bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] hover:opacity-95 transition-opacity cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span className="sm:hidden">{lang === 'id' ? 'Analisis' : 'Analyze'}</span>
            <span className="hidden sm:inline">{t.analyzeCta}</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <div className="flex md:hidden border-t border-[var(--md-sys-color-outline-variant)] px-3 py-2 gap-1 overflow-x-auto">
        {navItems.map((item) => {
          const active = route === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] font-semibold'
                  : 'text-[var(--md-sys-color-on-surface-variant)]'
              }`}
            >
              {item.label}
              {typeof item.badge === 'number' && item.badge > 0 ? ` (${item.badge})` : ''}
            </button>
          );
        })}
      </div>
    </header>
  );
}
