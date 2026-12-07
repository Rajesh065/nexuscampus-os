import { useState, type FormEvent } from 'react';
import { IconSearch } from '../components/Icons';
import { useCampus } from '../context/CampusContext';
import { DEPARTMENTS } from '../data/departments';
import { buildHashHref } from '../router/useHashRouter';
import type { RoutePath } from '../types/campus';

interface HomePageProps {
  onNavigate: (path: RoutePath, subId?: string, query?: Record<string, string>) => void;
}

const TELEMETRY_CARDS = [
  { label: 'Course Catalog', value: '4,200+', note: '16 Interdisciplinary Schools', route: '/academics' as RoutePath },
  { label: 'Active Research Labs', value: '146', note: '2,800+ Funded Projects & Patents', route: '/research' as RoutePath },
  { label: 'Digital Library Assets', value: '4,800+', note: 'E-Books, IEEE Papers & Datasets', route: '/library' as RoutePath },
  { label: 'Solar Microgrid Share', value: '88.4%', note: '1,800 Smart IoT Rooms Monitored', route: '/smart-campus' as RoutePath },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const { studyPlan, bookings, tickets, applications } = useCampus();
  const [searchTarget, setSearchTarget] = useState<RoutePath>('/academics');
  const [searchQuery, setSearchQuery] = useState('');

  const handleGlobalSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    onNavigate(searchTarget, undefined, q ? { q } : undefined);
  };

  return (
    <div>
      <section className="hero-banner" aria-labelledby="hero-heading">
        <span className="badge" style={{ background: 'rgba(255,255,255,0.14)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}>
          Fall 2027 Digital Twin Release • Aurelia Institute of Technology
        </span>
        <h1 id="hero-heading" className="mt-2">
          NexusCampus OS: Smart University Digital Twin & Academic Ecosystem
        </h1>
        <p className="hero-sub">
          Explore 4,200+ interdisciplinary courses, 1,800+ faculty fellows, 2,800+ active research grants, live IoT classroom telemetry, hostel & dining planners, and career launchpads in one unified platform.
        </p>

        <search>
          <form onSubmit={handleGlobalSearch} className="row-wrap mt-3" style={{ alignItems: 'end' }}>
            <div className="field-group" style={{ maxWidth: '220px' }}>
              <label htmlFor="home-search-domain" style={{ color: '#e2e8f0' }}>
                Search Domain
              </label>
              <select
                id="home-search-domain"
                className="select-control"
                value={searchTarget}
                onChange={(e) => setSearchTarget(e.target.value as RoutePath)}
                style={{ color: '#0f172a', background: '#ffffff' }}
              >
                <option value="/academics">Courses & Syllabi</option>
                <option value="/faculty">Faculty & Advisors</option>
                <option value="/research">Research & Patents</option>
                <option value="/library">Digital Library</option>
                <option value="/events">Events & Hackathons</option>
                <option value="/placements">Internships & Careers</option>
              </select>
            </div>

            <div className="field-group" style={{ maxWidth: '420px' }}>
              <label htmlFor="home-search-query" style={{ color: '#e2e8f0' }}>
                Keyword, Course Code, or Topic
              </label>
              <input
                id="home-search-query"
                type="search"
                className="input-control"
                placeholder="e.g., Quantum, Robotics, CRISPR, RISC-V..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ color: '#0f172a', background: '#ffffff' }}
              />
            </div>

            <button type="submit" className="btn btn-emerald">
              <IconSearch size={18} />
              <span>Search Campus</span>
            </button>
          </form>
        </search>

        <div className="row-wrap mt-3">
          <a
            href={buildHashHref('/admissions')}
            className="btn btn-primary"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/admissions');
            }}
          >
            Start Fall 2027 Application
          </a>
          <a
            href={buildHashHref('/portal')}
            className="btn"
            style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/portal');
            }}
          >
            Open Student Portal ({studyPlan.length} Courses, {bookings.length} Bookings)
          </a>
        </div>
      </section>

      <section aria-labelledby="telemetry-heading" className="mb-3">
        <h2 id="telemetry-heading" className="mb-2">
          Live Campus Telemetry & Ecosystem Scale
        </h2>
        <div className="grid-4">
          {TELEMETRY_CARDS.map((card) => (
            <article key={card.label} className="card card-interactive">
              <span className="text-sm muted">{card.label}</span>
              <div className="stat-value">{card.value}</div>
              <p className="text-sm muted" style={{ margin: 0 }}>
                {card.note}
              </p>
              <div>
                <a
                  href={buildHashHref(card.route)}
                  className="btn btn-sm"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(card.route);
                  }}
                >
                  Explore Module
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="quick-launch-heading" className="mb-3">
        <div className="between mb-2">
          <h2 id="quick-launch-heading" style={{ margin: 0 }}>
            Your Personal Workspace Snapshot
          </h2>
          <a
            href={buildHashHref('/portal')}
            className="btn btn-sm btn-primary"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/portal');
            }}
          >
            Manage in Portal
          </a>
        </div>
        <div className="grid-4">
          <div className="card">
            <span className="badge badge-brand">Study Plan</span>
            <div className="stat-value">{studyPlan.length}</div>
            <p className="text-sm muted" style={{ margin: 0 }}>
              Saved courses ({studyPlan.reduce((acc, c) => acc + c.credits, 0)} total credits)
            </p>
          </div>
          <div className="card">
            <span className="badge badge-emerald">Active Bookings</span>
            <div className="stat-value">{bookings.length}</div>
            <p className="text-sm muted" style={{ margin: 0 }}>
              Rooms, library pods, office hours & RSVPs
            </p>
          </div>
          <div className="card">
            <span className="badge badge-amber">Helpdesk Tickets</span>
            <div className="stat-value">{tickets.length}</div>
            <p className="text-sm muted" style={{ margin: 0 }}>
              Campus IT & smart facility requests
            </p>
          </div>
          <div className="card">
            <span className="badge">Admissions</span>
            <div className="stat-value">{applications.length}</div>
            <p className="text-sm muted" style={{ margin: 0 }}>
              Submitted program applications
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="schools-heading" className="mb-3">
        <div className="between mb-2">
          <h2 id="schools-heading" style={{ margin: 0 }}>
            16 Interdisciplinary Academic Schools
          </h2>
          <a
            href={buildHashHref('/departments')}
            className="btn btn-sm"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/departments');
            }}
          >
            View All 16 Schools
          </a>
        </div>
        <div className="grid-3">
          {DEPARTMENTS.slice(0, 6).map((dept) => (
            <article key={dept.id} className="card card-interactive">
              <div className="between">
                <span className="badge badge-brand">{dept.code}</span>
                <span className="text-sm muted">{dept.researchLabsCount} Labs</span>
              </div>
              <h3 style={{ margin: 0 }}>{dept.name}</h3>
              <p className="text-sm muted" style={{ margin: 0 }}>
                {dept.tagline}
              </p>
              <div className="row-wrap mt-1">
                <a
                  href={buildHashHref('/departments', dept.id)}
                  className="btn btn-sm btn-primary"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/departments', dept.id);
                  }}
                >
                  Open School Portal
                </a>
                <a
                  href={buildHashHref('/academics', undefined, { dept: dept.id })}
                  className="btn btn-sm"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/academics', undefined, { dept: dept.id });
                  }}
                >
                  Courses
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="operations-heading">
        <h2 id="operations-heading" className="mb-2">
          Real-World Campus Modules
        </h2>
        <div className="grid-3">
          <article className="card">
            <h3>Smart Hostels, Dining & Wellness</h3>
            <p className="text-sm muted" style={{ margin: 0 }}>
              Reserve eco-suites, track macro-balanced smart dining hall menus, and monitor electric campus shuttles.
            </p>
            <a
              href={buildHashHref('/campus-life')}
              className="btn btn-sm"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/campus-life');
              }}
            >
              Open Campus Life
            </a>
          </article>
          <article className="card">
            <h3>Internships, Fellowships & Placements</h3>
            <p className="text-sm muted" style={{ margin: 0 }}>
              Browse 1,800+ curated industry internships, global fellowships, and merit scholarships with one-click apply.
            </p>
            <a
              href={buildHashHref('/placements')}
              className="btn btn-sm"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/placements');
              }}
            >
              Explore Career Launchpad
            </a>
          </article>
          <article className="card">
            <h3>Alumni Mentors & Startup Incubator</h3>
            <p className="text-sm muted" style={{ margin: 0 }}>
              Connect with 1,800+ global alumni mentors and deep-tech startups spun out from university labs.
            </p>
            <a
              href={buildHashHref('/alumni')}
              className="btn btn-sm"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/alumni');
              }}
            >
              Visit Incubator Network
            </a>
          </article>
        </div>
      </section>
    </div>
  );
}
