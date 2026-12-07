import { DEPARTMENTS } from '../data/departments';
import { buildHashHref } from '../router/useHashRouter';
import type { RoutePath } from '../types/campus';

interface AboutPageProps {
  onNavigate: (path: RoutePath) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div>
      <header className="mb-3">
        <h1>Campus Governance, Accessibility & System Architecture</h1>
        <p className="muted">
          NexusCampus OS unifies academic catalogs, smart-campus IoT digital twins, and student services using modern web platform standards.
        </p>
      </header>

      <div className="grid-2 mb-3">
        <article className="card">
          <h2>Modern Web Platform Stack</h2>
          <ul>
            <li><strong>React 19 + TypeScript 5.8 (Strict)</strong> for strongly-typed modular state and UI composition.</li>
            <li><strong>Vite 6 ESBuild/Rollup Code-Splitting</strong> with lazy-loaded domain batch chunks for rapid initial rendering.</li>
            <li><strong>Native HTML5 Semantics</strong>: <code>&lt;dialog&gt;</code> modals with <code>overscroll-behavior: contain</code>, native <code>popover</code> hubs, exclusive <code>&lt;details name&gt;</code> accordions, and <code>&lt;search&gt;</code> landmarks.</li>
            <li><strong>Modern Layered CSS</strong>: <code>@layer</code> cascade control, CSS custom properties, dark/light theming, and <code>:has()</code> interactive states.</li>
          </ul>
        </article>

        <article className="card">
          <h2>Indexed Campus Dataset Footprint</h2>
          <ul>
            <li><strong>16 Academic Schools</strong> with dedicated department microsites</li>
            <li><strong>4,200+ Accredited Courses</strong> with multi-week syllabi</li>
            <li><strong>1,800+ Faculty & Fellows</strong> with live office-hour booking</li>
            <li><strong>2,800+ Funded Research Grants</strong> & open datasets</li>
            <li><strong>4,800+ Smart Library Volumes</strong> with BibTeX export</li>
            <li><strong>1,800+ Smart IoT Rooms</strong>, <strong>1,800+ Campus Life Services</strong>, <strong>1,800+ Events</strong>, <strong>1,800+ Careers</strong>, <strong>1,800+ Alumni</strong>, and <strong>7,200+ Timetable Slots</strong></li>
          </ul>
        </article>
      </div>

      <section className="card" aria-labelledby="quick-links-arch">
        <h2 id="quick-links-arch">Quick Verification Links across All {DEPARTMENTS.length} Schools</h2>
        <div className="row-wrap">
          <a href={buildHashHref('/academics')} className="btn btn-sm btn-primary" onClick={(e) => { e.preventDefault(); onNavigate('/academics'); }}>Courses</a>
          <a href={buildHashHref('/departments')} className="btn btn-sm" onClick={(e) => { e.preventDefault(); onNavigate('/departments'); }}>Schools</a>
          <a href={buildHashHref('/faculty')} className="btn btn-sm" onClick={(e) => { e.preventDefault(); onNavigate('/faculty'); }}>Faculty</a>
          <a href={buildHashHref('/research')} className="btn btn-sm" onClick={(e) => { e.preventDefault(); onNavigate('/research'); }}>Research</a>
          <a href={buildHashHref('/library')} className="btn btn-sm" onClick={(e) => { e.preventDefault(); onNavigate('/library'); }}>Library</a>
          <a href={buildHashHref('/campus-life')} className="btn btn-sm" onClick={(e) => { e.preventDefault(); onNavigate('/campus-life'); }}>Campus Life</a>
          <a href={buildHashHref('/smart-campus')} className="btn btn-sm" onClick={(e) => { e.preventDefault(); onNavigate('/smart-campus'); }}>Digital Twin</a>
          <a href={buildHashHref('/events')} className="btn btn-sm" onClick={(e) => { e.preventDefault(); onNavigate('/events'); }}>Events</a>
          <a href={buildHashHref('/admissions')} className="btn btn-sm" onClick={(e) => { e.preventDefault(); onNavigate('/admissions'); }}>Admissions</a>
          <a href={buildHashHref('/placements')} className="btn btn-sm" onClick={(e) => { e.preventDefault(); onNavigate('/placements'); }}>Placements</a>
          <a href={buildHashHref('/alumni')} className="btn btn-sm" onClick={(e) => { e.preventDefault(); onNavigate('/alumni'); }}>Alumni</a>
          <a href={buildHashHref('/portal')} className="btn btn-sm" onClick={(e) => { e.preventDefault(); onNavigate('/portal'); }}>Portal</a>
        </div>
      </section>
    </div>
  );
}
