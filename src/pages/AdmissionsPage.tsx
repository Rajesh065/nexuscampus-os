import { useMemo, useState, type FormEvent } from 'react';
import { useCampus } from '../context/CampusContext';
import { DEPARTMENTS } from '../data/departments';
import type { DegreeLevel } from '../types/campus';

const TUITION_BASE: Record<DegreeLevel, number> = {
  Undergraduate: 28000,
  Postgraduate: 34000,
  Doctoral: 0,
  Certificate: 9500,
};

export function AdmissionsPage() {
  const { applications, submitApplication } = useCampus();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [applicantName, setApplicantName] = useState('');
  const [email, setEmail] = useState('');
  const [level, setLevel] = useState<DegreeLevel>('Undergraduate');
  const [program, setProgram] = useState(DEPARTMENTS[0].flagshipPrograms[0]);
  const [gpa, setGpa] = useState('3.85');
  const [statement, setStatement] = useState('');

  // Tuition & Merit Aid Estimator state
  const [calcLevel, setCalcLevel] = useState<DegreeLevel>('Undergraduate');
  const [calcGpa, setCalcGpa] = useState(3.8);
  const [residency, setResidency] = useState<'in-state' | 'out-state' | 'international'>('in-state');

  const estimate = useMemo(() => {
    const base = TUITION_BASE[calcLevel];
    if (base === 0) {
      return { base: 0, meritGrant: 0, stipend: 42000, netTuition: 0 };
    }
    const residencyAdj = residency === 'in-state' ? 0 : residency === 'out-state' ? 6000 : 8500;
    const gross = base + residencyAdj;
    const meritRate = calcGpa >= 3.9 ? 0.55 : calcGpa >= 3.6 ? 0.35 : calcGpa >= 3.2 ? 0.15 : 0;
    const meritGrant = Math.round(gross * meritRate);
    return { base: gross, meritGrant, stipend: 0, netTuition: Math.max(0, gross - meritGrant) };
  }, [calcLevel, calcGpa, residency]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!applicantName.trim() || !email.trim()) return;
    submitApplication({
      applicantName: applicantName.trim(),
      email: email.trim(),
      program,
      level,
      gpa: gpa.trim() || '3.80',
    });
    setStep(1);
    setApplicantName('');
    setEmail('');
    setStatement('');
  };

  return (
    <div>
      <header className="mb-3">
        <h1>Admissions Portal & Merit Aid Estimator</h1>
        <p className="muted">
          Apply for Fall 2027 admission across 16 schools and simulate merit scholarships in real time.
        </p>
      </header>

      <div className="grid-2">
        <section className="card" aria-labelledby="wizard-heading">
          <h2 id="wizard-heading">Fall 2027 Application Wizard</h2>
          <nav aria-label="Application Progress">
            <div className="row-wrap">
              <span className={`badge ${step === 1 ? 'badge-brand' : 'badge-emerald'}`} aria-current={step === 1 ? 'step' : undefined}>
                1. Applicant & Track
              </span>
              <span className={`badge ${step === 2 ? 'badge-brand' : step > 2 ? 'badge-emerald' : ''}`} aria-current={step === 2 ? 'step' : undefined}>
                2. Academic Profile
              </span>
              <span className={`badge ${step === 3 ? 'badge-brand' : ''}`} aria-current={step === 3 ? 'step' : undefined}>
                3. Review & Submit
              </span>
            </div>
          </nav>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {step === 1 ? (
              <>
                <div className="field-group">
                  <label htmlFor="adm-name">Full Legal Name</label>
                  <input
                    id="adm-name"
                    type="text"
                    className="input-control"
                    required
                    autoComplete="name"
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="e.g., Aarav Sharma"
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="adm-email">Email Address</label>
                  <input
                    id="adm-email"
                    type="email"
                    className="input-control"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.edu"
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="adm-level">Degree Level</label>
                  <select
                    id="adm-level"
                    className="select-control"
                    value={level}
                    onChange={(e) => setLevel(e.target.value as DegreeLevel)}
                  >
                    <option value="Undergraduate">Undergraduate</option>
                    <option value="Postgraduate">Postgraduate</option>
                    <option value="Doctoral">Doctoral</option>
                    <option value="Certificate">Certificate</option>
                  </select>
                </div>
                <div className="row-wrap" style={{ justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      if (applicantName.trim() && email.trim()) setStep(2);
                    }}
                  >
                    Next: Academic Profile
                  </button>
                </div>
              </>
            ) : null}

            {step === 2 ? (
              <>
                <div className="field-group">
                  <label htmlFor="adm-program">Target Program</label>
                  <select
                    id="adm-program"
                    className="select-control"
                    value={program}
                    onChange={(e) => setProgram(e.target.value)}
                  >
                    {DEPARTMENTS.flatMap((d) =>
                      d.flagshipPrograms.map((p) => (
                        <option key={`${d.id}-${p}`} value={`${p} (${d.code})`}>
                          {p} — {d.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div className="field-group">
                  <label htmlFor="adm-gpa">Cumulative GPA (4.0 scale)</label>
                  <input
                    id="adm-gpa"
                    type="text"
                    inputMode="decimal"
                    className="input-control"
                    value={gpa}
                    onChange={(e) => setGpa(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="adm-sop">Statement of Purpose Summary</label>
                  <textarea
                    id="adm-sop"
                    className="textarea-control"
                    rows={3}
                    value={statement}
                    onChange={(e) => setStatement(e.target.value)}
                    placeholder="Highlight your engineering projects, research goals, or creative portfolio..."
                  />
                </div>
                <div className="between">
                  <button type="button" className="btn" onClick={() => setStep(1)}>
                    Previous
                  </button>
                  <button type="button" className="btn btn-primary" onClick={() => setStep(3)}>
                    Next: Review
                  </button>
                </div>
              </>
            ) : null}

            {step === 3 ? (
              <>
                <div className="card" style={{ background: 'var(--bg-subtle)' }}>
                  <p style={{ margin: 0 }}>
                    <strong>Applicant:</strong> {applicantName} ({email})
                  </p>
                  <p style={{ margin: 0 }}>
                    <strong>Track:</strong> {level} — {program}
                  </p>
                  <p style={{ margin: 0 }}>
                    <strong>Reported GPA:</strong> {gpa}
                  </p>
                </div>
                <div className="between">
                  <button type="button" className="btn" onClick={() => setStep(2)}>
                    Previous
                  </button>
                  <button type="submit" className="btn btn-emerald">
                    Submit Fall 2027 Application
                  </button>
                </div>
              </>
            ) : null}
          </form>

          {applications.length > 0 ? (
            <div className="mt-2">
              <h3 style={{ fontSize: '1rem' }}>Submitted Applications ({applications.length})</h3>
              <ul style={{ paddingLeft: '1.1rem', margin: 0 }}>
                {applications.map((app) => (
                  <li key={app.id} className="text-sm">
                    <strong>{app.id}</strong>: {app.applicantName} — {app.program} ({app.submittedAt})
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        <section className="card" aria-labelledby="calc-heading">
          <h2 id="calc-heading">Tuition & Merit Scholarship Calculator</h2>
          <div className="field-group">
            <label htmlFor="calc-level">Program Tier</label>
            <select
              id="calc-level"
              className="select-control"
              value={calcLevel}
              onChange={(e) => setCalcLevel(e.target.value as DegreeLevel)}
            >
              <option value="Undergraduate">Undergraduate</option>
              <option value="Postgraduate">Postgraduate</option>
              <option value="Doctoral">Doctoral (Fully Funded Fellowship)</option>
              <option value="Certificate">Executive / Micro-Credential</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="calc-gpa">Academic GPA: {calcGpa.toFixed(2)}</label>
            <input
              id="calc-gpa"
              type="range"
              min="2.5"
              max="4.0"
              step="0.05"
              value={calcGpa}
              onChange={(e) => setCalcGpa(Number(e.target.value))}
            />
          </div>

          <fieldset style={{ border: '1px solid var(--border-subtle)', borderRadius: '0.5rem', padding: '0.75rem' }}>
            <legend className="text-sm">Residency Tier</legend>
            <div className="row-wrap">
              {(['in-state', 'out-state', 'international'] as const).map((tier) => (
                <label key={tier} className="choice-chip">
                  <input
                    type="radio"
                    name="residency-tier"
                    checked={residency === tier}
                    onChange={() => setResidency(tier)}
                  />
                  <span>{tier === 'in-state' ? 'In-Region' : tier === 'out-state' ? 'National' : 'Global'}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="card" style={{ background: 'var(--bg-subtle)' }}>
            {calcLevel === 'Doctoral' ? (
              <>
                <span className="badge badge-emerald">100% Tuition Waiver + Stipend</span>
                <div className="stat-value">${estimate.stipend.toLocaleString()} / yr</div>
                <p className="text-sm muted" style={{ margin: 0 }}>
                  All admitted Ph.D. scholars receive full tuition coverage plus annual research stipend.
                </p>
              </>
            ) : (
              <>
                <div className="between">
                  <span className="text-sm muted">Annual Gross Tuition</span>
                  <strong>${estimate.base.toLocaleString()}</strong>
                </div>
                <div className="between">
                  <span className="text-sm muted">Merit Scholarship Award</span>
                  <strong style={{ color: 'var(--color-emerald-600)' }}>-${estimate.meritGrant.toLocaleString()}</strong>
                </div>
                <div className="between" style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.5rem' }}>
                  <span>Estimated Net Annual Cost</span>
                  <span className="stat-value" style={{ fontSize: '1.45rem' }}>
                    ${estimate.netTuition.toLocaleString()}
                  </span>
                </div>
              </>
            )}
          </div>
        </section>
      </div>

      <section aria-label="Admissions Frequently Asked Questions" className="mt-3">
        <h2 className="mb-2">Admissions & Financial Aid FAQs</h2>
        <details className="accordion-item" name="admissions-faq">
          <summary>Are test scores required for Fall 2027 engineering admissions?</summary>
          <div className="accordion-content">
            Standardized tests are optional for all programs. Applicants may submit open-source portfolios, Olympiad certificates, or research preprints for holistic evaluation.
          </div>
        </details>
        <details className="accordion-item" name="admissions-faq">
          <summary>How does the 55% Presidential Merit Scholarship work?</summary>
          <div className="accordion-content">
            Applicants with a 3.90+ GPA or verified national research distinctions are automatically considered without separate scholarship essays.
          </div>
        </details>
        <details className="accordion-item" name="admissions-faq">
          <summary>Can incoming students reserve smart hostel suites immediately upon acceptance?</summary>
          <div className="accordion-content">
            Yes. Admitted scholars receive instant NexusCampus OS credentials to pick eco-suites and meal plans in the Campus Life hub.
          </div>
        </details>
      </section>
    </div>
  );
}
