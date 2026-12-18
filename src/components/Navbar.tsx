import { KeyRound, Moon, Sun } from 'lucide-react';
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
}: NavbarProps) {
  const t = COPY[lang].nav;

  const navItems: { id: AppRoute; label: string; count?: number }[] = [
    { id: 'landing', label: t.overview },
    { id: 'workbench', label: t.workbench },
    { id: 'portfolio', label: t.portfolio, count: portfolioCount },
    { id: 'methodology', label: t.method },
  ];

  return (
    <header className="sticky top-0 z-40 border-b bg-[var(--bg)] border-[var(--border)]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-2 cursor-pointer focus-ring rounded shrink-0"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect width="24" height="24" rx="5" fill="var(--ink)" />
              <circle cx="12" cy="12" r="5.5" stroke="var(--bg)" strokeWidth="1.6" />
              <circle cx="14.5" cy="9.5" r="1.8" fill="var(--opportunity)" />
            </svg>
            <span className="font-semibold text-[15px] tracking-tight text-[var(--ink)]">Meridian</span>
          </button>

          <nav className="hidden sm:flex items-center gap-5 h-14">
            {navItems.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`h-full relative flex items-center gap-1.5 text-sm cursor-pointer transition-colors whitespace-nowrap ${
                    active ? 'text-[var(--ink)] font-medium' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span>{item.label}</span>
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span className="num text-[11px] text-[var(--ink-subtle)]">{item.count}</span>
                  )}
                  {active && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--ink)]" />}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            title="Switch language"
            className="h-8 px-2.5 text-xs font-medium btn-ghost cursor-pointer num"
          >
            {lang.toUpperCase()}
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="w-8 h-8 flex items-center justify-center btn-ghost cursor-pointer"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="API keys"
            title="API keys"
            className="w-8 h-8 flex items-center justify-center btn-ghost cursor-pointer relative"
          >
            <KeyRound className="w-4 h-4" />
            {hasGeminiKey && (
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--opportunity)] absolute top-1.5 right-1.5" />
            )}
          </button>
        </div>
      </div>

      {/* Compact mobile nav */}
      <nav className="flex sm:hidden border-t border-[var(--border)] px-4 gap-5 overflow-x-auto h-10">
        {navItems.map((item) => {
          const active = route === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`h-full relative text-xs whitespace-nowrap flex items-center gap-1 cursor-pointer ${
                active ? 'text-[var(--ink)] font-semibold' : 'text-[var(--ink-muted)]'
              }`}
            >
              <span>{item.label}</span>
              {typeof item.count === 'number' && item.count > 0 && (
                <span className="num text-[11px] text-[var(--ink-subtle)]">{item.count}</span>
              )}
              {active && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--ink)]" />}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
