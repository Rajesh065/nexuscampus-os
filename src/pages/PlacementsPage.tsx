import { useMemo, useState, type FormEvent } from 'react';
import { DataTablePagination } from '../components/DataTablePagination';
import { ModalDialog } from '../components/ModalDialog';
import { useCampus } from '../context/CampusContext';
import { loadPlacements } from '../data/registry';
import { useDataset } from '../hooks/useDataset';
import type { PlacementOpportunityRecord } from '../types/campus';

const PAGE_SIZE = 15;

export function PlacementsPage() {
  const { data: opportunities, loading, error } = useDataset(loadPlacements);
  const { addBooking } = useCampus();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | PlacementOpportunityRecord['opportunityType']>('ALL');
  const [page, setPage] = useState(1);

  const [applyTarget, setApplyTarget] = useState<PlacementOpportunityRecord | null>(null);
  const [candidateEmail, setCandidateEmail] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return opportunities.filter((o) => {
      if (typeFilter !== 'ALL' && o.opportunityType !== typeFilter) return false;
      if (q) {
        const hay = `${o.company} ${o.roleTitle} ${o.departmentFocus} ${o.skills.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [opportunities, typeFilter, search]);

  const paged = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const handleApply = (e: FormEvent) => {
    e.preventDefault();
    if (!applyTarget || !candidateEmail.trim()) return;
    addBooking({
      category: 'Placement Application',
      title: `${applyTarget.company} — ${applyTarget.roleTitle}`,
      detail: `${applyTarget.opportunityType} • Applicant: ${candidateEmail.trim()}`,
      slot: `Deadline: ${applyTarget.deadline}`,
    });
    setApplyTarget(null);
    setPortfolioUrl('');
  };

  return (
    <div>
      <header className="mb-3">
        <h1>Internships, Scholarships & Career Launchpad</h1>
        <p className="muted">
          Explore {opportunities.length.toLocaleString()} verified internships, research fellowships, merit scholarships, and full-time industry roles.
        </p>
      </header>

      <search>
        <form
          className="filter-bar"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
          }}
        >
          <div className="field-group">
            <label htmlFor="pl-search">Search Company, Role, or Skill</label>
            <input
              id="pl-search"
              type="search"
              className="input-control"
              placeholder="e.g., Robotics, CUDA, Quantum, Fellowship"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="field-group" style={{ maxWidth: '260px' }}>
            <label htmlFor="pl-type">Opportunity Type</label>
            <select
              id="pl-type"
              className="select-control"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as 'ALL' | PlacementOpportunityRecord['opportunityType']);
                setPage(1);
              }}
            >
              <option value="ALL">All Types</option>
              <option value="Summer Internship">Summer Internship</option>
              <option value="Full-Time Role">Full-Time Role</option>
              <option value="Research Fellowship">Research Fellowship</option>
              <option value="Merit Scholarship">Merit Scholarship</option>
            </select>
          </div>
        </form>
      </search>

      {loading ? (
        <div className="card">
          <progress aria-label="Loading career opportunities" />
          <p className="muted">Loading placement & fellowship board...</p>
        </div>
      ) : error ? (
        <div className="card" role="alert">
          {error}
        </div>
      ) : (
        <>
          <div className="grid-3">
            {paged.map((opp) => (
              <article key={opp.id} className="card">
                <div className="between">
                  <span className="badge badge-brand">{opp.opportunityType}</span>
                  <span className="badge badge-emerald">Min CGPA {opp.minCgpa.toFixed(1)}</span>
                </div>
                <h2 style={{ fontSize: '1.12rem', margin: 0 }}>{opp.roleTitle}</h2>
                <div className="text-sm muted">
                  <strong>{opp.company}</strong> • {opp.location}
                </div>
                <p className="text-sm" style={{ margin: 0 }}>
                  {opp.summary}
                </p>
                <div className="row-wrap">
                  {opp.skills.map((skill) => (
                    <span key={skill} className="badge">
                      {skill}
                    </span>
                  ))}
                </div>
                <div className="between mt-1">
                  <div className="text-sm">
                    <strong>{opp.compensation}</strong>
                    <div className="muted">Due {opp.deadline}</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => setApplyTarget(opp)}
                  >
                    Apply Now
                  </button>
                </div>
              </article>
            ))}
          </div>

          <DataTablePagination
            page={page}
            pageSize={PAGE_SIZE}
            totalItems={filtered.length}
            onPageChange={setPage}
            itemLabel="opportunities"
          />
        </>
      )}

      <ModalDialog
        open={Boolean(applyTarget)}
        title={applyTarget ? `Apply: ${applyTarget.roleTitle} at ${applyTarget.company}` : 'Submit Application'}
        onClose={() => setApplyTarget(null)}
      >
        {applyTarget ? (
          <form onSubmit={handleApply} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p className="text-sm muted" style={{ margin: 0 }}>
              {applyTarget.opportunityType} • {applyTarget.compensation} • Focus: {applyTarget.departmentFocus}
            </p>
            <div className="field-group">
              <label htmlFor="pl-email">Campus Email</label>
              <input
                id="pl-email"
                type="email"
                className="input-control"
                required
                autoComplete="email"
                value={candidateEmail}
                onChange={(e) => setCandidateEmail(e.target.value)}
                placeholder="scholar@aurelia.edu"
              />
            </div>
            <div className="field-group">
              <label htmlFor="pl-url">GitHub / Research Portfolio Link</label>
              <input
                id="pl-url"
                type="url"
                className="input-control"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://github.com/username"
              />
            </div>
            <div className="row-wrap" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setApplyTarget(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Submit Campus Profile
              </button>
            </div>
          </form>
        ) : null}
      </ModalDialog>
    </div>
  );
}
