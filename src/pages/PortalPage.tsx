import { useMemo, useState, type FormEvent, type KeyboardEvent } from 'react';
import { DataTablePagination } from '../components/DataTablePagination';
import { useCampus } from '../context/CampusContext';
import { loadTimetables } from '../data/registry';
import { useDataset } from '../hooks/useDataset';
import { buildHashHref } from '../router/useHashRouter';
import type { HelpdeskTicket, RoutePath } from '../types/campus';

interface PortalPageProps {
  onNavigate: (path: RoutePath, subId?: string, query?: Record<string, string>) => void;
}

type PortalTab = 'study-plan' | 'timetables' | 'bookings' | 'helpdesk';

const TABS: readonly { id: PortalTab; label: string }[] = [
  { id: 'study-plan', label: 'My Study Plan & GPA' },
  { id: 'timetables', label: 'Timetable & Exam Seat Finder' },
  { id: 'bookings', label: 'Reservations & RSVPs' },
  { id: 'helpdesk', label: 'IT & Smart Facility Helpdesk' },
];

const GRADE_POINTS: Record<string, number> = {
  'A+': 4.0,
  A: 4.0,
  'A-': 3.7,
  'B+': 3.3,
  B: 3.0,
  'B-': 2.7,
};

const TIMETABLE_PAGE_SIZE = 15;

export function PortalPage({ onNavigate }: PortalPageProps) {
  const { studyPlan, removeFromStudyPlan, bookings, removeBooking, tickets, addTicket, advanceTicketStatus } = useCampus();
  const { data: timetables, loading: ttLoading } = useDataset(loadTimetables);

  const [activeTab, setActiveTab] = useState<PortalTab>('study-plan');
  const [gradesByCourse, setGradesByCourse] = useState<Record<string, string>>({});

  // Timetable search
  const [ttSearch, setTtSearch] = useState('');
  const [ttDay, setTtDay] = useState<'ALL' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday'>('ALL');
  const [ttPage, setTtPage] = useState(1);

  // Helpdesk form
  const [ticketCategory, setTicketCategory] = useState<HelpdeskTicket['category']>('Smart Classroom AV');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketLocation, setTicketLocation] = useState('');
  const [ticketPriority, setTicketPriority] = useState<HelpdeskTicket['priority']>('Standard');

  const projectedGpa = useMemo(() => {
    if (studyPlan.length === 0) return '0.00';
    let totalPoints = 0;
    let totalCredits = 0;
    for (const c of studyPlan) {
      const grade = gradesByCourse[c.id] ?? 'A';
      totalPoints += (GRADE_POINTS[grade] ?? 4.0) * c.credits;
      totalCredits += c.credits;
    }
    return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00';
  }, [studyPlan, gradesByCourse]);

  const filteredTimetables = useMemo(() => {
    const q = ttSearch.trim().toLowerCase();
    return timetables.filter((slot) => {
      if (ttDay !== 'ALL' && slot.day !== ttDay) return false;
      if (q) {
        const hay = `${slot.courseCode} ${slot.courseTitle} ${slot.buildingRoom} ${slot.examHall}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [timetables, ttDay, ttSearch]);

  const pagedTimetables = useMemo(() => {
    const start = (ttPage - 1) * TIMETABLE_PAGE_SIZE;
    return filteredTimetables.slice(start, start + TIMETABLE_PAGE_SIZE);
  }, [filteredTimetables, ttPage]);

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowRight') {
      const next = TABS[(idx + 1) % TABS.length];
      setActiveTab(next.id);
      document.getElementById(`tab-${next.id}`)?.focus();
    } else if (e.key === 'ArrowLeft') {
      const prev = TABS[(idx - 1 + TABS.length) % TABS.length];
      setActiveTab(prev.id);
      document.getElementById(`tab-${prev.id}`)?.focus();
    }
  };

  const handleCreateTicket = (e: FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketLocation.trim()) return;
    addTicket({
      category: ticketCategory,
      subject: ticketSubject.trim(),
      location: ticketLocation.trim(),
      priority: ticketPriority,
    });
    setTicketSubject('');
    setTicketLocation('');
  };

  return (
    <div>
      <header className="mb-3">
        <h1>Unified Student & Faculty Portal</h1>
        <p className="muted">
          Manage your active Study Plan, simulate projected GPA, check exam hall seat assignments, track bookings, and submit facility tickets.
        </p>
      </header>

      <div className="tablist" role="tablist" aria-label="Portal Sections">
        {TABS.map((tab, idx) => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            type="button"
            role="tab"
            className="btn tab-btn"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            onClick={() => setActiveTab(tab.id)}
            onKeyDown={(e) => handleTabKeyDown(e, idx)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'study-plan' ? (
        <section id="panel-study-plan" role="tabpanel" aria-labelledby="tab-study-plan">
          <div className="grid-3 mb-3">
            <div className="card">
              <span className="text-sm muted">Enrolled Courses</span>
              <div className="stat-value">{studyPlan.length}</div>
            </div>
            <div className="card">
              <span className="text-sm muted">Total Credits</span>
              <div className="stat-value">{studyPlan.reduce((sum, c) => sum + c.credits, 0)}</div>
            </div>
            <div className="card">
              <span className="text-sm muted">Simulated Term GPA</span>
              <div className="stat-value">{projectedGpa}</div>
            </div>
          </div>

          {studyPlan.length === 0 ? (
            <div className="card">
              <p style={{ margin: 0 }}>
                Your Study Plan is currently empty. Add courses from the Academic Course Catalog to check schedules and simulate your GPA.
              </p>
              <div>
                <a
                  href={buildHashHref('/academics')}
                  className="btn btn-primary btn-sm"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/academics');
                  }}
                >
                  Browse 3,200+ Courses
                </a>
              </div>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <caption>Saved Study Plan & GPA Simulator</caption>
                <thead>
                  <tr>
                    <th scope="col">Course</th>
                    <th scope="col">Credits</th>
                    <th scope="col">Schedule & Room</th>
                    <th scope="col">Target Grade</th>
                    <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {studyPlan.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.code}</strong> — {c.title}
                        <div className="text-sm muted">{c.departmentName}</div>
                      </td>
                      <td>{c.credits}</td>
                      <td>
                        {c.scheduleSlot} ({c.roomCode})
                      </td>
                      <td>
                        <label htmlFor={`grade-${c.id}`} className="visually-hidden">
                          Target grade for {c.code}
                        </label>
                        <select
                          id={`grade-${c.id}`}
                          className="select-control"
                          style={{ minWidth: '90px' }}
                          value={gradesByCourse[c.id] ?? 'A'}
                          onChange={(e) =>
                            setGradesByCourse((prev) => ({ ...prev, [c.id]: e.target.value }))
                          }
                        >
                          {Object.keys(GRADE_POINTS).map((g) => (
                            <option key={g} value={g}>
                              {g} ({GRADE_POINTS[g].toFixed(1)})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => removeFromStudyPlan(c.id)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : null}

      {activeTab === 'timetables' ? (
        <section id="panel-timetables" role="tabpanel" aria-labelledby="tab-timetables">
          <search>
            <form
              className="filter-bar"
              onSubmit={(e) => {
                e.preventDefault();
                setTtPage(1);
              }}
            >
              <div className="field-group">
                <label htmlFor="tt-search">Find Course Code, Room, or Exam Hall</label>
                <input
                  id="tt-search"
                  type="search"
                  className="input-control"
                  placeholder="e.g., CSAI, Exam Hall B, Turing"
                  value={ttSearch}
                  onChange={(e) => {
                    setTtSearch(e.target.value);
                    setTtPage(1);
                  }}
                />
              </div>

              <div className="field-group" style={{ maxWidth: '220px' }}>
                <label htmlFor="tt-day">Day of Week</label>
                <select
                  id="tt-day"
                  className="select-control"
                  value={ttDay}
                  onChange={(e) => {
                    setTtDay(e.target.value as typeof ttDay);
                    setTtPage(1);
                  }}
                >
                  <option value="ALL">All Weekdays</option>
                  <option value="Monday">Monday</option>
                  <option value="Tuesday">Tuesday</option>
                  <option value="Wednesday">Wednesday</option>
                  <option value="Thursday">Thursday</option>
                  <option value="Friday">Friday</option>
                </select>
              </div>
            </form>
          </search>

          {ttLoading ? (
            <div className="card">
              <progress aria-label="Loading timetables" />
              <p className="muted">Loading {3600} timetable & exam seat slots...</p>
            </div>
          ) : (
            <>
              <div className="table-wrap">
                <table className="data-table">
                  <caption>Master Class Timetable & Exam Seat Matrix ({filteredTimetables.length.toLocaleString()} entries)</caption>
                  <thead>
                    <tr>
                      <th scope="col">Course</th>
                      <th scope="col">Day & Time</th>
                      <th scope="col">Lecture Room</th>
                      <th scope="col">Exam Hall & Date</th>
                      <th scope="col">Module Summary</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedTimetables.map((slot) => (
                      <tr key={slot.id}>
                        <td>
                          <strong>{slot.courseCode}</strong>
                          <div className="text-sm muted">{slot.courseTitle}</div>
                        </td>
                        <td>
                          {slot.day}
                          <div className="text-sm muted">{slot.timeRange}</div>
                        </td>
                        <td>{slot.buildingRoom}</td>
                        <td>
                          <strong>{slot.examHall}</strong> ({slot.examSeatPrefix})
                          <div className="text-sm muted">{slot.examDate}</div>
                        </td>
                        <td className="text-sm">{slot.moduleSummary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <DataTablePagination
                page={ttPage}
                pageSize={TIMETABLE_PAGE_SIZE}
                totalItems={filteredTimetables.length}
                onPageChange={setTtPage}
                itemLabel="schedule entries"
              />
            </>
          )}
        </section>
      ) : null}

      {activeTab === 'bookings' ? (
        <section id="panel-bookings" role="tabpanel" aria-labelledby="tab-bookings">
          {bookings.length === 0 ? (
            <div className="card">
              <p style={{ margin: 0 }}>No active bookings yet. Reserve a smart room, library pod, or office hours from any module.</p>
            </div>
          ) : (
            <div className="grid-2">
              {bookings.map((bk) => (
                <article key={bk.id} className="card">
                  <div className="between">
                    <span className="badge badge-brand">{bk.category}</span>
                    <span className="badge badge-emerald">{bk.confirmationCode}</span>
                  </div>
                  <h2 style={{ fontSize: '1.1rem', margin: 0 }}>{bk.title}</h2>
                  <p className="text-sm muted" style={{ margin: 0 }}>
                    {bk.detail}
                  </p>
                  <div className="between">
                    <span className="text-sm">Slot: {bk.slot}</span>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => removeBooking(bk.id)}
                    >
                      Cancel Reservation
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {activeTab === 'helpdesk' ? (
        <section id="panel-helpdesk" role="tabpanel" aria-labelledby="tab-helpdesk" className="grid-2">
          <form className="card" onSubmit={handleCreateTicket}>
            <h2>Submit Campus Operations Ticket</h2>
            <div className="field-group">
              <label htmlFor="tkt-cat">Issue Category</label>
              <select
                id="tkt-cat"
                className="select-control"
                value={ticketCategory}
                onChange={(e) => setTicketCategory(e.target.value as HelpdeskTicket['category'])}
              >
                <option value="Smart Classroom AV">Smart Classroom AV</option>
                <option value="Campus Wi-Fi 7">Campus Wi-Fi 7</option>
                <option value="Hostel Maintenance">Hostel Maintenance</option>
                <option value="Academic Portal">Academic Portal</option>
                <option value="Lab Safety">Lab Safety</option>
              </select>
            </div>
            <div className="field-group">
              <label htmlFor="tkt-subj">Subject</label>
              <input
                id="tkt-subj"
                type="text"
                className="input-control"
                required
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                placeholder="e.g., Projector calibration needed"
              />
            </div>
            <div className="field-group">
              <label htmlFor="tkt-loc">Building & Room Location</label>
              <input
                id="tkt-loc"
                type="text"
                className="input-control"
                required
                value={ticketLocation}
                onChange={(e) => setTicketLocation(e.target.value)}
                placeholder="e.g., Dirac Quantum Center 302"
              />
            </div>
            <div className="field-group">
              <label htmlFor="tkt-prio">Priority</label>
              <select
                id="tkt-prio"
                className="select-control"
                value={ticketPriority}
                onChange={(e) => setTicketPriority(e.target.value as HelpdeskTicket['priority'])}
              >
                <option value="Standard">Standard</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary">
              Dispatch Helpdesk Ticket
            </button>
          </form>

          <div className="card">
            <h2>Active Campus Tickets ({tickets.length})</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {tickets.map((t) => (
                <article key={t.id} style={{ border: '1px solid var(--border-subtle)', borderRadius: '0.5rem', padding: '0.85rem' }}>
                  <div className="between">
                    <strong>{t.id} • {t.category}</strong>
                    <span className={t.status === 'Resolved' ? 'badge badge-emerald' : 'badge badge-amber'}>
                      {t.status}
                    </span>
                  </div>
                  <p className="text-sm" style={{ margin: '0.35rem 0' }}>{t.subject}</p>
                  <div className="between text-sm muted">
                    <span>{t.location} ({t.priority})</span>
                    {t.status !== 'Resolved' ? (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => advanceTicketStatus(t.id)}
                      >
                        Advance Status
                      </button>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
