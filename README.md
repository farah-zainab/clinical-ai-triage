# Triage — Clinical intelligence. Patient privacy.

A standalone **interactive demonstration of selected product design work from a broader enterprise healthcare AI project**, focused on clinical decision support, clinician oversight and privacy-conscious use of health data.

**Professional work, illustrative demonstration:** The enterprise contribution was real, but this public demo represents only a selected part of a larger project. It is not a production clinical system or a medical device. The displayed patient information, diagnostic results, confidence scores, example transformations and governance actions are illustrative. No genuine anonymization, risk measurement, machine learning, model retraining, patient processing, or backend persistence occurs.


## Product design focus

This demonstration explores how a clinician can inspect a scripted recommendation, retain decision authority and encounter a privacy checkpoint before downstream use. The public presentation extensions illustrate governance concepts rather than implementing real clinical or privacy guarantees.

### Technical overview

React, TypeScript, Vite and Tailwind CSS. The repository defines a GitHub Pages build and deployment workflow. The package scripts provide development and production builds; no automated test script is declared. Clinical validity and accessibility conformance are not established by this demo.


## Scope and attribution

Triage shows a *selected workflow* from the author's enterprise healthcare AI design experience rather than a complete depiction of the original project. The separate Synthetic Data Lab and governance explorer were developed as presentation extensions for this public standalone demo. The exact enterprise project scope, outcomes and individual responsibilities are not exhaustively documented here, and should not be inferred from those extensions.

## Development

Requires Node.js 22+.

```bash
npm install
npm run dev
npm run build
```

Open the URL Vite prints. The deployment uses base path `/clinical-ai-triage/`.

## What to explore

1. **Clinical workflow:** Original interactive prototype with patient intake, explainable (scripted) diagnostic suggestions, clinician override and a privacy checkpoint.
2. **Synthetic Data Lab (demo extension):** Fictional source-versus-transformed record, conceptual transformation slider and discussion of privacy/utility trade-offs. Added to explain the concept, not represented as an exact enterprise-delivered screen.
3. **Governance (demo extension):** Illustrative human approval, training eligibility decision and session-only simulated audit timeline. Not represented as an exact enterprise-delivered screen.

## Source preservation

`src/legacy/TriageSection.tsx` contains the original portfolio prototype, preserved in its original form. The independent application wraps and visually rebrands it rather than rewriting the clinical workflow.

## Deployment

The repository includes `.github/workflows/pages.yml` to publish the `dist` folder via GitHub Pages after the changes are merged to `main`.

GitHub Pages generally requires a public repository on GitHub Free. In **Settings → Pages**, choose **GitHub Actions** as the build and deployment source, then run the workflow on `main`. Publishing is a separate step; committing a development branch does not make the demo live.

Expected site: https://farah-zainab.github.io/clinical-ai-triage/

Designed by Farah Zainab • https://www.farahzainab.com/
