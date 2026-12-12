# Triage — Clinical intelligence. Patient privacy.

A standalone **interactive design prototype** exploring clinical AI decision support, human oversight, synthetic patient records and data governance.

**Built for design research and portfolio demonstrations. Not a medical device or clinical decision tool.** All patient information, diagnostic results, confidence scores, transformations, and governance decisions are simulated. No genuine anonymization, risk measurement, machine learning, model retraining, patient processing, or backend persistence occurs.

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
2. **Synthetic Data Lab:** Fictional source-versus-transformed record, adjustable example transformation intensity and clearly labeled hypothetical utility/privacy trade-offs.
3. **Governance:** Explicit human approval, training eligibility decision and a session-only simulated audit timeline.

## Source preservation

`src/legacy/TriageSection.tsx` contains the original portfolio prototype, preserved in its original form. The independent application wraps and visually rebrands it rather than rewriting the clinical workflow.

## Deployment

The repository includes `.github/workflows/pages.yml` to publish the `dist` folder via GitHub Pages after the changes are merged to `main`.

GitHub Pages generally requires a public repository on GitHub Free. In **Settings → Pages**, choose **GitHub Actions** as the build and deployment source, then run the workflow on `main`. Publishing is a separate step; committing a development branch does not make the demo live.

Expected site: https://farah-zainab.github.io/clinical-ai-triage/

Designed by Farah Zainab • https://www.farahzainab.com/
