import { useEffect, useMemo, useState } from 'react';
import { DataTablePagination } from '../components/DataTablePagination';
import { ModalDialog } from '../components/ModalDialog';
import { useCampus } from '../context/CampusContext';
import { DEPARTMENTS } from '../data/departments';
import { loadCourses } from '../data/registry';
import { useDataset } from '../hooks/useDataset';
import type { CourseRecord, DegreeLevel } from '../types/campus';

interface AcademicsPageProps {
  initialQuery?: Record<string, string>;
}

const PAGE_SIZE = 18;

export function AcademicsPage({ initialQuery }: AcademicsPageProps) {
  const { data: courses, loading, error } = useDataset(loadCourses);
  const { studyPlan, addToStudyPlan, removeFromStudyPlan } = useCampus();

  const [search, setSearch] = useState(initialQuery?.q ?? '');
  const [deptFilter, setDeptFilter] = useState(initialQuery?.dept ?? 'ALL');
  const [levelFilter, setLevelFilter] = useState<DegreeLevel | 'ALL'>('ALL');
  const [semesterFilter, setSemesterFilter] = useState<'ALL' | 'Fall' | 'Spring' | 'Summer'>('ALL');
  const [page, setPage] = useState(1);
  const [selectedCourse, setSelectedCourse] = useState<CourseRecord | null>(null);

  useEffect(() => {
    if (initialQuery?.q !== undefined) setSearch(initialQuery.q);
    if (initialQuery?.dept !== undefined) setDeptFilter(initialQuery.dept);
    setPage(1);
  }, [initialQuery?.q, initialQuery?.dept]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      if (deptFilter !== 'ALL' && c.departmentId !== deptFilter) return false;
      if (levelFilter !== 'ALL' && c.level !== levelFilter) return false;
      if (semesterFilter !== 'ALL' && c.semester !== semesterFilter) return false;
      if (q) {
        const hay = `${c.code} ${c.title} ${c.departmentName} ${c.instructor} ${c.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [courses, deptFilter, levelFilter, semesterFilter, search]);

  const paged = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const planIds = useMemo(() => new Set(studyPlan.map((c) => c.id)), [studyPlan]);

  return (
    <div>
      <header className="mb-3">
        <h1>Academic Course Catalog & Degree Planner</h1>
        <p className="muted">
          Search across {courses.length.toLocaleString()} accredited courses across 16 schools. Inspect weekly syllabi and build your live Study Plan.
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
            <label htmlFor="course-search">Search Code, Title, or Instructor</label>
            <input
              id="course-search"
              type="search"
              className="input-control"
              placeholder="e.g., CSAI-304, Quantum, Rostova"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="field-group">
            <label htmlFor="course-dept">School / Department</label>
            <select
              id="course-dept"
              className="select-control"
              value={deptFilter}
              onChange={(e) => {
                setDeptFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">All 16 Schools</option>
              {DEPARTMENTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.code} — {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="course-level">Degree Level</label>
            <select
              id="course-level"
              className="select-control"
              value={levelFilter}
              onChange={(e) => {
                setLevelFilter(e.target.value as DegreeLevel | 'ALL');
                setPage(1);
              }}
            >
              <option value="ALL">All Levels</option>
              <option value="Undergraduate">Undergraduate</option>
              <option value="Postgraduate">Postgraduate</option>
              <option value="Doctoral">Doctoral</option>
              <option value="Certificate">Certificate</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="course-sem">Semester</label>
            <select
              id="course-sem"
              className="select-control"
              value={semesterFilter}
              onChange={(e) => {
                setSemesterFilter(e.target.value as 'ALL' | 'Fall' | 'Spring' | 'Summer');
                setPage(1);
              }}
            >
              <option value="ALL">All Semesters</option>
              <option value="Fall">Fall</option>
              <option value="Spring">Spring</option>
              <option value="Summer">Summer</option>
            </select>
          </div>

          <button
            type="button"
            className="btn"
            onClick={() => {
              setSearch('');
              setDeptFilter('ALL');
              setLevelFilter('ALL');
              setSemesterFilter('ALL');
              setPage(1);
            }}
          >
            Reset Filters
          </button>
        </form>
      </search>

      {loading ? (
        <div className="card">
          <progress aria-label="Loading course catalog" />
          <p className="muted">Loading {3200} course modules...</p>
        </div>
      ) : error ? (
        <div className="card" role="alert">
          <strong>Error loading courses:</strong> {error}
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <caption>
                Accredited Courses ({filtered.length.toLocaleString()} matching) — Current Study Plan: {studyPlan.length} courses
              </caption>
              <thead>
                <tr>
                  <th scope="col">Code</th>
                  <th scope="col">Course Title & Department</th>
                  <th scope="col">Level</th>
                  <th scope="col">Credits</th>
                  <th scope="col">Schedule & Room</th>
                  <th scope="col">Seats</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="muted">
                      No courses match your active filter criteria. Try resetting filters.
                    </td>
                  </tr>
                ) : (
                  paged.map((course) => {
                    const inPlan = planIds.has(course.id);
                    return (
                      <tr key={course.id}>
                        <td>
                          <strong>{course.code}</strong>
                          <div className="text-sm muted">{course.semester}</div>
                        </td>
                        <td>
                          <strong>{course.title}</strong>
                          <div className="text-sm muted">
                            {course.departmentName} • {course.instructor}
                          </div>
                        </td>
                        <td>
                          <span className="badge">{course.level}</span>
                        </td>
                        <td>{course.credits}</td>
                        <td>
                          <div>{course.scheduleSlot}</div>
                          <div className="text-sm muted">{course.roomCode}</div>
                        </td>
                        <td>
                          <span className={course.seatsAvailable > 5 ? 'badge badge-emerald' : 'badge badge-amber'}>
                            {course.seatsAvailable}/{course.maxSeats}
                          </span>
                        </td>
                        <td>
                          <div className="row-wrap">
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => setSelectedCourse(course)}
                            >
                              Syllabus
                            </button>
                            {inPlan ? (
                              <button
                                type="button"
                                className="btn btn-sm"
                                onClick={() => removeFromStudyPlan(course.id)}
                              >
                                Remove
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-sm btn-primary"
                                onClick={() => addToStudyPlan(course)}
                              >
                                + Plan
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <DataTablePagination
            page={page}
            pageSize={PAGE_SIZE}
            totalItems={filtered.length}
            onPageChange={setPage}
            itemLabel="courses"
          />
        </>
      )}

      <ModalDialog
        open={Boolean(selectedCourse)}
        title={selectedCourse ? `${selectedCourse.code}: ${selectedCourse.title}` : 'Course Syllabus'}
        onClose={() => setSelectedCourse(null)}
        footer={
          selectedCourse ? (
            <>
              <button type="button" className="btn" onClick={() => setSelectedCourse(null)}>
                Close
              </button>
              {planIds.has(selectedCourse.id) ? (
                <button
                  type="button"
                  className="btn"
                  onClick={() => removeFromStudyPlan(selectedCourse.id)}
                >
                  Remove from Study Plan
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => addToStudyPlan(selectedCourse)}
                >
                  Add to Study Plan
                </button>
              )}
            </>
          ) : null
        }
      >
        {selectedCourse ? (
          <div>
            <div className="row-wrap mb-2">
              <span className="badge badge-brand">{selectedCourse.departmentName}</span>
              <span className="badge">{selectedCourse.level}</span>
              <span className="badge">{selectedCourse.modality}</span>
              <span className="badge badge-emerald">{selectedCourse.credits} Credits</span>
            </div>
            <p>{selectedCourse.summary}</p>
            <p className="text-sm muted">
              <strong>Instructor:</strong> {selectedCourse.instructor} • <strong>Slot:</strong> {selectedCourse.scheduleSlot} •{' '}
              <strong>Room:</strong> {selectedCourse.roomCode}
            </p>
            <p className="text-sm muted">
              <strong>Prerequisites:</strong>{' '}
              {selectedCourse.prerequisites.length > 0 ? selectedCourse.prerequisites.join(', ') : 'None'}
            </p>
            <h2 style={{ fontSize: '1.05rem', marginTop: '1rem' }}>Weekly Syllabus Breakdown</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Week</th>
                    <th scope="col">Topic Module</th>
                    <th scope="col">Contact Hours</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedCourse.syllabus.map((unit) => (
                    <tr key={unit.week}>
                      <td>Week {unit.week}</td>
                      <td>{unit.topic}</td>
                      <td>{unit.hours}h</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </ModalDialog>
    </div>
  );
}
