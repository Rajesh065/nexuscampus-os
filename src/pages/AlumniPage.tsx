import { useMemo, useState, type FormEvent } from 'react';
import { DataTablePagination } from '../components/DataTablePagination';
import { ModalDialog } from '../components/ModalDialog';
import { useCampus } from '../context/CampusContext';
import { loadAlumni } from '../data/registry';
import { useDataset } from '../hooks/useDataset';
import type { AlumniStartupRecord } from '../types/campus';

const PAGE_SIZE = 15;

export function AlumniPage() {
  const { data: records, loading, error } = useDataset(loadAlumni);
  const { addBooking } = useCampus();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | AlumniStartupRecord['recordType']>('ALL');
  const [page, setPage] = useState(1);

  const [mentorTarget, setMentorTarget] = useState<AlumniStartupRecord | null>(null);
  const [mentorNote, setMentorNote] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (typeFilter !== 'ALL' && r.recordType !== typeFilter) return false;
      if (q) {
        const hay = `${r.name} ${r.organizationOrSector} ${r.departmentName} ${r.city} ${r.mentorshipTopics.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [records, typeFilter, search]);

  const paged = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const handleRequestSession = (e: FormEvent) => {
    e.preventDefault();
    if (!mentorTarget || !mentorNote.trim()) return;
    addBooking({
      category: 'Mentor Session',
      title: `1:1 Session with ${mentorTarget.name}`,
      detail: `${mentorTarget.organizationOrSector} • Note: ${mentorNote.trim()}`,
      slot: 'Async Intro + 30m Video Call',
    });
    setMentorTarget(null);
    setMentorNote('');
  };

  return (
    <div>
      <header className="mb-3">
        <h1>Global Alumni Network & Deep-Tech Incubator</h1>
        <p className="muted">
          Connect with {records.length.toLocaleString()} alumni mentors and venture-backed startups founded at Aurelia Institute.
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
            <label htmlFor="al-search">Search Alumni, Startup, City, or Topic</label>
            <input
              id="al-search"
              type="search"
              className="input-control"
              placeholder="e.g., Seed Stage, Silicon, Robotics, Zurich"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="field-group" style={{ maxWidth: '250px' }}>
            <label htmlFor="al-type">Directory Filter</label>
            <select
              id="al-type"
              className="select-control"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as 'ALL' | AlumniStartupRecord['recordType']);
                setPage(1);
              }}
            >
              <option value="ALL">All Alumni & Startups</option>
              <option value="Alumni Mentor">Alumni Mentors</option>
              <option value="Campus Startup">Campus Spinout Startups</option>
            </select>
          </div>
        </form>
      </search>

      {loading ? (
        <div className="card">
          <progress aria-label="Loading alumni and incubator network" />
          <p className="muted">Loading alumni & incubator directory...</p>
        </div>
      ) : error ? (
        <div className="card" role="alert">
          {error}
        </div>
      ) : (
        <>
          <div className="grid-3">
            {paged.map((item) => (
              <article key={item.id} className="card">
                <div className="between">
                  <span className="badge badge-brand">{item.recordType}</span>
                  <span className="text-sm muted">Class of {item.cohortYear}</span>
                </div>
                <h2 style={{ fontSize: '1.12rem', margin: 0 }}>{item.name}</h2>
                <div className="text-sm muted">
                  <strong>{item.roleOrStage}</strong> • {item.organizationOrSector} ({item.city})
                </div>
                <p className="text-sm" style={{ margin: 0 }}>
                  {item.bio}
                </p>
                <div className="row-wrap">
                  {item.mentorshipTopics.map((topic) => (
                    <span key={topic} className="badge">
                      {topic}
                    </span>
                  ))}
                </div>
                <div>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => setMentorTarget(item)}
                  >
                    {item.recordType === 'Alumni Mentor' ? 'Request 1:1 Mentorship' : 'Connect with Founders'}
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
            itemLabel="alumni & startups"
          />
        </>
      )}

      <ModalDialog
        open={Boolean(mentorTarget)}
        title={mentorTarget ? `Connect with ${mentorTarget.name}` : 'Request Connection'}
        onClose={() => setMentorTarget(null)}
      >
        {mentorTarget ? (
          <form onSubmit={handleRequestSession} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p className="text-sm muted" style={{ margin: 0 }}>
              {mentorTarget.roleOrStage} at <strong>{mentorTarget.organizationOrSector}</strong> • {mentorTarget.city}
            </p>
            <div className="field-group">
              <label htmlFor="mentor-note">Your Intro & Questions</label>
              <textarea
                id="mentor-note"
                className="textarea-control"
                rows={3}
                required
                value={mentorNote}
                onChange={(e) => setMentorNote(e.target.value)}
                placeholder="Share what you are building or career guidance you are seeking..."
              />
            </div>
            <div className="row-wrap" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setMentorTarget(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Send Connection Request
              </button>
            </div>
          </form>
        ) : null}
      </ModalDialog>
    </div>
  );
}
