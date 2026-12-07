import { useMemo, useState, type FormEvent } from 'react';
import { DataTablePagination } from '../components/DataTablePagination';
import { ModalDialog } from '../components/ModalDialog';
import { useCampus } from '../context/CampusContext';
import { loadEvents } from '../data/registry';
import { useDataset } from '../hooks/useDataset';
import type { CampusEventRecord } from '../types/campus';

const PAGE_SIZE = 15;

export function EventsPage() {
  const { data: events, loading, error } = useDataset(loadEvents);
  const { addBooking } = useCampus();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'ALL' | CampusEventRecord['category']>('ALL');
  const [page, setPage] = useState(1);

  const [rsvpEvent, setRsvpEvent] = useState<CampusEventRecord | null>(null);
  const [attendeeName, setAttendeeName] = useState('');
  const [teamName, setTeamName] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (catFilter !== 'ALL' && ev.category !== catFilter) return false;
      if (q) {
        const hay = `${ev.title} ${ev.organizer} ${ev.venue} ${ev.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [events, catFilter, search]);

  const paged = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const handleRsvp = (e: FormEvent) => {
    e.preventDefault();
    if (!rsvpEvent || !attendeeName.trim()) return;
    addBooking({
      category: 'Event RSVP',
      title: rsvpEvent.title,
      detail: `${rsvpEvent.venue} • Attendee: ${attendeeName.trim()}${teamName.trim() ? ` (Team: ${teamName.trim()})` : ''}`,
      slot: `${rsvpEvent.dateLabel} • ${rsvpEvent.timeSlot}`,
    });
    setRsvpEvent(null);
    setTeamName('');
  };

  return (
    <div>
      <header className="mb-3">
        <h1>Campus Events, Hackathons & Student Clubs</h1>
        <p className="muted">
          Register for {events.length.toLocaleString()} upcoming hackathons, IEEE seminars, startup pitch nights, and cultural festivals.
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
            <label htmlFor="ev-search">Search Events, Clubs, or Venues</label>
            <input
              id="ev-search"
              type="search"
              className="input-control"
              placeholder="e.g., Hackathon, Quantum, Pitch, Auditorium"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="field-group" style={{ maxWidth: '250px' }}>
            <label htmlFor="ev-cat">Category</label>
            <select
              id="ev-cat"
              className="select-control"
              value={catFilter}
              onChange={(e) => {
                setCatFilter(e.target.value as 'ALL' | CampusEventRecord['category']);
                setPage(1);
              }}
            >
              <option value="ALL">All Event Categories</option>
              <option value="AI Hackathon">AI Hackathon</option>
              <option value="Technical Symposium">Technical Symposium</option>
              <option value="Startup Pitch">Startup Pitch</option>
              <option value="Workshop">Workshop</option>
              <option value="Cultural Fest">Cultural Fest</option>
              <option value="Sports Championship">Sports Championship</option>
            </select>
          </div>
        </form>
      </search>

      {loading ? (
        <div className="card">
          <progress aria-label="Loading events calendar" />
          <p className="muted">Loading campus events calendar...</p>
        </div>
      ) : error ? (
        <div className="card" role="alert">
          {error}
        </div>
      ) : (
        <>
          <div className="grid-3">
            {paged.map((ev) => (
              <article key={ev.id} className="card">
                <div className="between">
                  <span className="badge badge-brand">{ev.category}</span>
                  <span className="badge badge-emerald">{ev.seatsRemaining} seats left</span>
                </div>
                <h2 style={{ fontSize: '1.12rem', margin: 0 }}>{ev.title}</h2>
                <div className="text-sm muted">
                  <strong>{ev.dateLabel}</strong> • {ev.timeSlot}
                  <br />
                  Venue: {ev.venue} • Host: {ev.organizer}
                </div>
                <p className="text-sm" style={{ margin: 0 }}>
                  {ev.description}
                </p>
                <div className="between mt-1">
                  <span className="text-sm muted">Pass: {ev.registrationFee}</span>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => setRsvpEvent(ev)}
                  >
                    RSVP / Register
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
            itemLabel="campus events"
          />
        </>
      )}

      <ModalDialog
        open={Boolean(rsvpEvent)}
        title={rsvpEvent ? `RSVP — ${rsvpEvent.title}` : 'Event Registration'}
        onClose={() => setRsvpEvent(null)}
      >
        {rsvpEvent ? (
          <form onSubmit={handleRsvp} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p className="text-sm muted" style={{ margin: 0 }}>
              {rsvpEvent.dateLabel} ({rsvpEvent.timeSlot}) at <strong>{rsvpEvent.venue}</strong>
            </p>
            <div className="field-group">
              <label htmlFor="rsvp-name">Participant Name</label>
              <input
                id="rsvp-name"
                type="text"
                className="input-control"
                required
                autoComplete="name"
                value={attendeeName}
                onChange={(e) => setAttendeeName(e.target.value)}
                placeholder="Enter your full name"
              />
            </div>
            <div className="field-group">
              <label htmlFor="rsvp-team">Team / Club Name (Optional)</label>
              <input
                id="rsvp-team"
                type="text"
                className="input-control"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="e.g., Quantum Builders"
              />
            </div>
            <div className="row-wrap" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setRsvpEvent(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Confirm RSVP Pass
              </button>
            </div>
          </form>
        ) : null}
      </ModalDialog>
    </div>
  );
}
