"use client"

import { useEffect, useRef, useState } from "react"

type Screen = 1 | 2 | 3 | 4
type ConfLevel = "high" | "medium" | "low"

interface Diagnosis {
  rank: number
  name: string
  icd: string
  priority: string
  confidence: number
  level: ConfLevel
  reasoning: string
  verify?: string
}

const SYMPTOMS = [
  "Chest pain",
  "Shortness of breath",
  "Nausea",
  "Radiating arm pain",
  "Dizziness",
  "Diaphoresis",
  "Fatigue",
  "Palpitations",
]

const DEFAULT_ON = [0, 1, 3]

const DIAGNOSES: Diagnosis[] = [
  {
    rank: 1,
    name: "Acute myocardial infarction",
    icd: "ICD-10: I21.9",
    priority: "High priority",
    confidence: 87,
    level: "high",
    reasoning:
      "Strong pattern match: chest pain, radiating arm pain, elevated heart rate and hypertensive blood pressure in a 58-year-old female patient. Female AMI presentations are frequently atypical, so this model weighted the pattern accordingly using 12,400 comparable cases. ECG and troponin confirmation are strongly recommended before treatment.",
  },
  {
    rank: 2,
    name: "Unstable angina",
    icd: "ICD-10: I20.0",
    priority: "Moderate priority",
    confidence: 61,
    level: "medium",
    reasoning:
      "The overlapping symptom profile makes differentiation from AMI difficult without biomarker data. Troponin levels would significantly change this confidence score. Shortness of breath without confirmed ST elevation introduces meaningful uncertainty.",
    verify: "Awaiting troponin. Confidence may shift.",
  },
  {
    rank: 3,
    name: "Pulmonary embolism",
    icd: "ICD-10: I26.99",
    priority: "Rule out",
    confidence: 29,
    level: "low",
    reasoning:
      "Current symptoms indicate a lower probability. Oxygen saturation at 96% does not strongly support pulmonary embolism, but it cannot be excluded. D-dimer and CT pulmonary angiography are recommended before focusing only on cardiac causes.",
    verify: "D-dimer recommended to rule out.",
  },
]

const CONF_COLOR: Record<ConfLevel, string> = {
  high: "#16a34a",
  medium: "#b45309",
  low: "#7c3aed",
}

const CONF_BG: Record<ConfLevel, string> = {
  high: "#f0fdf4",
  medium: "#fffbeb",
  low: "#f5f3ff",
}

const CONF_BORDER: Record<ConfLevel, string> = {
  high: "#86efac",
  medium: "#fcd34d",
  low: "#c4b5fd",
}

const RANK_COLOR: Record<
  number,
  {
    bg: string
    color: string
  }
> = {
  1: {
    bg: "#eff4ff",
    color: "#2563eb",
  },
  2: {
    bg: "#fffbeb",
    color: "#b45309",
  },
  3: {
    bg: "#f5f3ff",
    color: "#7c3aed",
  },
}

const HINTS: Record<number, string> = {
  1: "Toggle symptoms, then run the AI analysis",
  2: "Open a diagnosis to see the AI reasoning",
  3: "Choose how patient data is handled",
  4: "Case complete. Start a new one anytime",
}

function ConfidenceBar({
  confidence,
  level,
  animate,
}: {
  confidence: number
  level: ConfLevel
  animate: boolean
}) {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    if (!animate) {
      setWidth(0)
      return
    }

    const timer = window.setTimeout(() => {
      setWidth(confidence)
    }, 120)

    return () => window.clearTimeout(timer)
  }, [animate, confidence])

  return (
    <div className="triage-confidence-row">
      <span className="triage-confidence-label">
        Confidence
      </span>

      <div className="triage-confidence-track">
        <div
          className="triage-confidence-fill"
          style={{
            width: `${width}%`,
            background: CONF_COLOR[level],
          }}
        />
      </div>

      <span
        className="triage-confidence-value"
        style={{
          color: CONF_COLOR[level],
        }}
      >
        {confidence}%
      </span>
    </div>
  )
}

function DiagnosisCard({
  diagnosis,
  animate,
  delay,
  onDecision,
}: {
  diagnosis: Diagnosis
  animate: boolean
  delay: number
  onDecision: (
    diagnosis: Diagnosis,
    wasOverridden: boolean,
  ) => void
}) {
  const [open, setOpen] = useState(false)
  const [overrideOpen, setOverrideOpen] =
    useState(false)
  const rankStyle = RANK_COLOR[diagnosis.rank]

  return (
    <div
      className={`triage-diagnosis-card ${
        open ? "is-open" : ""
      }`}
      onClick={() => setOpen((current) => !current)}
      style={{
        animation: animate
          ? `triageCardIn 0.4s ${delay}s cubic-bezier(0.22,1,0.36,1) both`
          : "none",
      }}
    >
      <div className="triage-diagnosis-header">
        <div className="triage-diagnosis-identity">
          <div
            className="triage-rank"
            style={{
              background: rankStyle.bg,
              color: rankStyle.color,
            }}
          >
            {diagnosis.rank}
          </div>

          <div>
            <div className="triage-diagnosis-name">
              {diagnosis.name}
            </div>

            <div className="triage-diagnosis-meta">
              {diagnosis.icd} · {diagnosis.priority}
            </div>
          </div>
        </div>

        <div
          className="triage-confidence-badge"
          style={{
            background: CONF_BG[diagnosis.level],
            color: CONF_COLOR[diagnosis.level],
            borderColor: CONF_BORDER[diagnosis.level],
          }}
        >
          {diagnosis.confidence}%
        </div>
      </div>

      <ConfidenceBar
        confidence={diagnosis.confidence}
        level={diagnosis.level}
        animate={animate}
      />

      <button
        type="button"
        className="triage-reasoning-button"
        onClick={(event) => {
          event.stopPropagation()
          setOpen((current) => !current)
        }}
      >
        <span
          aria-hidden="true"
          className="triage-reasoning-arrow"
          style={{
            transform: open
              ? "rotate(90deg)"
              : "rotate(0deg)",
          }}
        >
          ▶
        </span>

        Why this confidence?
      </button>

      {open && (
        <div className="triage-reasoning-panel">
          {diagnosis.reasoning}
        </div>
      )}

      {diagnosis.verify && (
        <div className="triage-verification-warning">
          ⚠ {diagnosis.verify}
        </div>
      )}

      {diagnosis.rank === 1 && (
        <div className="triage-diagnosis-actions">
          <button
            type="button"
            className="triage-approve-button"
            onClick={(event) => {
              event.stopPropagation()
              onDecision(diagnosis, false)
            }}
          >
            Approve and proceed →
          </button>

          <button
            type="button"
            className="triage-override-button"
            aria-expanded={overrideOpen}
            onClick={(event) => {
              event.stopPropagation()
              setOverrideOpen((current) => !current)
            }}
          >
            {overrideOpen ? "Cancel override" : "Override"}
          </button>
        </div>
      )}

      {diagnosis.rank === 1 && overrideOpen && (
        <div
          className="triage-override-panel"
          onClick={(event) => event.stopPropagation()}
        >
          <p className="triage-override-title">
            Select the clinician diagnosis
          </p>

          <p className="triage-override-description">
            The original AI recommendation remains in the
            audit log together with your override.
          </p>

          <div className="triage-override-options">
            {DIAGNOSES.filter(
              (option) => option.rank !== diagnosis.rank,
            ).map((option) => (
              <button
                key={option.name}
                type="button"
                className="triage-override-option"
                onClick={() => onDecision(option, true)}
              >
                <span>
                  <strong>{option.name}</strong>
                  <small>
                    {option.icd} · {option.confidence}% AI
                    confidence
                  </small>
                </span>

                <span aria-hidden="true">Proceed →</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function TriagePrototype({
  showInteractionCue,
  onFirstInteraction,
}: {
  showInteractionCue: boolean
  onFirstInteraction: () => void
}) {
  const [screen, setScreen] = useState<Screen>(1)

  const [symptoms, setSymptoms] = useState<boolean[]>(
    SYMPTOMS.map((_, index) =>
      DEFAULT_ON.includes(index),
    ),
  )

  const [animateDiagnosis, setAnimateDiagnosis] =
    useState(false)

  const [privacyChoice, setPrivacyChoice] = useState<
    "synth" | "real"
  >("synth")

  const [approvedDiagnosis, setApprovedDiagnosis] =
    useState<Diagnosis>(DIAGNOSES[0])

  const [wasOverridden, setWasOverridden] =
    useState(false)

  const bodyRef = useRef<HTMLDivElement>(null)

  function goTo(nextScreen: Screen) {
    setScreen(nextScreen)

    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0
    }

    if (nextScreen === 2) {
      setAnimateDiagnosis(false)

      window.setTimeout(() => {
        setAnimateDiagnosis(true)
      }, 50)
    }
  }

  function reset() {
    setSymptoms(
      SYMPTOMS.map((_, index) =>
        DEFAULT_ON.includes(index),
      ),
    )

    setPrivacyChoice("synth")
    setApprovedDiagnosis(DIAGNOSES[0])
    setWasOverridden(false)
    setAnimateDiagnosis(false)
    setScreen(1)
  }

  function handleDiagnosisDecision(
    diagnosis: Diagnosis,
    overridden: boolean,
  ) {
    setApprovedDiagnosis(diagnosis)
    setWasOverridden(overridden)
    goTo(3)
  }

  const stepLabels = [
    "Patient intake",
    "AI diagnosis",
    "Privacy checkpoint",
  ]

  return (
    <div
      className="triage-prototype"
      onPointerDown={onFirstInteraction}
      onFocusCapture={onFirstInteraction}
      onKeyDown={onFirstInteraction}
    >
      {/* Window title bar */}
      <div className="triage-titlebar">
        <div className="triage-titlebar-left">
          <div className="triage-traffic-lights">
            {["#ff5f57", "#febc2e", "#28c840"].map(
              (color) => (
                <span
                  key={color}
                  style={{
                    background: color,
                  }}
                />
              ),
            )}
          </div>

          <div className="triage-brand">
            <div className="triage-brand-icon">
              Tr
            </div>

            <span>
              Triage · Clinical AI Decision Support
            </span>
          </div>
        </div>
      </div>

      {/* Step navigation */}
      <div className="triage-stepper">
        {stepLabels.map((label, index) => {
          const stepNumber = index + 1
          const active = screen === stepNumber
          const completed =
            (screen as number) > stepNumber

          return (
            <div
              key={label}
              className="triage-step-wrapper"
            >
              <button
                type="button"
                className={`triage-step ${
                  active ? "is-active" : ""
                } ${
                  completed ? "is-complete" : ""
                }`}
                disabled={!completed}
                onClick={() => {
                  if (completed) {
                    goTo(stepNumber as Screen)
                  }
                }}
              >
                <span className="triage-step-number">
                  {completed ? "✓" : stepNumber}
                </span>

                {label}
              </button>

              {index < stepLabels.length - 1 && (
                <span className="triage-step-connector" />
              )}
            </div>
          )
        })}
      </div>

      {/* Scrollable content */}
      <div
        ref={bodyRef}
        className="triage-prototype-body"
      >
        {screen === 1 && (
          <div>
            <p className="triage-step-eyebrow">
              Step 1 of 3
            </p>

            <h3 className="triage-screen-title">
              Patient intake
            </h3>

            <p className="triage-screen-description">
              Review the vitals and select presenting
              symptoms. The AI will analyse the complete
              clinical picture.
            </p>

            <div className="triage-patient-grid">
              <div>
                <p className="triage-field-label">
                  Patient
                </p>

                <div className="triage-field">
                  Maria S. · Female · 58 yrs
                </div>
              </div>

              <div>
                <p className="triage-field-label">
                  Visit type
                </p>

                <div className="triage-field triage-field-blue">
                  Emergency · Walk-in
                </div>
              </div>
            </div>

            <div className="triage-vitals-grid">
              {[
                {
                  value: "101.4°",
                  label: "Temperature",
                  state: "warning",
                },
                {
                  value: "118/82",
                  label: "Blood pressure",
                  state: "danger",
                },
                {
                  value: "102 bpm",
                  label: "Heart rate",
                  state: "warning",
                },
                {
                  value: "96%",
                  label: "O₂ saturation",
                  state: "normal",
                },
              ].map((vital) => (
                <div
                  key={vital.label}
                  className="triage-vital-card"
                >
                  <div
                    className={`triage-vital-value is-${vital.state}`}
                  >
                    {vital.value}
                  </div>

                  <div className="triage-vital-label">
                    {vital.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="triage-symptoms">
              {SYMPTOMS.map((symptom, index) => {
                const selected = symptoms[index]
                const guided =
                  showInteractionCue && index === 0

                return (
                  <div
                    key={symptom}
                    className={`triage-symptom-wrapper ${
                      guided
                        ? "triage-guided-symptom"
                        : ""
                    }`}
                  >
                    <button
                      type="button"
                      className={`triage-symptom ${
                        selected ? "is-selected" : ""
                      }`}
                      onClick={() => {
                        onFirstInteraction()

                        setSymptoms((previous) =>
                          previous.map(
                            (
                              value,
                              symptomIndex,
                            ) =>
                              symptomIndex === index
                                ? !value
                                : value,
                          ),
                        )
                      }}
                    >
                      {symptom}
                    </button>

                    {guided && (
                      <div
                        className="triage-chip-pointer"
                        aria-hidden="true"
                      >
                        <span className="triage-chip-ring" />

                        <svg
                          width="21"
                          height="25"
                          viewBox="0 0 30 34"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M4 3L25 19L16.5 21L13 30L4 3Z"
                            fill="#ffffff"
                            stroke="var(--primary)"
                            strokeWidth="1.5"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            <button
              type="button"
              className="triage-primary-button"
              onClick={() => goTo(2)}
            >
              Run AI analysis →
            </button>
          </div>
        )}

        {screen === 2 && (
          <div>
            <p className="triage-step-eyebrow">
              Step 2 of 3
            </p>

            <h3 className="triage-screen-title">
              AI diagnosis
            </h3>

            <p className="triage-screen-description">
              Open any card to see the AI reasoning and
              understand what shaped the confidence score.
            </p>

            {DIAGNOSES.map((diagnosis, index) => (
              <DiagnosisCard
                key={diagnosis.name}
                diagnosis={diagnosis}
                animate={animateDiagnosis}
                delay={index * 0.08}
                onDecision={handleDiagnosisDecision}
              />
            ))}

            <button
              type="button"
              className="triage-primary-button"
              onClick={() => goTo(3)}
            >
              Proceed to privacy checkpoint →
            </button>
          </div>
        )}

        {screen === 3 && (
          <div>
            <p className="triage-step-eyebrow">
              Step 3 of 3
            </p>

            <h3 className="triage-screen-title">
              Privacy checkpoint
            </h3>

            <p className="triage-screen-description">
              Before this case trains the AI, choose how
              the patient data is handled.
            </p>

            <div className="triage-decision-summary">
              <span>
                {wasOverridden
                  ? "Clinician override"
                  : "Approved AI recommendation"}
              </span>

              <strong>{approvedDiagnosis.name}</strong>
            </div>

            <div className="triage-privacy-card">
              <div className="triage-privacy-heading">
                <div className="triage-lock-icon">
                  🔒
                </div>

                <div>
                  <h4>
                    Data privacy decision required
                  </h4>

                  <p>
                    This case is a valuable training signal
                    for the diagnostic model.
                  </p>
                </div>
              </div>

              <div className="triage-privacy-note">
                The AI flagged this case as clinically
                significant. You must choose how the
                underlying patient data is handled before
                submission. The decision is logged for
                review.
              </div>

              {[
                {
                  id: "synth" as const,
                  icon: "✨",
                  title:
                    "Generate synthetic equivalent",
                  description:
                    "Real data stays inside the hospital. A privacy-safe synthetic version is created for training.",
                },
                {
                  id: "real" as const,
                  icon: "🗄️",
                  title:
                    "Use anonymised real data",
                  description:
                    "Patient identifiers are removed before the record is used for training.",
                },
              ].map((option) => {
                const selected =
                  privacyChoice === option.id

                return (
                  <button
                    key={option.id}
                    type="button"
                    className={`triage-privacy-option ${
                      selected ? "is-selected" : ""
                    }`}
                    onClick={() =>
                      setPrivacyChoice(option.id)
                    }
                  >
                    <div className="triage-privacy-option-left">
                      <div className="triage-option-icon">
                        {option.icon}
                      </div>

                      <div>
                        <div className="triage-option-title">
                          {option.title}
                        </div>

                        <div className="triage-option-description">
                          {option.description}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`triage-radio ${
                        selected
                          ? "is-selected"
                          : ""
                      }`}
                    >
                      {selected && <span />}
                    </span>
                  </button>
                )
              })}
            </div>

            {privacyChoice === "synth" && (
              <div className="triage-synthetic-preview">
                <p className="triage-synthetic-title">
                  ✨ Synthetic record preview
                </p>

                {[
                  {
                    label: "Name",
                    original: "Maria S.",
                    synthetic: "Patient_7829F",
                  },
                  {
                    label: "DOB",
                    original: "14 Mar 1966",
                    synthetic: "±3.2yr variance",
                  },
                  {
                    label: "BP",
                    original: "118/82",
                    synthetic: "121/79 (±noise)",
                  },
                  {
                    label: "Diagnosis",
                    original: null,
                    synthetic:
                      "AMI pattern preserved ✓",
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="triage-synthetic-row"
                  >
                    <span className="triage-synthetic-label">
                      {row.label}
                    </span>

                    {row.original && (
                      <span className="triage-original-value">
                        {row.original}
                      </span>
                    )}

                    <span className="triage-synthetic-value">
                      {row.synthetic}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              className="triage-primary-button"
              onClick={() => goTo(4)}
            >
              Confirm and submit →
            </button>
          </div>
        )}

        {screen === 4 && (
          <div className="triage-complete-wrapper">
            <div className="triage-complete-card">
              <div className="triage-complete-icon">
                ✓
              </div>

              <h3>Case submitted</h3>

              <p>
                {wasOverridden
                  ? "Clinician override recorded. "
                  : "AI diagnosis approved. "}
                {privacyChoice === "synth"
                  ? "Synthetic data generated and queued for model training. "
                  : "Anonymised real data queued for model training. "}
                Patient privacy preserved and the audit log
                updated.
              </p>

              <div className="triage-complete-tags">
                {[
                  `${approvedDiagnosis.name} · ${approvedDiagnosis.confidence}% AI confidence`,
                  wasOverridden
                    ? "Clinician override logged"
                    : "AI recommendation approved",
                  privacyChoice === "synth"
                    ? "Synthetic data used"
                    : "Anonymised data used",
                  "Privacy decision logged",
                ].map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>

              <button
                type="button"
                className="triage-secondary-button"
                onClick={reset}
              >
                Start new case →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Prototype footer */}
      <div className="triage-prototype-footer">
        <div className="triage-footer-hint">
          <span />

          {HINTS[screen as number]}
        </div>

        {(screen as number) > 1 &&
          (screen as number) < 4 && (
            <button
              type="button"
              className="triage-back-button"
              onClick={() =>
                goTo((screen - 1) as Screen)
              }
            >
              ← Back
            </button>
          )}
      </div>
    </div>
  )
}

function SparkLines({
  visible,
}: {
  visible: boolean
}) {
  if (!visible) return null

  return (
    <div
      className="triage-sparks"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 62 58"
        width="62"
        height="58"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          className="triage-spark-line"
          d="M18 27L7 23"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />

        <path
          className="triage-spark-line"
          d="M27 17L23 5"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />

        <path
          className="triage-spark-line"
          d="M38 22L48 13"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

export function TriageSection({ compact = false }: { compact?: boolean } = {}) {
  const sectionRef = useRef<HTMLElement>(null)

  const [visible, setVisible] = useState(false)
  const [hasInteracted, setHasInteracted] =
    useState(false)

  const [showFirstVisitCue, setShowFirstVisitCue] =
    useState(false)

  useEffect(() => {
    const hasSeenCue = window.localStorage.getItem(
      "farah-triage-interaction-cue-seen",
    )

    if (!hasSeenCue) {
      setShowFirstVisitCue(true)

      window.localStorage.setItem(
        "farah-triage-interaction-cue-seen",
        "true",
      )
    }
  }, [])

  useEffect(() => {
    const element = sectionRef.current

    if (!element) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      {
        threshold: 0.08,
      },
    )

    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  function registerInteraction() {
    setHasInteracted(true)
    setShowFirstVisitCue(false)
  }

  return (
    <>
      <style>{`
        @keyframes triageFadeUp {
          from {
            opacity: 0;
            transform: translateY(18px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes triageCardIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes triageWindowPulse {
          0%,
          100% {
            border-color: color-mix(
              in oklch,
              var(--primary) 48%,
              transparent
            );

            box-shadow:
              0 0 0 1px color-mix(
                in oklch,
                var(--primary) 22%,
                transparent
              ),
              0 0 22px color-mix(
                in oklch,
                var(--primary) 24%,
                transparent
              ),
              0 0 58px color-mix(
                in oklch,
                var(--primary) 14%,
                transparent
              ),
              0 20px 70px rgba(0, 0, 0, 0.34);
          }

          50% {
            border-color: color-mix(
              in oklch,
              var(--primary) 88%,
              white 8%
            );

            box-shadow:
              0 0 0 1px color-mix(
                in oklch,
                var(--primary) 48%,
                transparent
              ),
              0 0 34px color-mix(
                in oklch,
                var(--primary) 48%,
                transparent
              ),
              0 0 86px color-mix(
                in oklch,
                var(--primary) 24%,
                transparent
              ),
              0 24px 78px rgba(0, 0, 0, 0.4);
          }
        }

        @keyframes triageAmbientPulse {
          0%,
          100% {
            opacity: 0.62;
          }

          50% {
            opacity: 1;
          }
        }

        @keyframes triageSparkPulse {
          0%,
          100% {
            opacity: 0.35;
          }

          45% {
            opacity: 1;
          }

          70% {
            opacity: 0.62;
          }
        }

        @keyframes triageChipPointer {
          0%,
          35%,
          100% {
            opacity: 0.72;
            transform:
              translate(-3px, 6px)
              rotate(-13deg);
          }

          48% {
            opacity: 1;
            transform:
              translate(1px, -2px)
              rotate(-9deg)
              scale(0.92);
          }

          62% {
            opacity: 0.85;
            transform:
              translate(-1px, 2px)
              rotate(-11deg);
          }
        }

        @keyframes triageChipRing {
          0%,
          40%,
          100% {
            opacity: 0;
            transform: scale(0.55);
          }

          50% {
            opacity: 0.72;
            transform: scale(1);
          }

          70% {
            opacity: 0;
            transform: scale(1.6);
          }
        }

        @keyframes triageSymptomPulse {
          0%,
          100% {
            transform: translateY(0);
          }

          50% {
            transform: translateY(-1px);
          }
        }


        .triage-cue-slot {
          display: flex;
          min-height: 74px;
          align-items: center;
        }

        .triage-cue-content {
          display: flex;
          align-items: center;
          gap: 9px;
          color: var(--primary);
          font-size: 13px;
          font-weight: 500;
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
          transition:
            opacity 0.3s ease,
            visibility 0.3s ease,
            transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .triage-cue-content.is-hidden {
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transform: translateY(-4px);
        }

        .triage-reveal {
          opacity: 0;
        }

        .triage-reveal.is-visible {
          animation:
            triageFadeUp 0.8s
            cubic-bezier(0.22, 1, 0.36, 1)
            forwards;
        }

        .triage-reveal.delay-one.is-visible {
          animation-delay: 0.1s;
        }

        .triage-reveal.delay-two.is-visible {
          animation-delay: 0.22s;
        }

        .triage-window {
          animation:
            triageWindowPulse 2.2s
            ease-in-out
            infinite;
          transition:
            border-color 0.3s ease,
            box-shadow 0.3s ease;
          will-change:
            border-color,
            box-shadow;
        }

        .triage-window:hover,
        .triage-window:focus-within {
          border-color: color-mix(
            in oklch,
            var(--primary) 96%,
            white 10%
          ) !important;

          box-shadow:
            0 0 0 1px color-mix(
              in oklch,
              var(--primary) 58%,
              transparent
            ),
            0 0 42px color-mix(
              in oklch,
              var(--primary) 54%,
              transparent
            ),
            0 0 100px color-mix(
              in oklch,
              var(--primary) 28%,
              transparent
            ),
            0 28px 86px rgba(0, 0, 0, 0.42) !important;
        }

        .triage-ambient {
          animation:
            triageAmbientPulse 2.2s
            ease-in-out
            infinite;
          will-change: opacity;
        }

        .triage-sparks {
          position: absolute;
          top: -26px;
          right: -28px;
          z-index: 4;
          width: 62px;
          height: 58px;
          color: var(--primary);
          pointer-events: none;
        }

        .triage-spark-line {
          transform-box: fill-box;
          transform-origin: center;
          animation:
            triageSparkPulse 1.5s
            ease-in-out
            infinite;
        }

        .triage-spark-line:nth-child(2) {
          animation-delay: 0.16s;
        }

        .triage-spark-line:nth-child(3) {
          animation-delay: 0.32s;
        }

        .triage-chip-pointer {
          position: absolute;
          left: 50%;
          top: calc(100% + 9px);
          z-index: 6;
          pointer-events: none;
          animation:
            triageChipPointer 2.7s
            ease-in-out
            infinite;
          transform-origin: top left;
        }

        .triage-chip-pointer svg {
          display: block;
          filter:
            drop-shadow(
              0 3px 5px rgba(0, 0, 0, 0.16)
            );
        }

        .triage-chip-ring {
          position: absolute;
          left: -7px;
          top: -8px;
          width: 22px;
          height: 22px;
          border:
            1px solid color-mix(
              in oklch,
              var(--primary) 58%,
              transparent
            );
          border-radius: 50%;
          animation:
            triageChipRing 2.7s
            ease-out
            infinite;
          transform-origin: center;
        }

        .triage-guided-symptom {
          animation:
            triageSymptomPulse 2.7s
            ease-in-out
            infinite;
        }

        .triage-guided-symptom button {
          border-color:
            color-mix(
              in oklch,
              var(--primary) 55%,
              transparent
            ) !important;

          box-shadow:
            0 0 0 3px
            color-mix(
              in oklch,
              var(--primary) 9%,
              transparent
            );
        }

        /*
          Light prototype interface.
          These styles deliberately use prototype tokens.
        */

        .triage-prototype {
          display: flex;
          flex-direction: column;
          height: 600px;
          background:
            var(--prototype-background);
          color:
            var(--prototype-foreground);
        }

        .triage-titlebar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
          padding: 10px 16px;
          border-bottom:
            1px solid var(--prototype-border);
          background:
            linear-gradient(
              to bottom,
              #ffffff,
              #f8faff
            );
        }

        .triage-titlebar-left,
        .triage-brand,
        .triage-traffic-lights {
          display: flex;
          align-items: center;
        }

        .triage-titlebar-left {
          gap: 12px;
        }

        .triage-traffic-lights {
          gap: 6px;
        }

        .triage-traffic-lights span {
          width: 11px;
          height: 11px;
          flex-shrink: 0;
          border-radius: 50%;
        }

        .triage-brand {
          gap: 7px;
          color: #374151;
          font-size: 12px;
          font-weight: 500;
        }

        .triage-brand-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 20px;
          height: 20px;
          flex-shrink: 0;
          border-radius: 5px;
          background: var(--primary);
          color: var(--primary-foreground);
          font-size: 10px;
          font-weight: 700;
        }

        .triage-stepper {
          display: flex;
          flex-shrink: 0;
          overflow-x: auto;
          padding: 0 16px;
          border-bottom:
            1px solid var(--prototype-border);
          background: #ffffff;
        }

        .triage-step-wrapper {
          display: flex;
          align-items: center;
        }

        .triage-step {
          display: flex;
          align-items: center;
          gap: 7px;
          flex-shrink: 0;
          padding: 10px 14px;
          border: 0;
          border-bottom:
            2px solid transparent;
          background: transparent;
          color: #9aa3b0;
          cursor: default;
          font-family:
            var(--font-geist), sans-serif;
          font-size: 12px;
          white-space: nowrap;
          transition:
            color 0.2s ease,
            border-color 0.2s ease;
        }

        .triage-step.is-active {
          border-bottom-color: var(--primary);
          color: var(--primary);
        }

        .triage-step.is-complete {
          color: #16a34a;
          cursor: pointer;
        }

        .triage-step-number {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 18px;
          height: 18px;
          flex-shrink: 0;
          border: 1.5px solid currentColor;
          border-radius: 50%;
          font-size: 10px;
          font-weight: 600;
        }

        .triage-step.is-complete
          .triage-step-number {
          border-color: #16a34a;
          background: #16a34a;
          color: #ffffff;
        }

        .triage-step-connector {
          width: 20px;
          height: 1px;
          flex-shrink: 0;
          background: #d0d7e3;
        }

        .triage-prototype-body {
          flex: 1;
          overflow-y: auto;
          overflow-x: hidden;
          overscroll-behavior: contain;
          -webkit-overflow-scrolling: touch;
          -ms-overflow-style: none;
          scrollbar-width: none;
          padding: 20px;
          animation:
            triageFadeUp 0.3s
            cubic-bezier(0.22, 1, 0.36, 1)
            both;
        }

        .triage-prototype-body::-webkit-scrollbar {
          display: none;
          width: 0;
          height: 0;
        }

        .triage-prototype-body::-webkit-scrollbar-track,
        .triage-prototype-body::-webkit-scrollbar-thumb,
        .triage-prototype-body::-webkit-scrollbar-corner {
          display: none;
          background: transparent;
        }

        .triage-stepper {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

        .triage-stepper::-webkit-scrollbar {
          display: none;
          width: 0;
          height: 0;
        }

        .triage-step-eyebrow {
          margin-bottom: 5px;
          color: var(--prototype-muted);
          font-size: 10px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        .triage-screen-title {
          margin: 0 0 3px;
          color: var(--prototype-foreground);
          font-size: 17px;
          font-weight: 600;
        }

        .triage-screen-description {
          margin-bottom: 16px;
          color: var(--prototype-muted);
          font-size: 12px;
          line-height: 1.5;
        }

        .triage-patient-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-bottom: 12px;
        }

        .triage-field-label {
          margin-bottom: 5px;
          color: var(--prototype-muted);
          font-size: 10px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        .triage-field {
          padding: 9px 11px;
          border:
            1px solid var(--prototype-border);
          border-radius: 8px;
          background: #f8faff;
          color: var(--prototype-foreground);
          font-size: 13px;
        }

        .triage-field-blue {
          border-color:
            color-mix(
              in oklch,
              var(--primary) 35%,
              white
            );
          background:
            color-mix(
              in oklch,
              var(--primary) 8%,
              white
            );
          color: var(--primary);
          font-weight: 500;
        }

        .triage-vitals-grid {
          display: grid;
          grid-template-columns:
            repeat(4, minmax(0, 1fr));
          gap: 8px;
          margin-bottom: 16px;
        }

        .triage-vital-card {
          padding: 10px 8px;
          border:
            1px solid var(--prototype-border);
          border-radius: 10px;
          background: #ffffff;
          text-align: center;
        }

        .triage-vital-value {
          margin-bottom: 2px;
          color: var(--prototype-foreground);
          font-size: 15px;
          font-weight: 600;
        }

        .triage-vital-value.is-warning {
          color: #b45309;
        }

        .triage-vital-value.is-danger {
          color: #dc2626;
        }

        .triage-vital-label {
          color: var(--prototype-muted);
          font-size: 10px;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }

        .triage-symptoms {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-bottom: 18px;
        }

        .triage-symptom-wrapper {
          position: relative;
        }

        .triage-symptom {
          padding: 5px 11px;
          border:
            1px solid var(--prototype-border);
          border-radius: 999px;
          background: #ffffff;
          color: var(--prototype-muted);
          cursor: pointer;
          font-family: inherit;
          font-size: 12px;
          transition:
            transform 0.2s ease,
            border-color 0.2s ease,
            background 0.2s ease,
            box-shadow 0.2s ease;
          user-select: none;
        }

        .triage-symptom.is-selected {
          border-color:
            color-mix(
              in oklch,
              var(--primary) 35%,
              white
            );
          background:
            color-mix(
              in oklch,
              var(--primary) 8%,
              white
            );
          color: var(--primary);
          font-weight: 500;
        }

        .triage-primary-button {
          width: 100%;
          padding: 10px;
          border: 0;
          border-radius: 8px;
          background: var(--primary);
          color: var(--primary-foreground);
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          transition:
            opacity 0.2s ease,
            transform 0.2s ease;
        }

        .triage-primary-button:hover {
          opacity: 0.9;
          transform: translateY(-1px);
        }

        .triage-diagnosis-card {
          margin-bottom: 10px;
          padding: 14px;
          border:
            1.5px solid var(--prototype-border);
          border-radius: 12px;
          background: #ffffff;
          cursor: pointer;
          box-shadow:
            0 1px 3px rgba(0, 0, 0, 0.04);
          transition:
            border-color 0.2s ease,
            box-shadow 0.2s ease,
            transform 0.2s ease;
        }

        .triage-diagnosis-card:hover {
          transform: translateY(-1px);
          border-color:
            color-mix(
              in oklch,
              var(--primary) 35%,
              var(--prototype-border)
            );
        }

        .triage-diagnosis-card.is-open {
          border-color: var(--primary);
          box-shadow:
            0 2px 14px
            color-mix(
              in oklch,
              var(--primary) 10%,
              transparent
            );
        }

        .triage-diagnosis-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 10px;
        }

        .triage-diagnosis-identity {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .triage-rank {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 22px;
          height: 22px;
          flex-shrink: 0;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 700;
        }

        .triage-diagnosis-name {
          color: var(--prototype-foreground);
          font-size: 13px;
          font-weight: 600;
        }

        .triage-diagnosis-meta {
          margin-top: 1px;
          color: var(--prototype-muted);
          font-size: 11px;
        }

        .triage-confidence-badge {
          padding: 2px 8px;
          border: 1px solid;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 600;
        }

        .triage-confidence-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        }

        .triage-confidence-label {
          min-width: 88px;
          color: var(--prototype-muted);
          font-family:
            var(--font-geist-mono), monospace;
          font-size: 11px;
        }

        .triage-confidence-track {
          flex: 1;
          height: 3px;
          overflow: hidden;
          border-radius: 999px;
          background: var(--prototype-border);
        }

        .triage-confidence-fill {
          height: 100%;
          border-radius: 999px;
          transition:
            width 0.9s
            cubic-bezier(0.22, 1, 0.36, 1);
        }

        .triage-confidence-value {
          min-width: 30px;
          text-align: right;
          font-family:
            var(--font-geist-mono), monospace;
          font-size: 11px;
          font-weight: 600;
        }

        .triage-reasoning-button {
          display: flex;
          align-items: center;
          gap: 5px;
          margin-top: 4px;
          padding: 0;
          border: 0;
          background: transparent;
          color: var(--primary);
          cursor: pointer;
          font-family: inherit;
          font-size: 11px;
        }

        .triage-reasoning-arrow {
          display: inline-block;
          font-size: 9px;
          transition: transform 0.2s ease;
        }

        .triage-reasoning-panel {
          margin-top: 10px;
          padding: 10px 12px;
          border-left:
            2px solid var(--primary);
          border-radius: 8px;
          background:
            color-mix(
              in oklch,
              var(--primary) 7%,
              white
            );
          color: #374151;
          font-size: 12px;
          line-height: 1.6;
          animation:
            triageFadeUp 0.2s ease both;
        }

        .triage-verification-warning {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          margin-top: 8px;
          padding: 3px 9px;
          border: 1px solid #fcd34d;
          border-radius: 999px;
          background: #fffbeb;
          color: #b45309;
          font-size: 11px;
        }

        .triage-diagnosis-actions {
          display: flex;
          gap: 8px;
          margin-top: 12px;
        }

        .triage-approve-button,
        .triage-override-button {
          flex: 1;
          padding: 8px;
          border-radius: 8px;
          cursor: pointer;
          font-family: inherit;
          font-size: 12px;
        }

        .triage-approve-button {
          border: 1px solid #86efac;
          background: #f0fdf4;
          color: #16a34a;
          font-weight: 600;
          transition:
            color 0.15s ease,
            background 0.15s ease;
        }

        .triage-approve-button:hover {
          background: #16a34a;
          color: #ffffff;
        }

        .triage-override-button {
          border:
            1px solid var(--prototype-border);
          background: transparent;
          color: var(--prototype-muted);
        }

        .triage-override-button:hover {
          border-color: var(--primary);
          color: var(--primary);
        }

        .triage-override-panel {
          margin-top: 10px;
          padding: 12px;
          border: 1px solid var(--prototype-border);
          border-radius: 10px;
          background: #f8faff;
          animation: triageFadeUp 0.2s ease both;
        }

        .triage-override-title {
          margin: 0 0 3px;
          color: var(--prototype-foreground);
          font-size: 12px;
          font-weight: 600;
        }

        .triage-override-description {
          margin: 0 0 10px;
          color: var(--prototype-muted);
          font-size: 11px;
          line-height: 1.45;
        }

        .triage-override-options {
          display: grid;
          gap: 7px;
        }

        .triage-override-option {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          width: 100%;
          padding: 9px 10px;
          border: 1px solid var(--prototype-border);
          border-radius: 8px;
          background: #ffffff;
          color: var(--prototype-muted);
          cursor: pointer;
          font-family: inherit;
          font-size: 11px;
          text-align: left;
          transition:
            border-color 0.15s ease,
            background 0.15s ease;
        }

        .triage-override-option:hover {
          border-color: var(--primary);
          background:
            color-mix(
              in oklch,
              var(--primary) 5%,
              white
            );
        }

        .triage-override-option span:first-child {
          display: grid;
          gap: 2px;
        }

        .triage-override-option strong {
          color: var(--prototype-foreground);
          font-size: 12px;
          font-weight: 600;
        }

        .triage-override-option small {
          color: var(--prototype-muted);
          font-size: 10px;
        }

        .triage-decision-summary {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 12px;
          padding: 9px 12px;
          border: 1px solid var(--prototype-border);
          border-radius: 9px;
          background: #f8faff;
          color: var(--prototype-muted);
          font-size: 11px;
        }

        .triage-decision-summary strong {
          color: var(--prototype-foreground);
          font-size: 12px;
          text-align: right;
        }

        .triage-privacy-card {
          margin-bottom: 14px;
          padding: 16px;
          border:
            1.5px solid
            color-mix(
              in oklch,
              var(--primary) 40%,
              white
            );
          border-radius: 12px;
          background: #ffffff;
        }

        .triage-privacy-heading {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
        }

        .triage-lock-icon,
        .triage-option-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .triage-lock-icon {
          width: 34px;
          height: 34px;
          border:
            1px solid
            color-mix(
              in oklch,
              var(--primary) 40%,
              white
            );
          border-radius: 8px;
          background:
            color-mix(
              in oklch,
              var(--primary) 8%,
              white
            );
          font-size: 16px;
        }

        .triage-privacy-heading h4 {
          margin: 0;
          color: var(--prototype-foreground);
          font-size: 13px;
          font-weight: 600;
        }

        .triage-privacy-heading p {
          margin-top: 2px;
          color: var(--prototype-muted);
          font-size: 11px;
        }

        .triage-privacy-note {
          margin-bottom: 14px;
          padding: 10px 12px;
          border:
            1px solid var(--prototype-border);
          border-radius: 8px;
          background: #f8faff;
          color: var(--prototype-muted);
          font-size: 12px;
          line-height: 1.65;
        }

        .triage-privacy-option {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          width: 100%;
          margin-bottom: 8px;
          padding: 11px 13px;
          border:
            1.5px solid var(--prototype-border);
          border-radius: 10px;
          background: #f8faff;
          cursor: pointer;
          font-family: inherit;
          text-align: left;
          transition:
            border-color 0.2s ease,
            background 0.2s ease;
        }

        .triage-privacy-option.is-selected {
          border-color:
            color-mix(
              in oklch,
              var(--primary) 40%,
              white
            );
          background:
            color-mix(
              in oklch,
              var(--primary) 7%,
              white
            );
        }

        .triage-privacy-option-left {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .triage-option-icon {
          width: 30px;
          height: 30px;
          border-radius: 7px;
          background: #f0fdfa;
          font-size: 14px;
        }

        .triage-option-title {
          color: var(--prototype-foreground);
          font-size: 12px;
          font-weight: 500;
        }

        .triage-option-description {
          margin-top: 1px;
          color: var(--prototype-muted);
          font-size: 11px;
          line-height: 1.4;
        }

        .triage-radio {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 17px;
          height: 17px;
          flex-shrink: 0;
          border:
            2px solid var(--prototype-border);
          border-radius: 50%;
          transition:
            border-color 0.2s ease,
            background 0.2s ease;
        }

        .triage-radio.is-selected {
          border-color: var(--primary);
          background: var(--primary);
        }

        .triage-radio span {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #ffffff;
        }

        .triage-synthetic-preview {
          margin-bottom: 14px;
          padding: 13px;
          border: 1px solid #99f6e4;
          border-radius: 10px;
          background: #f0fdfa;
          animation:
            triageFadeUp 0.3s ease both;
        }

        .triage-synthetic-title {
          margin-bottom: 10px;
          color: #0d9488;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        .triage-synthetic-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 5px 0;
          border-bottom: 1px solid #99f6e4;
          font-size: 12px;
        }

        .triage-synthetic-label {
          min-width: 60px;
          color: var(--prototype-muted);
          font-size: 11px;
        }

        .triage-original-value {
          color: #dc2626;
          text-decoration: line-through;
          opacity: 0.7;
        }

        .triage-synthetic-value {
          color: #0d9488;
          font-family:
            var(--font-geist-mono), monospace;
          font-size: 11px;
        }

        .triage-complete-wrapper {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 380px;
          animation:
            triageFadeUp 0.5s
            cubic-bezier(0.22, 1, 0.36, 1)
            both;
        }

        .triage-complete-card {
          width: 100%;
          max-width: 380px;
          padding: 28px 24px;
          border: 1.5px solid #86efac;
          border-radius: 14px;
          background: #ffffff;
          text-align: center;
          box-shadow:
            0 4px 24px
            rgba(22, 163, 74, 0.08);
        }

        .triage-complete-icon {
          margin-bottom: 12px;
          color: #16a34a;
          font-size: 40px;
        }

        .triage-complete-card h3 {
          margin-bottom: 8px;
          color: #16a34a;
          font-size: 16px;
          font-weight: 600;
        }

        .triage-complete-card p {
          margin-bottom: 18px;
          color: var(--prototype-muted);
          font-size: 13px;
          line-height: 1.65;
        }

        .triage-complete-tags {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 6px;
          margin-bottom: 18px;
        }

        .triage-complete-tags span {
          padding: 4px 11px;
          border:
            1px solid var(--prototype-border);
          border-radius: 999px;
          background: #f8f9fb;
          color: var(--prototype-muted);
          font-size: 11px;
        }

        .triage-secondary-button,
        .triage-back-button {
          border:
            1px solid var(--prototype-border);
          background: transparent;
          color: var(--prototype-muted);
          cursor: pointer;
          font-family: inherit;
        }

        .triage-secondary-button {
          width: 100%;
          padding: 9px;
          border-radius: 8px;
          font-size: 12px;
        }

        .triage-prototype-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
          gap: 12px;
          padding: 9px 20px;
          border-top:
            1px solid var(--prototype-border);
          background: #ffffff;
        }

        .triage-footer-hint {
          display: flex;
          align-items: center;
          gap: 5px;
          color: var(--prototype-muted);
          font-size: 11px;
        }

        .triage-footer-hint span {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: var(--primary);
        }

        .triage-back-button {
          padding: 5px 11px;
          border-radius: 7px;
          font-size: 11px;
        }

        @media (max-width: 820px) {
          .triage-intro-grid {
            grid-template-columns: 1fr !important;
            gap: 28px !important;
          }

          .triage-sparks {
            right: -6px;
          }

          .triage-chip-pointer {
            display: none;
          }
        }

        @media (max-width: 620px) {
          .triage-patient-grid {
            grid-template-columns: 1fr;
          }

          .triage-vitals-grid {
            grid-template-columns:
              repeat(2, minmax(0, 1fr));
          }

          .triage-diagnosis-header {
            align-items: flex-start;
          }

          .triage-diagnosis-actions,
          .triage-decision-summary {
            align-items: stretch;
            flex-direction: column;
          }

          .triage-decision-summary strong {
            text-align: left;
          }

          .triage-prototype-footer {
            align-items: flex-start;
            flex-direction: column;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .triage-reveal,
          .triage-reveal.is-visible,
          .triage-window,
          .triage-ambient,
          .triage-spark-line,
          .triage-chip-pointer,
          .triage-chip-ring,
          .triage-guided-symptom {
            opacity: 1 !important;
            transform: none !important;
            animation: none !important;
            transition: none !important;
          }
        }

        .triage-compact > div { max-width: 1000px; }
        .triage-modal-intro { margin-bottom: 20px; }
        .triage-modal-intro h2 { font-size: 24px; line-height: 1.2; letter-spacing: -0.035em; margin: 0 0 7px; }
        .triage-modal-intro p { font-size: 13px; line-height: 1.5; color: #666; margin: 0; }
        .triage-compact .triage-reveal { opacity: 1; animation: none; transform: none; }
        .triage-compact .triage-reveal:nth-child(2), .triage-compact .triage-cue-slot, .triage-compact .triage-ambient, .triage-compact .triage-sparks, .triage-compact > div > p:last-child { display: none; }
        .triage-compact .triage-window { animation: none; box-shadow: none !important; }
        .triage-compact .triage-prototype { height: clamp(330px, calc(92dvh - 180px), 540px); }
        .triage-compact .triage-prototype-body { padding: 12px 16px; }
        .triage-compact .triage-screen-description { margin-bottom: 10px; }
        .triage-compact .triage-patient-grid { margin-bottom: 8px; }
        .triage-compact .triage-privacy-note { margin-bottom: 8px; padding: 6px 10px; }
        .triage-compact .triage-privacy-option { padding: 7px 10px; }
        .triage-compact .triage-complete-wrapper { min-height: 0; }
        @media (max-width: 640px) { .triage-compact .triage-prototype { height: max(420px, calc(94dvh - 120px)); } }
      `}</style>

      <section
        ref={sectionRef}
        //id="triage"
        id={compact ? undefined : "work"}
        className={compact ? "triage-compact text-foreground" : "border-t border-border/70 px-6 py-24 text-foreground md:py-32"}
      >
        <div className="mx-auto max-w-6xl">
          {compact && <div className="triage-modal-intro"><h2>Clinical decisions, with AI.</h2><p>Explore diagnostic reasoning, clinician control and patient data privacy. Simulated case.</p></div>}
          {/* Section introduction */}
          <div
            className={`triage-reveal ${
              visible ? "is-visible" : ""
            }`}
          >
            <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              Live prototype
            </p>

            <div className="triage-intro-grid grid items-end gap-[72px] lg:grid-cols-[0.9fr_1.1fr]">
              <h2 className="max-w-[480px] font-serif text-[clamp(2.35rem,4vw,3.35rem)] font-normal leading-[1.02] tracking-[-0.025em] text-foreground">
                A clinical AI tool
                <br />

                <em className="text-foreground">
                  you can actually use.
                </em>
              </h2>

              <div>
                <div className="grid gap-[7px] text-[15px] leading-[1.55] text-secondary-foreground">
                  <p>Select symptoms.</p>
                  <p>
                    Let the AI suggest a diagnosis.
                  </p>
                  <p>
                    Open any result to see why.
                  </p>
                  <p>
                    Choose how patient data is shared.
                  </p>
                </div>

                <p className="mt-[17px] max-w-[560px] text-[13px] leading-relaxed text-muted-foreground">
                  The synthetic-data step lets hospitals
                  improve the model without sharing an
                  identifiable patient record.
                </p>
              </div>
            </div>
          </div>

          <div
            className={`triage-cue-slot triage-reveal delay-one ${
              visible ? "is-visible" : ""
            }`}
          >
            <div
              className={`triage-cue-content ${
                hasInteracted ? "is-hidden" : ""
              }`}
              aria-hidden={hasInteracted}
            >
              <span
                aria-hidden="true"
                className="size-[7px] shrink-0 rounded-full bg-primary shadow-[0_0_14px_color-mix(in_oklch,var(--primary)_50%,transparent)]"
              />

              <span>
                Try it yourself. Start by selecting a
                symptom.
              </span>
            </div>
          </div>

          {/* Prototype */}
          <div
            className={`triage-reveal delay-two ${
              visible ? "is-visible" : ""
            }`}
          >
            <div className="relative">
              <div
                aria-hidden="true"
                className="triage-ambient absolute -inset-[26px] z-0 rounded-[34px]"
                style={{
                  pointerEvents: "none",
                  background:
                    "radial-gradient(ellipse at 50% 0%, color-mix(in oklch, var(--primary) 42%, transparent) 0%, transparent 58%), radial-gradient(ellipse at 100% 50%, color-mix(in oklch, var(--primary) 34%, transparent) 0%, transparent 55%), radial-gradient(ellipse at 50% 100%, color-mix(in oklch, var(--primary) 42%, transparent) 0%, transparent 58%), radial-gradient(ellipse at 0% 50%, color-mix(in oklch, var(--primary) 34%, transparent) 0%, transparent 55%)",
                  filter: "blur(22px)",
                }}
              />

              <SparkLines visible />

              <div
                className="triage-window prototype-canvas relative z-[1] overflow-hidden rounded-2xl"
                style={{
                  border:
                    "1px solid color-mix(in oklch, var(--primary) 58%, transparent)",
                }}
              >
                <TriagePrototype
                  showInteractionCue={
                    !hasInteracted &&
                    showFirstVisitCue
                  }
                  onFirstInteraction={
                    registerInteraction
                  }
                />
              </div>
            </div>
          </div>

          <p className="mt-6 text-xs text-muted-foreground" />
        </div>
      </section>
    </>
  )
}