# ArkLedger

> **A tactical financial-survival game designed to build young Bangladeshis' resilience to Mobile Financial Service (MFS) fraud.**

[![Event](https://img.shields.io/badge/Event-Aethermind%202026%20(BUCC)-062319)](#)
[![Track](https://img.shields.io/badge/Track%2004-Fintech%20%26%20Financial%20Inclusion-0E5A3E)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-0E5A3E)](LICENSE)
[![Phase](https://img.shields.io/badge/Phase-Round%201%20Static%20Mockup%20Only-informational)](#rulebook-compliance-notice)

## Round 1 Links

| Artifact | Status | Public link |
| :--- | :--- | :--- |
| Live static frontend mockup | Deployed — UI only | [Open mockup](https://arkledger.vercel.app) |
| Pitch deck (7-page PDF) | Public — anyone can view | [Open pitch deck](https://drive.google.com/file/d/1QGuYLD8FRr4NDyf1NA6qai1WuS6zzAA_/view?usp=sharing) |
| 3-minute video pitch | Public / Unlisted | [Watch pitch](https://www.youtube.com/shorts/8g9NdbHgpHc) |
| GitHub repository | Created on December 2, 2026 — MIT License | [View repository](https://github.com/aaaaaaa00n/ArkLedger/) |

<a id="rulebook-compliance-notice"></a>

> **Rulebook Compliance Notice (Pre–December 11, 2026)**  
> Before **December 11, 2026 at 12:00 PM**, this repository contains only the static Round 1 frontend mockup and documentation. It has no backend, database schema, live API integration, authentication system, or production financial-data storage. The full build and AI components described below are roadmap items unless and until they are explicitly marked as implemented in this repository.

## 1. The Problem

Digital-payment fraud and low financial literacy are barriers to safe financial inclusion in Bangladesh:

* **Fraud scale:** Bangladesh Bank recorded **81,423 payment-fraud cases in 2025** across MFS, cards, and cheques, involving **Tk 92.60 crore**, with only **10.7% recovered** ([Financial Express](https://thefinancialexpress.com.bd/)).
* **MFS exposure:** MFS accounted for approximately **88% (Tk 81.33 crore)** of reported losses, with only **8.7% recovered** ([Observer BD](https://www.observerbd.com/), November 2026).
* **Consumer vulnerability:** In one surveyed digital-finance population, **21%** experienced a fraud attempt during 12 months and **6%** lost money (median loss: **USD 17**), while only **32%** sought redress ([IPA FCPS Bangladesh](https://ipa.org.bd/)).
* **Account use and literacy:** Approximately **44%** of bank account holders made no deposit or withdrawal during a three-month period, and fewer than **4%** use MFS to pay bills, save, or pay merchants ([NFIS, 2025](https://nfis.gov.bd/)).
* **Trust bottleneck:** A Policy Research Institute survey of **7,279 MFS users across 45 districts** found that fraud limits MFS market expansion.

> Sources should be linked to the exact article or report, publication date, methodology, and population before any public or competition claim is finalized.

## 2. The Solution: Sanctuary Firewall Architecture

ArkLedger separates game simulation from real personal records through a **Sanctuary Firewall**: in-game failure never touches real financial records, and real-money tracking is never gamified or used as a basis for penalties.

### Zone A — Trial Arena: Learn and Play, with Zero Real Risk

* **CC-02: Signal Mimic — planned:** Present simulated Bangla and Romanized Bangla (Banglish) SMS and call transcripts. A planned classifier may tag manipulation tactics such as `urgency-fear`, `fake-KYC/suspension`, `fraudulent-reward`, `phishing-link`, or `impersonation`.
* **CC-01: The Month-End Warden — mockup concept:** Explore a 30-day deterministic budget scenario beginning with a fictional **Tk 12,000** allowance and realistic shocks such as a device repair, delayed family support, or medical expense.
* **Risk and recovery loop — mockup concept:** Earn virtual **ArkCredits (AC)**, which have no cash value, and bank them at a **Relay Anchor**. A **Protocol Breach** would move unbanked credits to **Quarantine** and permit a recovery route.
* **Additional mechanics — mockup/stretch concepts:** A **Sanity (SAN)** composure meter, opt-in **Contingency Mode**, and **CC-03: The Compounding Broker**, covering app-loan and BNPL debt traps.

### Zone B — My Finance: Real-Money Sanctuary

* **Deterministic SMS-paste parser — planned:** Users may manually paste bKash or Nagad SMS messages, with no live SMS-inbox access or bank login, to extract amount, counterparty, fee, balance, and transaction ID.
* **Hidden-fee and budget tracker — planned:** Show cumulative cash-out and send-money fees ("DP Leakage"), monthly category budgets, and one savings goal.
* **Cash-crunch days — planned:** Use the transparent calculation `Current Balance / Trailing Average Daily Burn`, not an opaque ML score.
* **Privacy by design — planned:** Supabase Row-Level Security (RLS) would protect stored records after the post-December 11 build. Pasted SMS text would not be stored for analytics, and account export and deletion controls would be provided.

### Partner Dashboard: B2B2C Licensing

* ArkLedger would remain free for students and youth while offering licenses based on active learners or completed certifications to commercial banks, MFS providers, universities, and NGOs—not per linked bank account.
* Partners would receive cohort-level aggregates only, suppressing cells with fewer than 20 users. Individual scores would not be shared, and use for credit underwriting would be prohibited.

## 3. UN SDG Alignment and Impact Measurement

* **Primary — SDG 8.10:** Strengthen the capacity of domestic financial institutions to expand access to banking and financial services for all. ArkLedger is intended to reduce fraud fear and improve safe MFS use.
* **Secondary — SDG 4.4:** Increase relevant youth and adult skills for employment, entrepreneurship, and participation in the digital economy. The game is intended to build practical scam recognition and budgeting skills.

### Exploratory Pilot Indicators (December 17–19, target $n \geq 30$)

1. **Pre/post scam-recognition accuracy gain:** 10-item Form A → gameplay → 10-item Form B. Forms should be counterbalanced, with paired differences and bootstrap 95% confidence intervals.
2. **CC-02 completion rate:** Pseudonymous, consented event logs.
3. **My Finance adoption:** Share of users logging a fee or setting a budget. Pasted SMS text would not be stored.
4. **Mode comparison:** Exploratory comparison of completion under Default versus Contingency Mode.
5. **Longer-term retention:** 7-day and 21-day follow-up only for consenting participants, and not claimed as an outcome of the December 17–19 pilot.

These indicators describe a pre-committed exploratory evaluation plan; they are not evidence of effectiveness until the pilot is completed and analyzed.

## 4. Try the Static Frontend

### Prerequisites

* Node.js 20.19+ or 22.12+ (required by Vite 8)
* npm

### Run locally

```bash
cd frontend
npm install
npm run dev
```

Open the local address printed by Vite, usually `http://localhost:5173`.

### Production build

```bash
cd frontend
npm run build
npm run preview
```

> The current frontend is a static presentation mockup. It may contain sample interactions and placeholder content, but it does not connect to a backend or process real financial accounts.

## 5. Planned System Architecture and AI Components

> **Roadmap only:** Everything in this section is planned for implementation after December 11, 2026 at 12:00 PM.

| Layer | Planned technology |
| :--- | :--- |
| Frontend | React + Vite + Tailwind CSS + Recharts (Vercel), Bangla-first UI with English toggle, and a single-file white-label theme config |
| API and inference | FastAPI in a Docker Hugging Face Space with a local full-stack fallback |
| Database and authentication | Supabase PostgreSQL with Auth and Row-Level Security (RLS) |
| Game engine | One authoritative deterministic Python engine; schema-validated JSON scenarios; all financial logic in code rather than an LLM |
| Model training | Local GPU, Google Colab, or Kaggle |

### Three Non-Wrapping ML or Algorithmic Components

1. **Engine 1 — Bangla/Banglish scam-message classifier:** Planned binary scam/not-scam classification plus manipulation-tactic labels. A TF-IDF and logistic-regression baseline may be tested alongside encoders such as BanglaBERT and XLM-R, with holdout data and explicit false-positive/false-negative reporting.
2. **Engine 2 — deterministic SMS parser:** A rule-based parser for bKash and Nagad SMS, evaluated on at least 30 redacted real SMS samples per provider using per-field exact-match accuracy.
3. **Engine 3 — adaptive recommender:** Bayesian Knowledge Tracing (BKT) over *Scam Resilience* and *Liquidity Discipline*, evaluated offline on simulated learners and never presented as an opaque readiness or credit score.

## 6. Repository Structure

### Current State — Round 1

```text
ArkLedger/
├── README.md                 # Project overview, disclosures, and roadmap
├── LICENSE                   # MIT license
└── frontend/                 # Static Round 1 UI mockup
    ├── README.md             # Frontend setup instructions
    ├── index.html            # Page shell (fonts, favicon, meta)
    ├── package.json
    ├── vercel.json           # SPA rewrite for Vercel
    ├── public/logo.png       # Favicon
    └── src/
        ├── main.jsx          # React entry point
        ├── App.jsx           # Shell, zone tabs, My Finance, Partner Dashboard
        ├── TrialArena.jsx    # Zone A game layer: mission map, HUD, encounters, debrief
        ├── scenarios.js      # Hard-coded demo scam scenarios
        └── index.css         # Tailwind import, glass/neumorphic and game styles
```

All data in the mockup (scam scenarios, sample SMS, ArkCredits, XP, cohort percentages) is hard-coded demo data held in the browser. Nothing is sent to a server.

## 7. AI Tools and Third-Party Resources Disclosure

Listed as required by Rulebook Section 7.2.

### AI tools used

| Tool | What it was used for |
| :--- | :--- |
| Claude (Anthropic) | Code review and bug fixes to the static frontend, the game-style Trial Arena UI (`TrialArena.jsx`, game styles in `index.css`), README edits, the video pitch script, and the architecture diagram used in the video (December 2–3, 2026) |
| `[EDIT: any other AI tool, e.g. ChatGPT / Copilot / Gemini, or delete this row]` | `[EDIT: what it was used for]` |

Any image or video in the pitch deck or video that is fully AI-generated is labeled as such.

### Open-source libraries, fonts and services

| Resource | License | Use |
| :--- | :--- | :--- |
| [React](https://react.dev) 19 | MIT | UI framework |
| [Vite](https://vite.dev) 8 + `@vitejs/plugin-react` | MIT | Build tool and dev server |
| [Tailwind CSS](https://tailwindcss.com) 4 | MIT | Styling |
| [Lucide React](https://lucide.dev) | ISC | Icons |
| [Chakra Petch](https://fonts.google.com/specimen/Chakra+Petch), [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono), [Noto Sans Bengali](https://fonts.google.com/noto/specimen/Noto+Sans+Bengali) via Google Fonts | OFL 1.1 | Typography |
| ESLint + React plugins | MIT | Linting |
| [Vercel](https://vercel.com) | Hosting service | Static deployment |

Backend, database, model and dataset dependencies (FastAPI, Supabase, Hugging Face, BanglaBERT/XLM-R, public datasets) will be added here with links and licenses when they are introduced after December 11, 2026 at 12:00 PM.
