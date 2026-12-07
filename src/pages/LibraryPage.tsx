import { useMemo, useState, type FormEvent } from 'react';
import { DataTablePagination } from '../components/DataTablePagination';
import { ModalDialog } from '../components/ModalDialog';
import { useCampus } from '../context/CampusContext';
import { loadLibrary } from '../data/registry';
import { useDataset } from '../hooks/useDataset';
import type { LibraryResourceRecord } from '../types/campus';

const PAGE_SIZE = 18;

export function LibraryPage() {
  const { data: resources, loading, error } = useDataset(loadLibrary);
  const { addBooking, notify } = useCampus();

  const [search, setSearch] = useState('');
  const [formatFilter, setFormatFilter] = useState<'ALL' | LibraryResourceRecord['format']>('ALL');
  const [page, setPage] = useState(1);

  const [podModalOpen, setPodModalOpen] = useState(false);
  const [podZone, setPodZone] = useState('Acoustic Silent Pod — Level 3');
  const [podSlot, setPodSlot] = useState('Today 17:00 - 19:00');
  const [citationItem, setCitationItem] = useState<LibraryResourceRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return resources.filter((r) => {
      if (formatFilter !== 'ALL' && r.format !== formatFilter) return false;
      if (q) {
        const hay = `${r.title} ${r.authors} ${r.category} ${r.isbnOrDoi}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [resources, formatFilter, search]);

  const paged = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const handlePodReserve = (e: FormEvent) => {
    e.preventDefault();
    addBooking({
      category: 'Library Seat',
      title: podZone,
      detail: 'Central Digital Commons — Dual 4K Dock & Power Pod',
      slot: podSlot,
    });
    setPodModalOpen(false);
  };

  return (
    <div>
      <header className="between mb-3" style={{ flexWrap: 'wrap' }}>
        <div>
          <h1>Smart Digital Library & Research Commons</h1>
          <p className="muted" style={{ margin: 0 }}>
            Search {resources.length.toLocaleString()} textbooks, IEEE/ACM proceedings, open datasets, and reserve acoustic study pods.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setPodModalOpen(true)}>
          Reserve Study Pod
        </button>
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
            <label htmlFor="lib-search">Search Title, Author, DOI, or Subject</label>
            <input
              id="lib-search"
              type="search"
              className="input-control"
              placeholder="e.g., Distributed Systems, CRISPR, IEEE, 2026"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="field-group" style={{ maxWidth: '260px' }}>
            <label htmlFor="lib-format">Resource Format</label>
            <select
              id="lib-format"
              className="select-control"
              value={formatFilter}
              onChange={(e) => {
                setFormatFilter(e.target.value as 'ALL' | LibraryResourceRecord['format']);
                setPage(1);
              }}
            >
              <option value="ALL">All Formats</option>
              <option value="E-Book">E-Book</option>
              <option value="Print Volume">Print Volume</option>
              <option value="IEEE/ACM Paper">IEEE/ACM Paper</option>
              <option value="Open Dataset">Open Dataset</option>
              <option value="Thesis">Thesis</option>
            </select>
          </div>
        </form>
      </search>

      {loading ? (
        <div className="card">
          <progress aria-label="Loading digital library" />
          <p className="muted">Indexing digital library catalog...</p>
        </div>
      ) : error ? (
        <div className="card" role="alert">
          {error}
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <caption>Library Catalog ({filtered.length.toLocaleString()} items)</caption>
              <thead>
                <tr>
                  <th scope="col">ID / DOI</th>
                  <th scope="col">Title & Authors</th>
                  <th scope="col">Format</th>
                  <th scope="col">Shelf / Node</th>
                  <th scope="col">Availability</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.isbnOrDoi}</strong>
                      <div className="text-sm muted">{item.year}</div>
                    </td>
                    <td>
                      <strong>{item.title}</strong>
                      <div className="text-sm muted">
                        {item.authors} • {item.category}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-brand">{item.format}</span>
                    </td>
                    <td>{item.shelfLocation}</td>
                    <td>
                      <span className={item.copiesAvailable > 0 ? 'badge badge-emerald' : 'badge badge-amber'}>
                        {item.copiesAvailable}/{item.totalCopies} available
                      </span>
                    </td>
                    <td>
                      <div className="row-wrap">
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() =>
                            addBooking({
                              category: 'Library Seat',
                              title: `Hold: ${item.title}`,
                              detail: `${item.format} • ${item.shelfLocation}`,
                              slot: '48-Hour Pickup / Digital Access',
                            })
                          }
                        >
                          Reserve
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => setCitationItem(item)}
                        >
                          Cite
                        </button>
                      </div>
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
            itemLabel="library resources"
          />
        </>
      )}

      <ModalDialog
        open={podModalOpen}
        title="Reserve Smart Library Study Pod"
        onClose={() => setPodModalOpen(false)}
      >
        <form onSubmit={handlePodReserve} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="field-group">
            <label htmlFor="pod-zone">Select Study Zone</label>
            <select
              id="pod-zone"
              className="select-control"
              value={podZone}
              onChange={(e) => setPodZone(e.target.value)}
            >
              <option value="Acoustic Silent Pod — Level 3">Acoustic Silent Pod — Level 3</option>
              <option value="Collaborative Glass Booth — Level 2">Collaborative Glass Booth — Level 2</option>
              <option value="GPU Visualization Workstation — Level 4">GPU Visualization Workstation — Level 4</option>
              <option value="24/7 Quiet Reading Atrium — Level 1">24/7 Quiet Reading Atrium — Level 1</option>
            </select>
          </div>
          <div className="field-group">
            <label htmlFor="pod-slot">Time Window</label>
            <select
              id="pod-slot"
              className="select-control"
              value={podSlot}
              onChange={(e) => setPodSlot(e.target.value)}
            >
              <option value="Today 17:00 - 19:00">Today 17:00 - 19:00</option>
              <option value="Today 19:00 - 21:00">Today 19:00 - 21:00</option>
              <option value="Tomorrow 09:00 - 12:00">Tomorrow 09:00 - 12:00</option>
            </select>
          </div>
          <div className="row-wrap" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn" onClick={() => setPodModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Confirm Pod Seat
            </button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        open={Boolean(citationItem)}
        title={citationItem ? `BibTeX Citation — ${citationItem.citableBibtexKey}` : 'Citation'}
        onClose={() => setCitationItem(null)}
        footer={
          citationItem ? (
            <>
              <button type="button" className="btn" onClick={() => setCitationItem(null)}>
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const bib = `@misc{${citationItem.citableBibtexKey},\n  title={${citationItem.title}},\n  author={${citationItem.authors}},\n  year={${citationItem.year}},\n  note={${citationItem.isbnOrDoi}}\n}`;
                  navigator.clipboard?.writeText(bib).catch(() => {});
                  notify(`Copied BibTeX for ${citationItem.citableBibtexKey}.`);
                  setCitationItem(null);
                }}
              >
                Copy BibTeX
              </button>
            </>
          ) : null
        }
      >
        {citationItem ? (
          <pre
            tabIndex={0}
            style={{
              background: 'var(--bg-subtle)',
              padding: '1rem',
              borderRadius: '0.5rem',
              overflowX: 'auto',
              margin: 0,
            }}
          >
            <code>{`@misc{${citationItem.citableBibtexKey},
  title={${citationItem.title}},
  author={${citationItem.authors}},
  year={${citationItem.year}},
  identifier={${citationItem.isbnOrDoi}}
}`}</code>
          </pre>
        ) : null}
      </ModalDialog>
    </div>
  );
}
