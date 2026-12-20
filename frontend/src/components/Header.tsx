import { Heart, Moon, ShieldCheck, Sun, User } from 'lucide-react';
import type { Theme } from '../hooks/useTheme';
import type { VolunteerUser } from '../types/models';

interface HeaderProps {
  pathname: string;
  theme: Theme;
  user: VolunteerUser | null;
  pendingAdoptions: number;
  onToggleTheme: () => void;
  onNavigate: (to: string) => void;
}

export function Header({
  pathname,
  theme,
  user,
  pendingAdoptions,
  onToggleTheme,
  onNavigate,
}: HeaderProps) {
  const isPets = pathname === '/pets' || pathname.startsWith('/pets/');
  const isReport = pathname === '/report';
  const isDonate = pathname === '/donate';
  const isAdmin = pathname === '/admin';

  return (
    <header className="header">
      <div className="container header__inner">
        <button
          type="button"
          className="brand"
          onClick={() => onNavigate('/')}
          aria-label="Дай Лапу — на главную"
        >
          <img src="/brand/dai-lapu-logo.svg" alt="Дай Лапу" className="brand__shield" />
          <span className="brand__text">
            <span className="brand__name">Дай Лапу</span>
            <span className="brand__sub">Помощь приютам Беларуси</span>
          </span>
        </button>

        <nav className="nav" aria-label="Основная навигация">
          <button
            type="button"
            className={`nav__link ${pathname === '/' ? 'nav__link--active' : ''}`}
            onClick={() => onNavigate('/')}
          >
            Главная
          </button>
          <button
            type="button"
            className={`nav__link ${isPets ? 'nav__link--active' : ''}`}
            onClick={() => onNavigate('/pets')}
          >
            Питомцы
          </button>
          <button
            type="button"
            className={`nav__link ${isReport ? 'nav__link--active' : ''}`}
            onClick={() => onNavigate('/report')}
          >
            Честный отчёт
          </button>
          <button
            type="button"
            className={`nav__link ${isDonate ? 'nav__link--active' : ''}`}
            onClick={() => onNavigate('/donate')}
          >
            Помочь
          </button>
        </nav>

        <div className="header__actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
            title={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button
            type="button"
            className={`user-pill ${isAdmin ? 'user-pill--active' : ''}`}
            onClick={() => onNavigate('/admin')}
            title="Личный кабинет волонтёра и управление приютом"
          >
            {user ? (
              <>
                <span className="user-pill__dot" aria-hidden="true" />
                <ShieldCheck size={16} />
                <span>{user.name.split(' ')[0]}</span>
                {pendingAdoptions > 0 && (
                  <span
                    className="badge badge--yellow tabular"
                    style={{ padding: '3px 7px', fontSize: 12 }}
                  >
                    {pendingAdoptions}
                  </span>
                )}
              </>
            ) : (
              <>
                <User size={16} />
                <span>Кабинет приюта</span>
              </>
            )}
          </button>

          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => onNavigate('/donate')}
          >
            <Heart size={16} />
            <span>Помочь</span>
          </button>
        </div>
      </div>
    </header>
  );
}
