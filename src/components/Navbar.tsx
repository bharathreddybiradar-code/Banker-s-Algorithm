import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Cpu, Home, Layers, Play, Search } from 'lucide-react';

const NAV_LINKS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/simulation', label: 'Simulation', icon: Cpu },
  { to: '/how-it-works', label: 'How It Works', icon: BookOpen },
];

export const DesktopRail: React.FC = () => {
  const navigate = useNavigate();

  return (
    <aside className="hidden md:flex w-16 shrink-0 flex-col items-center justify-between border-r border-slate-200 bg-white py-4 sticky top-0 h-screen">
      <div className="flex flex-col items-center gap-6 w-full">
        {/* Brand mark matching crisp royal-blue dot */}
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label="BankerSim Home"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs hover:bg-blue-700 transition-colors"
        >
          <Layers className="h-5 w-5" />
        </button>

        {/* Rail Icons */}
        <div className="flex flex-col items-center gap-2 w-full">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={`rail-${item.to}`}
                to={item.to}
                end={item.to === '/'}
                title={item.label}
                aria-label={`${item.label} rail shortcut`}
                className={({ isActive }) =>
                  `relative flex h-11 w-full items-center justify-center transition-colors ${
                    isActive
                      ? 'text-blue-600'
                      : 'text-slate-400 hover:text-slate-700'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-blue-600" />
                    )}
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                        isActive ? 'bg-blue-50' : 'hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={() => navigate('/simulation', { state: { action: 'start-simulation' } })}
        title="Quick Start Simulation"
        aria-label="Quick Start Simulation"
        className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-blue-600 hover:bg-blue-50 transition-colors"
      >
        <Play className="h-4 w-4" />
      </button>
    </aside>
  );
};

export const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-4 min-w-0">
          <NavLink to="/" className="flex items-center gap-2.5 md:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Layers className="h-4 w-4" />
            </div>
            <span className="text-base font-bold text-slate-900">BankerSim</span>
          </NavLink>

          <div className="hidden md:flex items-center gap-2.5">
            <span className="text-sm font-bold text-slate-900">BankerSim</span>
            <span className="text-slate-300">/</span>
            <span className="text-xs font-medium text-slate-500">
              Understand Deadlock Avoidance Step by Step
            </span>
          </div>

          {/* Search / Quick Jump Pill matching inspiration top bar */}
          <button
            type="button"
            onClick={() =>
              navigate(location.pathname === '/simulation' ? '/how-it-works' : '/simulation')
            }
            className="hidden lg:inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-400 hover:border-slate-300 hover:text-slate-600 transition-colors w-56"
          >
            <Search className="h-3.5 w-3.5" />
            <span>
              {location.pathname === '/simulation'
                ? 'Jump to How It Works...'
                : 'Jump to Simulation...'}
            </span>
          </button>
        </div>

        <nav aria-label="Primary Navigation" className="flex items-center gap-1 sm:gap-2">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
};
