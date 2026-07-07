# ChainTrace AI — IPDR Investigation Console

A working React + Tailwind CSS prototype for automated IPDR (Internet Protocol
Detail Record) investigation, built to satisfy every requirement in the
problem statement: multi-format parsing, schema normalization, A/B-party
extraction, communication graphing, AI-style anomaly detection, search,
a unified dashboard, and a tamper-evident evidence chain.

## What's inside

This is a **real, multi-file React project** (not a single HTML file) built
with [Vite](https://vitejs.dev):

```
chaintrace-ai/
├── index.html                     entry HTML
├── package.json                   dependencies & scripts
├── vite.config.js                 build tool config
├── tailwind.config.js             design tokens (colors, fonts, animation)
├── postcss.config.js
└── src/
    ├── main.jsx                   React entry point
    ├── App.jsx                    layout + view routing
    ├── index.css                  Tailwind directives + global styles
    ├── state/
    │   └── CaseContext.jsx        global app state (React Context + useReducer)
    ├── utils/
    │   ├── parser.js              multi-format IPDR parser & column normalizer
    │   ├── riskAnalysis.js        anomaly detection + risk scoring engine
    │   ├── hash.js                SHA-256 hashing (Web Crypto API) for custody chain
    │   ├── exportCsv.js           CSV export
    │   ├── sampleData.js          demo dataset generator
    │   └── format.js              date/number/hash display helpers
    └── components/
        ├── Topbar.jsx
        ├── Sidebar.jsx
        ├── ui/                    Card, Badge, Button, StatCard, ViewHead, EmptyState
        └── views/
            ├── Dashboard.jsx      Requirement 9 — unified dashboard
            ├── Ingest.jsx         Requirement 1/2 — upload & parse CSV/TXT/JSON
            ├── Graph.jsx          Requirement 6 — D3 force-directed communication graph
            ├── Search.jsx         Requirement 8 — search & filter records
            ├── Alerts.jsx         Requirement 7 — AI detection & risk ranking
            └── Evidence.jsx       Requirement 10 — blockchain-style chain of custody
```

## Running it

You'll need [Node.js](https://nodejs.org) 18+ installed. Then, from this folder:

```bash
npm install
npm run dev
```

Vite will start a local dev server (usually `http://localhost:5173`) and open
it in your browser automatically.

To build a production bundle:

```bash
npm run build
npm run preview
```

## Using the prototype

1. Click **"Load sample dataset"** on the Dashboard (or Upload screen) to see
   the full pipeline run instantly on a generated demo dataset — no real IPDR
   file needed.
2. Or drag-and-drop / browse for your own `.csv`, `.txt`, or `.json` IPDR
   export on the **Upload & Parse** screen. Different operators' column names
   (e.g. `A-Party` vs `Sender` vs `Caller`) are auto-detected and normalized.
3. Explore the **Communication Graph** (drag nodes, scroll to zoom, click a
   node for details), the **AI Alerts** feed (night-time activity, fan-out
   bursts, short-call signalling patterns), **Search Records** (filter by
   number/IP/date/protocol/risk, export CSV), and **Chain of Custody** (every
   action is SHA-256 hashed and linked to the previous entry).

## Notes on the AI layer

The anomaly detection in `utils/riskAnalysis.js` is an explainable, rule-based
heuristic engine (not a trained ML model) — it's designed so every alert shows
investigators exactly *why* a number was flagged (e.g. "contacted 12 distinct
numbers within 15 minutes"). This keeps the demo fully self-contained in the
browser with zero backend, while mirroring the pattern-detection logic
described in the problem statement (night activity, short-call bursts,
fan-out behavior, wide contact networks). Swapping in a real Python/
scikit-learn service later just means replacing the contents of that one file
with an API call.

## Notes on "blockchain" evidence

The custody chain uses the browser's native Web Crypto `SHA-256` to link each
action (ingest, export, etc.) to the hash of the previous one — the same
core idea as a blockchain (any edit to history changes all downstream
hashes), without needing Solidity/Hardhat/a live chain for the demo.
