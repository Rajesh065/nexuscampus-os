import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { DataTablePagination } from '../components/DataTablePagination';
import { ModalDialog } from '../components/ModalDialog';
import { useCampus } from '../context/CampusContext';
import { DEPARTMENTS } from '../data/departments';
import { loadResearch } from '../data/registry';
import { useDataset } from '../hooks/useDataset';
import type { ResearchProjectRecord } from '../types/campus';

interface ResearchPageProps {
  initialQuery?: Record<string, string>;
}

const PAGE_SIZE = 16;

export function ResearchPage({ initialQuery }: ResearchPageProps) {
  const { data: projects, loading, error } = useDataset(loadResearch);
  const { addBooking } = useCampus();

  const [search, setSearch] = useState(initialQuery?.q ?? '');
  const [deptFilter, setDeptFilter] = useState(initialQuery?.dept ?? 'ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ResearchProjectRecord['status']>('ALL');
  const [page, setPage] = useState(1);

  const [selectedProject, setSelectedProject] = useState<ResearchProjectRecord | null>(null);
  const [requestPurpose, setRequestPurpose] = useState('');

  useEffect(() => {
    if (initialQuery?.q !== undefined) setSearch(initialQuery.q);
    if (initialQuery?.dept !== undefined) setDeptFilter(initialQuery.dept);
    setPage(1);
  }, [initialQuery?.q, initialQuery?.dept]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (deptFilter !== 'ALL' && p.departmentId !== deptFilter) return false;
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (q) {
        const hay = `${p.grantCode} ${p.title} ${p.labName} ${p.principalInvestigator} ${p.fundingAgency} ${p.domainTag}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [projects, deptFilter, statusFilter, search]);

  const paged = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const handleLabRequest = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !requestPurpose.trim()) return;
    addBooking({
      category: 'Lab Access',
      title: `Dataset / Lab Request: ${selectedProject.grantCode}`,
      detail: `${selectedProject.labName} (${selectedProject.principalInvestigator}) — ${requestPurpose.trim()}`,
      slot: 'Review within 48h',
    });
    setSelectedProject(null);
    setRequestPurpose('');
  };

  return (
    <div>
      <header className="mb-3">
        <h1>Research Labs, Grants & Patent Repository</h1>
        <p className="muted">
          Inspect {projects.length.toLocaleString()} active research initiatives, TRL levels, federal/industry grants, and open-science datasets.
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
            <label htmlFor="res-search">Search Grant, Title, PI, or Lab</label>
            <input
              id="res-search"
              type="search"
              className="input-control"
              placeholder="e.g., NSF, Cryogenic, Solid-State, SLAM"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="field-group">
            <label htmlFor="res-dept">Department</label>
            <select
              id="res-dept"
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

          <div className="field-group">
            <label htmlFor="res-status">Project Stage</label>
            <select
              id="res-status"
              className="select-control"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'ALL' | ResearchProjectRecord['status']);
                setPage(1);
              }}
            >
              <option value="ALL">All Stages</option>
              <option value="Active">Active</option>
              <option value="Patent Filed">Patent Filed</option>
              <option value="Published">Published</option>
              <option value="Industry Trial">Industry Trial</option>
            </select>
          </div>
        </form>
      </search>

      {loading ? (
        <div className="card">
          <progress aria-label="Loading research projects" />
          <p className="muted">Loading research archive...</p>
        </div>
      ) : error ? (
        <div className="card" role="alert">
          {error}
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <caption>Funded Research Initiatives ({filtered.length.toLocaleString()} records)</caption>
              <thead>
                <tr>
                  <th scope="col">Grant ID</th>
                  <th scope="col">Project Title & Lab</th>
                  <th scope="col">Principal Investigator</th>
                  <th scope="col">Funding</th>
                  <th scope="col">TRL / Stage</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((proj) => (
                  <tr key={proj.id}>
                    <td>
                      <strong>{proj.grantCode}</strong>
                      <div className="text-sm muted">{proj.year}</div>
                    </td>
                    <td>
                      <strong>{proj.title}</strong>
                      <div className="text-sm muted">
                        {proj.labName} • {proj.domainTag}
                      </div>
                    </td>
                    <td>{proj.principalInvestigator}</td>
                    <td>
                      <div>${proj.grantAmountUsd.toLocaleString()}</div>
                      <div className="text-sm muted">{proj.fundingAgency}</div>
                    </td>
                    <td>
                      <span className="badge badge-brand">TRL {proj.trlLevel}</span>{' '}
                      <span className="badge badge-emerald">{proj.status}</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => setSelectedProject(proj)}
                      >
                        Inspect / Request
                      </button>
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
            itemLabel="research projects"
          />
        </>
      )}

      <ModalDialog
        open={Boolean(selectedProject)}
        title={selectedProject ? `${selectedProject.grantCode}: ${selectedProject.title}` : 'Research Details'}
        onClose={() => setSelectedProject(null)}
      >
        {selectedProject ? (
          <form onSubmit={handleLabRequest} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="row-wrap">
              <span className="badge badge-brand">{selectedProject.labName}</span>
              <span className="badge badge-emerald">{selectedProject.status}</span>
              <span className="badge">
                {selectedProject.datasetAvailable ? 'Open Dataset Available' : 'Controlled Lab Access'}
              </span>
            </div>
            <p style={{ margin: 0 }}>{selectedProject.abstract}</p>
            <p className="text-sm muted" style={{ margin: 0 }}>
              PI: <strong>{selectedProject.principalInvestigator}</strong> • Agency: {selectedProject.fundingAgency} ($
              {selectedProject.grantAmountUsd.toLocaleString()})
            </p>
            <div className="field-group">
              <label htmlFor="lab-purpose">Request Lab Collaboration or Dataset Access</label>
              <textarea
                id="lab-purpose"
                className="textarea-control"
                rows={3}
                required
                value={requestPurpose}
                onChange={(e) => setRequestPurpose(e.target.value)}
                placeholder="Describe your research use case or thesis alignment..."
              />
            </div>
            <div className="row-wrap" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setSelectedProject(null)}>
                Close
              </button>
              <button type="submit" className="btn btn-primary">
                Submit Access Request
              </button>
            </div>
          </form>
        ) : null}
      </ModalDialog>
    </div>
  );
}
