import { useMemo, useState, type FormEvent } from 'react';
import { DataTablePagination } from '../components/DataTablePagination';
import { ModalDialog } from '../components/ModalDialog';
import { useCampus } from '../context/CampusContext';
import { loadSmartRooms } from '../data/registry';
import { useDataset } from '../hooks/useDataset';
import type { SmartRoomRecord } from '../types/campus';

const PAGE_SIZE = 18;

export function SmartCampusPage() {
  const { data: rooms, loading, error } = useDataset(loadSmartRooms);
  const { addBooking } = useCampus();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | SmartRoomRecord['roomType']>('ALL');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [page, setPage] = useState(1);

  const [bookingRoom, setBookingRoom] = useState<SmartRoomRecord | null>(null);
  const [bookingSlot, setBookingSlot] = useState('Tomorrow 10:00 - 12:00');
  const [bookingPurpose, setBookingPurpose] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rooms.filter((r) => {
      if (typeFilter !== 'ALL' && r.roomType !== typeFilter) return false;
      if (availableOnly && !r.availableForBooking) return false;
      if (q) {
        const hay = `${r.roomCode} ${r.buildingName} ${r.roomType} ${r.avEquipment.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rooms, typeFilter, availableOnly, search]);

  const paged = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const avgSolar = useMemo(() => {
    if (rooms.length === 0) return 0;
    return Math.round(rooms.reduce((acc, r) => acc + r.solarSharePct, 0) / rooms.length);
  }, [rooms]);

  const handleBookRoom = (e: FormEvent) => {
    e.preventDefault();
    if (!bookingRoom || !bookingPurpose.trim()) return;
    addBooking({
      category: 'Smart Room',
      title: `${bookingRoom.roomCode} (${bookingRoom.buildingName})`,
      detail: `${bookingRoom.roomType} • Purpose: ${bookingPurpose.trim()}`,
      slot: bookingSlot,
    });
    setBookingRoom(null);
    setBookingPurpose('');
  };

  return (
    <div>
      <header className="mb-3">
        <h1>IoT Campus Digital Twin & Smart Room Telemetry</h1>
        <p className="muted">
          Monitor live occupancy, indoor air quality (CO2 ppm), solar microgrid share, and reserve across {rooms.length.toLocaleString()} smart spaces.
        </p>
      </header>

      <div className="grid-4 mb-3">
        <div className="card">
          <span className="text-sm muted">Monitored IoT Spaces</span>
          <div className="stat-value">{rooms.length.toLocaleString()}</div>
          <span className="text-sm muted">24 Smart Campus Buildings</span>
        </div>
        <div className="card">
          <span className="text-sm muted">Avg Solar Microgrid Share</span>
          <div className="stat-value">{avgSolar || 88}%</div>
          <span className="text-sm muted">Net-Zero 2028 Target</span>
        </div>
        <div className="card">
          <span className="text-sm muted">Bookable Now</span>
          <div className="stat-value">{rooms.filter((r) => r.availableForBooking).length.toLocaleString()}</div>
          <span className="text-sm muted">Instant QR Unlock</span>
        </div>
        <div className="card">
          <span className="text-sm muted">Grid Air Quality Status</span>
          <div className="stat-value">418 ppm</div>
          <span className="text-sm muted">ASHRAE Optimal Tier</span>
        </div>
      </div>

      <search>
        <form
          className="filter-bar"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
          }}
        >
          <div className="field-group">
            <label htmlFor="room-search">Search Room Code, Building, or Equipment</label>
            <input
              id="room-search"
              type="search"
              className="input-control"
              placeholder="e.g., Turing, Cleanroom, Laser, 4K"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="field-group" style={{ maxWidth: '250px' }}>
            <label htmlFor="room-type">Space Type</label>
            <select
              id="room-type"
              className="select-control"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as 'ALL' | SmartRoomRecord['roomType']);
                setPage(1);
              }}
            >
              <option value="ALL">All Space Types</option>
              <option value="Smart Lecture Hall">Smart Lecture Hall</option>
              <option value="Robotics & IoT Lab">Robotics & IoT Lab</option>
              <option value="Quantum Cleanroom">Quantum Cleanroom</option>
              <option value="Design Studio">Design Studio</option>
              <option value="Seminar Pod">Seminar Pod</option>
              <option value="Auditorium">Auditorium</option>
            </select>
          </div>

          <label className="choice-chip" htmlFor="room-avail-only">
            <input
              id="room-avail-only"
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => {
                setAvailableOnly(e.target.checked);
                setPage(1);
              }}
            />
            <span>Available for Booking Only</span>
          </label>
        </form>
      </search>

      {loading ? (
        <div className="card">
          <progress aria-label="Loading smart room telemetry" />
          <p className="muted">Syncing IoT room telemetry...</p>
        </div>
      ) : error ? (
        <div className="card" role="alert">
          {error}
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <caption>Live Campus Space Telemetry ({filtered.length.toLocaleString()} rooms)</caption>
              <thead>
                <tr>
                  <th scope="col">Room & Building</th>
                  <th scope="col">Type</th>
                  <th scope="col">Occupancy</th>
                  <th scope="col">Temp / CO2</th>
                  <th scope="col">Solar %</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((room) => (
                  <tr key={room.id}>
                    <td>
                      <strong>{room.roomCode}</strong>
                      <div className="text-sm muted">
                        {room.buildingName} • Floor {room.floor}
                      </div>
                    </td>
                    <td>
                      <div>{room.roomType}</div>
                      <div className="text-sm muted">{room.avEquipment.join(', ')}</div>
                    </td>
                    <td>
                      {room.currentOccupancy}/{room.capacity} seats
                    </td>
                    <td>
                      {room.temperatureC}°C • {room.co2Ppm} ppm
                    </td>
                    <td>
                      <span className="badge badge-emerald">{room.solarSharePct}% Solar</span>
                    </td>
                    <td>
                      {room.availableForBooking ? (
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => setBookingRoom(room)}
                        >
                          Reserve Space
                        </button>
                      ) : (
                        <span className="badge">In Session</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <DataTablePagination
            page={page}
            pageSize={PAGE_SIZE}
            totalItems={filtered.length}
            onPageChange={setPage}
            itemLabel="smart spaces"
          />
        </>
      )}

      <ModalDialog
        open={Boolean(bookingRoom)}
        title={bookingRoom ? `Reserve ${bookingRoom.roomCode} — ${bookingRoom.buildingName}` : 'Reserve Smart Space'}
        onClose={() => setBookingRoom(null)}
      >
        {bookingRoom ? (
          <form onSubmit={handleBookRoom} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p className="text-sm muted" style={{ margin: 0 }}>
              Capacity: {bookingRoom.capacity} • AV: {bookingRoom.avEquipment.join(', ')}
            </p>
            <div className="field-group">
              <label htmlFor="rm-slot">Time Slot</label>
              <select
                id="rm-slot"
                className="select-control"
                value={bookingSlot}
                onChange={(e) => setBookingSlot(e.target.value)}
              >
                <option value="Tomorrow 10:00 - 12:00">Tomorrow 10:00 - 12:00</option>
                <option value="Tomorrow 14:00 - 16:00">Tomorrow 14:00 - 16:00</option>
                <option value="Friday 09:00 - 11:00">Friday 09:00 - 11:00</option>
              </select>
            </div>
            <div className="field-group">
              <label htmlFor="rm-purpose">Event / Lab Session Purpose</label>
              <input
                id="rm-purpose"
                type="text"
                className="input-control"
                required
                value={bookingPurpose}
                onChange={(e) => setBookingPurpose(e.target.value)}
                placeholder="e.g., Capstone Robotics Demo Rehearsal"
              />
            </div>
            <div className="row-wrap" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setBookingRoom(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Confirm Room Booking
              </button>
            </div>
          </form>
        ) : null}
      </ModalDialog>
    </div>
  );
}
