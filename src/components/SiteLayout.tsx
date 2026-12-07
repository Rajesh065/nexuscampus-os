import { useRef, type ReactNode } from 'react';
import { useCampus } from '../context/CampusContext';
import { buildHashHref } from '../router/useHashRouter';
import type { RoutePath } from '../types/campus';
import { IconCampus, IconMenu, IconMoon, IconSpark, IconSun } from './Icons';

interface NavItem {
  path: RoutePath;
  label: string;
}

const PRIMARY_NAV: readonly NavItem[] = [
  { path: '/', label: 'Home' },
  { path: '/academics', label: 'Courses' },
  { path: '/departments', label: 'Schools' },
  { path: '/faculty', label: 'Faculty' },
  { path: '/research', label: 'Research' },
  { path: '/library', label: 'Library' },
  { path: '/campus-life', label: 'Campus Life' },
  { path: '/smart-campus', label: 'Digital Twin' },
  { path: '/events', label: 'Events' },
  { path: '/admissions', label: 'Admissions' },
  { path: '/portal', label: 'Portal' },
];

const MORE_NAV: readonly NavItem[] = [
  { path: '/placements', label: 'Internships & Careers' },
  { path: '/alumni', label: 'Alumni & Incubator' },
  { path: '/about', label: 'Governance & Architecture' },
];

interface SiteLayoutProps {
  currentPath: RoutePath;
  onNavigate: (path: RoutePath, subId?: string, query?: Record<string, string>) => void;
  children: ReactNode;
}

export function SiteLayout({ currentPath, onNavigate, children }: SiteLayoutProps) {
  const { theme, toggleTheme, studyPlan, bookings, toastMessage, dismissToast } = useCampus();
  const mobileDialogRef = useRef<HTMLDialogElement | null>(null);

  const handleNavClick = (path: RoutePath) => {
    mobileDialogRef.current?.close();
    onNavigate(path);
  };

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <a
            href={buildHashHref('/')}
            className="brand-link"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('/');
            }}
          >
            <span className="brand-mark">
              <IconCampus size={20} />
            </span>
            <span>NexusCampus OS</span>
          </a>

          <nav className="primary-nav" aria-label="Primary">
            <ul>
              {PRIMARY_NAV.map((item) => {
                const isActive = currentPath === item.path;
                return (
                  <li key={item.path}>
                    <a
                      href={buildHashHref(item.path)}
                      className="nav-link"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(item.path);
                      }}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="btn btn-sm"
              popoverTarget="quick-hub-popover"
              aria-label="Open quick campus menu"
            >
              <IconSpark size={16} />
              <span>Hub ({studyPlan.length + bookings.length})</span>
            </button>

            <button
              type="button"
              className="btn btn-sm"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              aria-pressed={theme === 'dark'}
            >
              {theme === 'light' ? <IconMoon size={16} /> : <IconSun size={16} />}
              <span className="visually-hidden">Toggle Theme</span>
            </button>

            <button
              type="button"
              className="btn btn-sm mobile-only"
              onClick={() => mobileDialogRef.current?.showModal()}
              aria-label="Open navigation menu"
            >
              <IconMenu size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Native Popover Quick Hub */}
      <div id="quick-hub-popover" popover="auto" className="popover-panel">
        <div className="between mb-2">
          <strong>Campus Quick Hub</strong>
          <button
            type="button"
            className="btn btn-sm"
            popoverTarget="quick-hub-popover"
            popoverTargetAction="hide"
          >
            Close
          </button>
        </div>
        <p className="text-sm muted">
          Study Plan Courses: <strong>{studyPlan.length}</strong> | Active Bookings: <strong>{bookings.length}</strong>
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          <a
            href={buildHashHref('/portal')}
            className="btn btn-primary btn-sm"
            onClick={(e) => {
              e.preventDefault();
              (document.getElementById('quick-hub-popover') as HTMLElement & { hidePopover?: () => void })?.hidePopover?.();
              onNavigate('/portal');
            }}
          >
            Open Student & Faculty Portal
          </a>
          {MORE_NAV.map((item) => (
            <a
              key={item.path}
              href={buildHashHref(item.path)}
              className="btn btn-sm"
              onClick={(e) => {
                e.preventDefault();
                (document.getElementById('quick-hub-popover') as HTMLElement & { hidePopover?: () => void })?.hidePopover?.();
                onNavigate(item.path);
              }}
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>

      {/* Mobile Navigation Modal Drawer */}
      <dialog ref={mobileDialogRef} aria-label="Mobile Navigation Menu">
        <div className="dialog-header">
          <strong style={{ fontSize: '1.1rem' }}>NexusCampus Navigation</strong>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => mobileDialogRef.current?.close()}
            autoFocus
          >
            Close
          </button>
        </div>
        <div className="dialog-body">
          <nav aria-label="Mobile">
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.4rem' }}>
              {[...PRIMARY_NAV, ...MORE_NAV].map((item) => (
                <li key={item.path}>
                  <a
                    href={buildHashHref(item.path)}
                    className="nav-link"
                    style={{ width: '100%', justifyContent: 'flex-start' }}
                    aria-current={currentPath === item.path ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.path);
                    }}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </dialog>

      <main id="main-content" className="main-content" tabIndex={-1}>
        <div className="container">{children}</div>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="grid-3">
            <div>
              <div className="row-wrap mb-2">
                <IconCampus size={22} />
                <strong>NexusCampus OS v2.6</strong>
              </div>
              <p className="text-sm muted">
                Aurelia Institute of Technology & Smart Sciences — Unified Digital Twin, Academic Catalog, Research Archive & Student Operations Platform.
              </p>
            </div>
            <nav aria-label="Academic Links">
              <strong className="text-sm">Academic Ecosystem</strong>
              <ul style={{ listStyle: 'none', padding: 0, margin: '0.5rem 0 0', display: 'grid', gap: '0.35rem' }}>
                <li><a href={buildHashHref('/academics')} onClick={(e) => { e.preventDefault(); onNavigate('/academics'); }}>Course Catalog (3,200+ Courses)</a></li>
                <li><a href={buildHashHref('/departments')} onClick={(e) => { e.preventDefault(); onNavigate('/departments'); }}>16 Academic Schools</a></li>
                <li><a href={buildHashHref('/faculty')} onClick={(e) => { e.preventDefault(); onNavigate('/faculty'); }}>Faculty & Research Fellows</a></li>
                <li><a href={buildHashHref('/research')} onClick={(e) => { e.preventDefault(); onNavigate('/research'); }}>Research Labs & Patents</a></li>
                <li><a href={buildHashHref('/library')} onClick={(e) => { e.preventDefault(); onNavigate('/library'); }}>Smart Digital Library</a></li>
              </ul>
            </nav>
            <nav aria-label="Campus Operations Links">
              <strong className="text-sm">Campus & Careers</strong>
              <ul style={{ listStyle: 'none', padding: 0, margin: '0.5rem 0 0', display: 'grid', gap: '0.35rem' }}>
                <li><a href={buildHashHref('/smart-campus')} onClick={(e) => { e.preventDefault(); onNavigate('/smart-campus'); }}>IoT Digital Twin & Smart Rooms</a></li>
                <li><a href={buildHashHref('/campus-life')} onClick={(e) => { e.preventDefault(); onNavigate('/campus-life'); }}>Hostels, Dining & Shuttles</a></li>
                <li><a href={buildHashHref('/admissions')} onClick={(e) => { e.preventDefault(); onNavigate('/admissions'); }}>Admissions & Aid Estimator</a></li>
                <li><a href={buildHashHref('/placements')} onClick={(e) => { e.preventDefault(); onNavigate('/placements'); }}>Internships & Placements</a></li>
                <li><a href={buildHashHref('/alumni')} onClick={(e) => { e.preventDefault(); onNavigate('/alumni'); }}>Alumni & Startup Incubator</a></li>
                <li><a href={buildHashHref('/about')} onClick={(e) => { e.preventDefault(); onNavigate('/about'); }}>Governance & Architecture</a></li>
              </ul>
            </nav>
          </div>
          <div className="between mt-3" style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem', flexWrap: 'wrap' }}>
            <span className="text-sm muted">
              © 2026 Aurelia Institute of Technology — NexusCampus OS. Built with React 19, TypeScript 5.8, Vite 6 & Modern Web Standards.
            </span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              Back to Top
            </button>
          </div>
        </div>
      </footer>

      {toastMessage ? (
        <div className="toast-banner" role="status" aria-live="polite">
          <span>{toastMessage}</span>
          <button type="button" className="btn btn-sm" onClick={dismissToast} aria-label="Dismiss notification">
            OK
          </button>
        </div>
      ) : null}
    </div>
  );
}
