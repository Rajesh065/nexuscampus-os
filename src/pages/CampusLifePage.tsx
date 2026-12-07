import { useMemo, useState } from 'react';
import { DataTablePagination } from '../components/DataTablePagination';
import { useCampus } from '../context/CampusContext';
import { loadCampusLife } from '../data/registry';
import { useDataset } from '../hooks/useDataset';
import type { HostelDiningRecord } from '../types/campus';

const PAGE_SIZE = 15;

export function CampusLifePage() {
  const { data: items, loading, error } = useDataset(loadCampusLife);
  const { addBooking, mealPlanIds, toggleMealPlanItem } = useCampus();

  const [kindFilter, setKindFilter] = useState<'ALL' | HostelDiningRecord['kind']>('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (kindFilter !== 'ALL' && item.kind !== kindFilter) return false;
      if (q) {
        const hay = `${item.name} ${item.zone} ${item.details} ${item.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, kindFilter, search]);

  const paged = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const totalMealCalories = useMemo(() => {
    return items
      .filter((i) => i.kind === 'Dining Menu' && mealPlanIds.includes(i.id))
      .reduce((acc, i) => acc + i.capacityOrCalories, 0);
  }, [items, mealPlanIds]);

  return (
    <div>
      <header className="between mb-3" style={{ flexWrap: 'wrap' }}>
        <div>
          <h1>Smart Hostels, Dining & Campus Wellness</h1>
          <p className="muted" style={{ margin: 0 }}>
            Explore {items.length.toLocaleString()} residential eco-suites, nutrition-tracked dining menus, EV shuttles, and athletic facilities.
          </p>
        </div>
        <div className="card" style={{ padding: '0.75rem 1rem' }}>
          <span className="text-sm muted">Daily Meal Plan Tracker</span>
          <strong>
            {mealPlanIds.length} Dishes • {totalMealCalories.toLocaleString()} kcal
          </strong>
        </div>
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
            <label htmlFor="cl-search">Search Suites, Dishes, Shuttles, or Zones</label>
            <input
              id="cl-search"
              type="search"
              className="input-control"
              placeholder="e.g., Vegan, Quiet Suite, EV Shuttle, Pool"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="field-group" style={{ maxWidth: '250px' }}>
            <label htmlFor="cl-kind">Facility Category</label>
            <select
              id="cl-kind"
              className="select-control"
              value={kindFilter}
              onChange={(e) => {
                setKindFilter(e.target.value as 'ALL' | HostelDiningRecord['kind']);
                setPage(1);
              }}
            >
              <option value="ALL">All Campus Life Services</option>
              <option value="Hostel Suite">Hostel Suite</option>
              <option value="Dining Menu">Dining Menu</option>
              <option value="Shuttle Route">Shuttle Route</option>
              <option value="Wellness Facility">Wellness Facility</option>
            </select>
          </div>
        </form>
      </search>

      {loading ? (
        <div className="card">
          <progress aria-label="Loading campus life catalog" />
          <p className="muted">Loading residential & dining services...</p>
        </div>
      ) : error ? (
        <div className="card" role="alert">
          {error}
        </div>
      ) : (
        <>
          <div className="grid-3">
            {paged.map((item) => {
              const isMealSaved = mealPlanIds.includes(item.id);
              return (
                <article key={item.id} className="card">
                  <div className="between">
                    <span className="badge badge-brand">{item.kind}</span>
                    <span className="badge badge-emerald">{item.status}</span>
                  </div>
                  <h2 style={{ fontSize: '1.12rem', margin: 0 }}>{item.name}</h2>
                  <div className="text-sm muted">
                    Zone: <strong>{item.zone}</strong> • {item.metricLabel}: <strong>{item.capacityOrCalories}</strong>
                  </div>
                  <p className="text-sm" style={{ margin: 0 }}>
                    {item.details}
                  </p>
                  <div className="row-wrap">
                    {item.tags.map((tag) => (
                      <span key={tag} className="badge">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="between mt-1">
                    <strong className="text-sm">{item.pricePerTermOrPrep}</strong>
                    {item.kind === 'Dining Menu' ? (
                      <button
                        type="button"
                        className={`btn btn-sm ${isMealSaved ? '' : 'btn-primary'}`}
                        onClick={() => toggleMealPlanItem(item.id, item.name)}
                      >
                        {isMealSaved ? 'Remove Meal' : '+ Meal Plan'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() =>
                          addBooking({
                            category: 'Hostel Room',
                            title: item.name,
                            detail: `${item.kind} — ${item.zone} (${item.pricePerTermOrPrep})`,
                            slot: 'Fall 2027 Allocation / Active Pass',
                          })
                        }
                      >
                        {item.kind === 'Hostel Suite' ? 'Request Suite' : 'Book Pass'}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <DataTablePagination
            page={page}
            pageSize={PAGE_SIZE}
            totalItems={filtered.length}
            onPageChange={setPage}
            itemLabel="campus life items"
          />
        </>
      )}
    </div>
  );
}
