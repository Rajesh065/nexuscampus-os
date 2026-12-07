import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { DataTablePagination } from '../components/DataTablePagination';
import { ModalDialog } from '../components/ModalDialog';
import { useCampus } from '../context/CampusContext';
import { DEPARTMENTS } from '../data/departments';
import { loadFaculty } from '../data/registry';
import { useDataset } from '../hooks/useDataset';
import type { FacultyRecord } from '../types/campus';

interface FacultyPageProps {
  initialQuery?: Record<string, string>;
}

const PAGE_SIZE = 15;

export function FacultyPage({ initialQuery }: FacultyPageProps) {
  const { data: faculty, loading, error } = useDataset(loadFaculty);
  const { addBooking } = useCampus();

  const [search, setSearch] = useState(initialQuery?.q ?? '');
  const [deptFilter, setDeptFilter] = useState(initialQuery?.dept ?? 'ALL');
  const [adviseesOnly, setAdviseesOnly] = useState(false);
  const [page, setPage] = useState(1);

  const [bookingTarget, setBookingTarget] = useState<FacultyRecord | null>(null);
  const [studentName, setStudentName] = useState('');
  const [topic, setTopic] = useState('');
  const [slotChoice, setSlotChoice] = useState('Tomorrow 14:00 - 14:30');

  useEffect(() => {
    if (initialQuery?.q !== undefined) setSearch(initialQuery.q);
    if (initialQuery?.dept !== undefined) setDeptFilter(initialQuery.dept);
    setPage(1);
  }, [initialQuery?.q, initialQuery?.dept]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faculty.filter((f) => {
      if (deptFilter !== 'ALL' && f.departmentId !== deptFilter) return false;
      if (adviseesOnly && !f.acceptingAdvisees) return false;
      if (q) {
        const hay = `${f.name} ${f.rank} ${f.departmentName} ${f.labName} ${f.specializations.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [faculty, deptFilter, adviseesOnly, search]);

  const paged = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const handleBookOfficeHours = (e: FormEvent) => {
    e.preventDefault();
    if (!bookingTarget || !studentName.trim() || !topic.trim()) return;
    addBooking({
      category: 'Office Hours',
      title: `Office Hours with ${bookingTarget.name}`,
      detail: `${bookingTarget.officeRoom} • Topic: ${topic.trim()} (Requested by ${studentName.trim()})`,
      slot: slotChoice,
    });
    setBookingTarget(null);
    setTopic('');
  };

  return (
    <div>
      <header className="mb-3">
        <h1>Faculty & Research Fellows Directory</h1>
        <p className="muted">
          Connect with {faculty.length.toLocaleString()} professors and research fellows, inspect lab portfolios, and reserve office hours.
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
            <label htmlFor="faculty-search">Search Name, Lab, or Research Area</label>
            <input
              id="faculty-search"
              type="search"
              className="input-control"
              placeholder="e.g., Robotics, Cryptography, Photonics"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="field-group">
            <label htmlFor="faculty-dept">Department</label>
            <select
              id="faculty-dept"
              className="select-control"
              value={deptFilter}
              onChange={(e) => {
                setDeptFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.code} — {d.name}
                </option>
              ))}
            </select>
          </div>

          <label className="choice-chip" htmlFor="advisee-toggle">
            <input
              id="advisee-toggle"
              type="checkbox"
              checked={adviseesOnly}
              onChange={(e) => {
                setAdviseesOnly(e.target.checked);
                setPage(1);
              }}
            />
            <span>Accepting Research Advisees</span>
          </label>
        </form>
      </search>

      {loading ? (
        <div className="card">
          <progress aria-label="Loading faculty directory" />
          <p className="muted">Loading faculty directory...</p>
        </div>
      ) : error ? (
        <div className="card" role="alert">
          {error}
        </div>
      ) : (
        <>
          <div className="grid-3">
            {paged.map((member) => (
              <article key={member.id} className="card">
                <div className="between">
                  <span className="badge badge-brand">{member.rank}</span>
                  {member.acceptingAdvisees ? (
                    <span className="badge badge-emerald">Open for Advisees</span>
                  ) : (
                    <span className="badge">Full Cohort</span>
                  )}
                </div>
                <h2 style={{ fontSize: '1.15rem', margin: 0 }}>{member.name}</h2>
                <div className="text-sm muted">
                  {member.departmentName} • <strong>{member.labName}</strong>
                </div>
                <p className="text-sm" style={{ margin: 0 }}>
                  {member.bio}
                </p>
                <div className="row-wrap">
                  {member.specializations.map((spec) => (
                    <span key={spec} className="badge">
                      {spec}
                    </span>
                  ))}
                </div>
                <div className="text-sm muted">
                  h-index: <strong>{member.hIndex}</strong> • Papers: <strong>{member.publicationsCount}</strong> • Office:{' '}
                  {member.officeRoom} ({member.officeHours})
                </div>
                <div className="row-wrap mt-1">
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => setBookingTarget(member)}
                  >
                    Book Office Hours
                  </button>
                  <a href={`mailto:${member.email}`} className="btn btn-sm">
                    Email
                  </a>
                </div>
              </article>
            ))}
          </div>

          <DataTablePagination
            page={page}
            pageSize={PAGE_SIZE}
            totalItems={filtered.length}
            onPageChange={setPage}
            itemLabel="faculty members"
          />
        </>
      )}

      <ModalDialog
        open={Boolean(bookingTarget)}
        title={bookingTarget ? `Book Office Hours — ${bookingTarget.name}` : 'Book Office Hours'}
        onClose={() => setBookingTarget(null)}
      >
        {bookingTarget ? (
          <form onSubmit={handleBookOfficeHours} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p className="text-sm muted" style={{ margin: 0 }}>
              Location: <strong>{bookingTarget.officeRoom}</strong> • Standard Hours: {bookingTarget.officeHours}
            </p>
            <div className="field-group">
              <label htmlFor="oh-student-name">Your Full Name</label>
              <input
                id="oh-student-name"
                type="text"
                className="input-control"
                required
                autoComplete="name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Enter your name"
              />
            </div>
            <div className="field-group">
              <label htmlFor="oh-slot">Preferred Slot</label>
              <select
                id="oh-slot"
                className="select-control"
                value={slotChoice}
                onChange={(e) => setSlotChoice(e.target.value)}
              >
                <option value="Tomorrow 14:00 - 14:30">Tomorrow 14:00 - 14:30</option>
                <option value="Thursday 10:30 - 11:00">Thursday 10:30 - 11:00</option>
                <option value="Friday 15:00 - 15:30">Friday 15:00 - 15:30</option>
              </select>
            </div>
            <div className="field-group">
              <label htmlFor="oh-topic">Discussion Topic / Research Proposal</label>
              <textarea
                id="oh-topic"
                className="textarea-control"
                rows={3}
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Briefly describe your thesis idea, course question, or lab interest"
              />
            </div>
            <div className="row-wrap" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setBookingTarget(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Confirm Reservation
              </button>
            </div>
          </form>
        ) : null}
      </ModalDialog>
    </div>
  );
}
