import { useMemo, useState } from 'react';
import { DEPARTMENTS } from '../data/departments';
import { buildHashHref } from '../router/useHashRouter';
import type { RoutePath } from '../types/campus';

interface DepartmentsPageProps {
  selectedDeptId?: string;
  onNavigate: (path: RoutePath, subId?: string, query?: Record<string, string>) => void;
}

export function DepartmentsPage({ selectedDeptId, onNavigate }: DepartmentsPageProps) {
  const [schoolFilter, setSchoolFilter] = useState('ALL');

  const schools = useMemo(() => {
    const set = new Set(DEPARTMENTS.map((d) => d.school));
    return ['ALL', ...Array.from(set)];
  }, []);

  const activeDepartment = useMemo(
    () => (selectedDeptId ? DEPARTMENTS.find((d) => d.id === selectedDeptId) : undefined),
    [selectedDeptId]
  );

  const visibleDepartments = useMemo(() => {
    if (schoolFilter === 'ALL') return DEPARTMENTS;
    return DEPARTMENTS.filter((d) => d.school === schoolFilter);
  }, [schoolFilter]);

  if (activeDepartment) {
    return (
      <div>
        <nav aria-label="Breadcrumb" className="mb-2">
          <a
            href={buildHashHref('/departments')}
            className="btn btn-sm"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/departments');
            }}
          >
            ← Back to All 16 Schools
          </a>
        </nav>

        <section className="hero-banner" aria-labelledby="dept-heading">
          <span className="badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}>
            {activeDepartment.code} • {activeDepartment.school}
          </span>
          <h1 id="dept-heading" className="mt-2">
            {activeDepartment.name}
          </h1>
          <p className="hero-sub">{activeDepartment.description}</p>
          <div className="row-wrap mt-2">
            <a
              href={buildHashHref('/academics', undefined, { dept: activeDepartment.id })}
              className="btn btn-primary"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/academics', undefined, { dept: activeDepartment.id });
              }}
            >
              Browse Department Courses
            </a>
            <a
              href={buildHashHref('/faculty', undefined, { dept: activeDepartment.id })}
              className="btn"
              style={{ background: 'rgba(255,255,255,0.14)', color: '#fff' }}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/faculty', undefined, { dept: activeDepartment.id });
              }}
            >
              Meet Faculty Roster
            </a>
            <a
              href={buildHashHref('/research', undefined, { dept: activeDepartment.id })}
              className="btn"
              style={{ background: 'rgba(255,255,255,0.14)', color: '#fff' }}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/research', undefined, { dept: activeDepartment.id });
              }}
            >
              View Research Grants
            </a>
          </div>
        </section>

        <div className="grid-4 mb-3">
          <div className="card">
            <span className="text-sm muted">Dean / Chair</span>
            <strong>{activeDepartment.dean}</strong>
            <span className="text-sm muted">{activeDepartment.building}</span>
          </div>
          <div className="card">
            <span className="text-sm muted">Faculty & Fellows</span>
            <div className="stat-value">{activeDepartment.facultyCount}</div>
            <span className="text-sm muted">Est. {activeDepartment.establishedYear}</span>
          </div>
          <div className="card">
            <span className="text-sm muted">Enrolled Scholars</span>
            <div className="stat-value">{activeDepartment.studentCount.toLocaleString()}</div>
            <span className="text-sm muted">UG / PG / PhD</span>
          </div>
          <div className="card">
            <span className="text-sm muted">Active Labs</span>
            <div className="stat-value">{activeDepartment.researchLabsCount}</div>
            <span className="text-sm muted">{activeDepartment.accreditation}</span>
          </div>
        </div>

        <div className="grid-2">
          <article className="card">
            <h2>Flagship Degree Programs</h2>
            <ul>
              {activeDepartment.flagshipPrograms.map((prog) => (
                <li key={prog}>{prog}</li>
              ))}
            </ul>
            <a
              href={buildHashHref('/admissions')}
              className="btn btn-primary btn-sm"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/admissions');
              }}
            >
              Apply to {activeDepartment.code}
            </a>
          </article>

          <article className="card">
            <h2>Key Research Frontiers</h2>
            <div className="row-wrap">
              {activeDepartment.keyResearchAreas.map((area) => (
                <span key={area} className="badge badge-brand">
                  {area}
                </span>
              ))}
            </div>
            <p className="text-sm muted mt-2">
              {activeDepartment.tagline}
            </p>
          </article>
        </div>
      </div>
    );
  }

  return (
    <div>
      <header className="mb-3">
        <h1>Schools & Academic Departments</h1>
        <p className="muted">
          Explore all 16 interdisciplinary departments powering Aurelia Institute of Technology.
        </p>
      </header>

      <div className="filter-bar">
        <div className="field-group" style={{ maxWidth: '380px' }}>
          <label htmlFor="school-filter">Filter by Academic School</label>
          <select
            id="school-filter"
            className="select-control"
            value={schoolFilter}
            onChange={(e) => setSchoolFilter(e.target.value)}
          >
            {schools.map((s) => (
              <option key={s} value={s}>
                {s === 'ALL' ? 'All Academic Schools (16 Departments)' : s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid-3">
        {visibleDepartments.map((dept) => (
          <article key={dept.id} className="card card-interactive">
            <div className="between">
              <span className="badge badge-brand">{dept.code}</span>
              <span className="text-sm muted">{dept.building}</span>
            </div>
            <h2 style={{ fontSize: '1.15rem', margin: 0 }}>{dept.name}</h2>
            <p className="text-sm muted" style={{ margin: 0 }}>
              {dept.tagline}
            </p>
            <div className="text-sm muted">
              Dean: <strong>{dept.dean}</strong> • {dept.facultyCount} Faculty • {dept.researchLabsCount} Labs
            </div>
            <div className="row-wrap mt-1">
              <a
                href={buildHashHref('/departments', dept.id)}
                className="btn btn-sm btn-primary"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/departments', dept.id);
                }}
              >
                Department Microsite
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
    </div>
  );
}
