import { useState } from "react"
import { TriageSection } from "./legacy/TriageSection"

type Tab = "workflow" | "lab" | "governance"
type AuditEvent = { action: string; detail: string; timestamp: string }

const sourceRows = [
  ["Patient identifier", "Maria S.", "Patient_7829F", "Direct identifiers replaced"],
  ["Date of birth", "14 Mar 1966", "Age band: 55–64", "Less precise age information"],
  ["Blood pressure", "118/82 mmHg", "121/79 mmHg", "Illustrative value perturbation"],
  ["Heart rate", "102 bpm", "104 bpm", "Illustrative value perturbation"],
  ["Clinical pattern", "Chest pain + arm pain", "Cardiac symptom pattern", "Broad pattern illustrated"],
]

const now = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" })

export default function App() {
  const [tab, setTab] = useState<Tab>("workflow")
  const [intensity, setIntensity] = useState(55)
  const [approved, setApproved] = useState(false)
  const [eligible, setEligible] = useState(false)
  const [log, setLog] = useState<AuditEvent[]>([
    { action: "Demo session opened", detail: "Fictional example loaded; no patient records received.", timestamp: now() },
  ])
  const logAction = (action: string, detail: string) => {
    setLog(previous => [{ action, detail, timestamp: now() }, ...previous])
  }
  const goTo = (next: Tab) => {
    setTab(next)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }
  const generated = intensity > 35
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#home" onClick={event => { event.preventDefault(); goTo("workflow") }}>
          <span className="brand-icon" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M3 16h7l4-9 5 18 4-9h6" stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg></span>
          <span>triage<span className="brand-dot">.</span><small>CLINICAL INTELLIGENCE</small></span>
        </a>
        <div className="side-label">RESEARCH PROTOTYPE</div>
        <nav className="side-nav" aria-label="Demo navigation">
          <button className={tab === "workflow" ? "selected" : ""} onClick={() => goTo("workflow")}><span>01</span> Clinical workflow</button>
          <button className={tab === "lab" ? "selected" : ""} onClick={() => goTo("lab")}><span>02</span> Synthetic Data Lab</button>
          <button className={tab === "governance" ? "selected" : ""} onClick={() => goTo("governance")}><span>03</span> Governance & audit</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="simulated"><span className="status-dot"/> SIMULATED ENVIRONMENT</div>
          <p>Designed for interaction research. No real patient records, AI inference, synthetic-data generation or model training occur.</p>
          <a href="https://www.farahzainab.com/" target="_blank" rel="noreferrer">View Farah's portfolio ↗</a>
        </div>
      </aside>

      <div className="main-shell">
        <header className="topbar"><span>PRODUCT EXPLORATION <span className="slash">/</span> {tab === "workflow" ? "CLINICAL WORKFLOW" : tab === "lab" ? "SYNTHETIC DATA LAB" : "GOVERNANCE"}</span><span className="top-right"><span className="status-dot"/> Demo data only</span></header>
        <main id="home" className="main-content">
          {tab === "workflow" && <>
            <div className="page-intro"><span className="eyebrow">01 / CLINICAL DECISION SUPPORT</span><h1>Clinical decisions,<br/><em>with human oversight.</em></h1><p>Explore a simulated patient intake, inspect the rationale behind scripted AI recommendations, then decide how the fictional case could inform future research.</p></div>
            <div className="notice"><strong>Research demonstration.</strong> Diagnosis suggestions and percentages are prewritten examples, not outputs from a clinical AI model. Do not use for medical decisions.</div>
            <div className="legacy-wrap"><TriageSection compact /></div>
            <div className="next-card"><div><span className="eyebrow">NEXT / PATIENT PRIVACY</span><h2>What happens to the data?</h2><p>See how a fictional source record could be represented through an illustrative synthetic equivalent.</p></div><button className="primary" onClick={() => goTo("lab")}>Open Synthetic Data Lab →</button></div>
          </>}

          {tab === "lab" && <>
            <div className="page-intro"><span className="eyebrow">02 / SYNTHETIC DATA LAB</span><h1>Preserve the insight.<br/><em>Protect the identity.</em></h1><p>Compare a fictional patient record with a hypothetical transformed example. Explore why privacy needs validation, not just identifiers removed.</p></div>
            <div className="notice"><strong>Illustrative transformations only.</strong> No synthetic generator or privacy assessment runs here. Changed values do not establish that a record is anonymous or safe to train on.</div>
            <div className="lab-grid">
              <section className="record-card"><div className="record-heading"><span className="eyebrow">ORIGINAL · FICTIONAL</span><span className="tiny-tag">Source record</span></div><h2>Patient information</h2>{sourceRows.map(row => <div className="record-row" key={row[0]}><span>{row[0]}</span><strong>{row[1]}</strong></div>)}</section>
              <section className="record-card transformed"><div className="record-heading"><span className="eyebrow">TRANSFORMED · EXAMPLE</span><span className="tiny-tag mint">Concept only</span></div><h2>Illustrative equivalent</h2>{sourceRows.map(row => <div className="record-row" key={row[0]}><span>{row[0]}</span><strong>{row[2]}</strong></div>)}</section>
            </div>
            <section className="panel"><div className="panel-heading"><div><span className="eyebrow">INTERACTIVE CONCEPT EXPLORER</span><h2>Privacy and clinical fidelity</h2></div><strong className="metric">{intensity}%</strong></div><p>Adjust the illustrative degree of transformation. This slider changes a conceptual explanation, not a medical record or validated risk metric.</p><label htmlFor="intensity" className="range-label"><span>Less transformation</span><span>More transformation</span></label><input id="intensity" type="range" min="0" max="100" step="5" value={intensity} onChange={event => setIntensity(Number(event.target.value))}/><div className="insight"><strong>{intensity < 35 ? "Prioritize data fidelity" : intensity < 75 ? "Explore the balance" : "Prioritize transformation"}</strong><p>{intensity < 35 ? "Retaining more detail may also retain distinctive attributes. Disclosure risks would need independent testing." : intensity < 75 ? "Some clinical patterns may be preserved while details change. Neither privacy nor utility can be inferred from these examples." : "More transformation can alter medically meaningful relationships. Utility and disclosure risk require empirical evaluation."}</p></div></section>
            <section className="panel"><span className="eyebrow">WHAT ACTUALLY CHANGES?</span><h2>Field-level transformation notes</h2><div className="method-list">{sourceRows.map(row => <div key={row[0]}><span>{row[0]}</span><strong>{row[3]}</strong></div>)}</div><p className="fineprint">A production synthetic-data pipeline would need actual generation, disclosure-risk testing, distributional and clinical fidelity checks, governance review and clear restrictions on downstream use.</p></section>
            <div className="next-card"><div><span className="eyebrow">NEXT / HUMAN ACCOUNTABILITY</span><h2>Decide what may be used.</h2><p>Review and record a simulated governance decision before marking this example as eligible for training.</p></div><button className="primary" onClick={() => goTo("governance")}>Review governance →</button></div>
          </>}

          {tab === "governance" && <>
            <div className="page-intro"><span className="eyebrow">03 / GOVERNANCE & AUDIT</span><h1>Keep people<br/><em>in control.</em></h1><p>Make simulated approvals visible and traceable. This session-only audit trail exists to demonstrate human oversight, not to represent an actual hospital record system.</p></div>
            <div className="governance-grid">
              <section className="panel"><span className="eyebrow">CLINICIAN CHECKPOINT</span><h2>Human review</h2><p>The example case and the hypothetical transformed representation require review before any downstream use.</p><div className="decision-state"><span className={approved ? "state approved" : "state pending"}>{approved ? "✓ Approved in demo" : "○ Review pending"}</span><span>Illustrative decision only</span></div><button className="primary full" onClick={() => {setApproved(value=>!value);if(approved) setEligible(false); logAction(approved ? "Approval withdrawn" : "Demo review approved", "Session-only demonstration; not a medical approval.")}}>{approved ? "Withdraw approval" : "Approve fictional case"}</button></section>
              <section className="panel"><span className="eyebrow">DOWNSTREAM TRAINING</span><h2>Eligibility decision</h2><p>In real systems, synthetic data must be evaluated for privacy, quality, fairness, and suitability for the specific use case.</p><div className="decision-state"><span className={eligible ? "state approved" : "state pending"}>{eligible ? "✓ Flagged eligible in demo" : "○ Not yet eligible"}</span><span>No model training occurs</span></div><button className="secondary full" disabled={!approved} onClick={() => {setEligible(value=>!value);logAction(eligible ? "Demo eligibility revoked" : "Demo eligibility flagged", "Eligibility is illustrative; no data exported or used for training.")}}>{eligible ? "Revoke demo eligibility" : "Flag as demo-eligible"}</button></section>
            </div>
            <section className="panel audit"><div className="panel-heading"><div><span className="eyebrow">TRACEABILITY</span><h2>Session audit trail</h2></div><span className="tiny-tag">{log.length} events</span></div>{log.map((event,index)=><div className="audit-entry" key={index}><span className="audit-node"/><div><strong>{event.action}</strong><p>{event.detail}</p></div><time>{event.timestamp}</time></div>)}<p className="fineprint">This log exists only in current React session memory. Refreshing the page resets it; no persistence or secure audit storage is implemented.</p></section>
            <div className="next-card"><div><span className="eyebrow">REVISIT THE PROTOTYPE</span><h2>Back to clinical intake</h2><p>Restart the walkthrough or return to the Synthetic Data Lab.</p></div><button className="primary" onClick={() => goTo("workflow")}>Clinical workflow →</button></div>
          </>}
        </main>
        <footer className="site-footer"><span>triage. · Interactive research prototype · Not for clinical use</span><span>Designed by Farah Zainab · <a href="https://www.farahzainab.com" target="_blank" rel="noreferrer">Portfolio ↗</a></span></footer>
      </div>
    </div>
  )
}
