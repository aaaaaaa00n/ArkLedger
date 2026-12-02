# ArkLedger

> **A tactical financial-survival game that inoculates young Bangladeshis against Mobile Financial Service (MFS) fraud.**

[![Event](https://img.shields.io/badge/Event-Aethermind%202026%20(BUCC)-062319)](#)
[![Track](https://img.shields.io/badge/Track%2004-Fintech%20%26%20Financial%20Inclusion-0E5A3E)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-0E5A3E)](#license)
[![Phase](https://img.shields.io/badge/Phase-Round%201%20Static%20Mockup%20Only-informational)](#rulebook-compliance--build-status)

---

## Round 1 Links

| Artifact | Status | Public Link |
| :--- | :--- | :--- |
| **Live Static Frontend Mockup** | Deployed (UI Only) | `https://arkledger.vercel.app` |
| **Pitch Deck (7-Page PDF)** | Public (Anyone can view) | `[EDIT: Google Drive PDF Link]` |
| **3-Minute Video Pitch** | Public / Unlisted | `[EDIT: YouTube Link]` |
| **GitHub Repository** | Created on Dec 2, 2026` (MIT) | `https://github.com/aaaaaaa00n/ArkLedger/` |

> **Rulebook Compliance Notice (Pre–Dec 11, 2026):**  
> Prior to **December 11, 2026 at 12:00 PM**, this repository strictly contains **only the static Round 1 frontend mockup and documentation**. No backend code, database schemas, live API integrations, or AI/ML implementations are present. No pre-existing startup product or pre-written code is used.

---

## 1. The Problem

Digital payment fraud and low financial literacy are holding back safe digital finance adoption in Bangladesh:

* **Fraud Scale:** Bangladesh Bank recorded **81,423 payment-fraud cases in 2025** across MFS, cards, and cheques involving **Tk 92.60 crore**, with only **10.7% recovered** (*Financial Express*).
* **MFS Exposure:** MFS accounted for **~88% (Tk 81.33 crore)** of reported losses, with only **8.7% recovered** (*Observer BD*, Nov 2026).
* **Consumer Vulnerability:** **21%** of surveyed digital-finance users experienced a fraud attempt in 12 months and **6%** lost money (median **USD 17**), yet only **32%** sought redress (*IPA FCPS Bangladesh*, 2025).
* **Account Dormancy & Literacy:** **~44%** of bank account holders made no deposit or withdrawal in 3 months, and **<4%** use MFS to pay bills, save, or pay merchants (*NFIS*, 2025). Adult financial literacy is indicatively estimated near **~28%** (*Intermedia FII / BB Governor*, 2024), while **47.42%** of households borrowed to meet daily expenses (*BBS*, 2025).
* **Trust Bottleneck:** A Policy Research Institute (PRI) survey of **7,279 MFS users across 45 districts** found fraud actively limits MFS market expansion.

---

## 2. The Solution: Sanctuary Firewall Architecture

ArkLedger separates simulation from real personal records using a strict **Sanctuary Firewall**—in-game failure never touches a user's real records, and real-money tracking is never gamified or penalized.

### Zone A — Trial Arena (Learn & Play · Zero Real Risk)
* **CC-02: Signal Mimic:** Simulated Bangla and Romanized Bangla (Banglish) SMS and call-transcript scam encounters. A trained classifier tags the manipulation tactic (`urgency-fear`, `fake-KYC/suspension`, `prize-bait`, `spoofed link/USSD/OTP`) and highlights red-flag phrases.
* **CC-01: The Month-End Warden:** A 30-day deterministic budget simulation starting from a fictional **Tk 12,000** allowance with realistic shocks (device repair, delayed family support, medical expense). Necessary spending is never scored as a mistake.
* **Risk & Recovery Loop:** Earned virtual **ArkCredits (AC)** (zero cash value) stay at risk until banked at a **Relay Anchor**. A **Protocol Breach** moves unanchored credits to **Quarantine**, allowing one **Reclamation Protocol** replay with just-in-time diagnostic feedback before credits are burned.
* **Additional Mechanics:** **Sanity (SAN)** composure meter, opt-in **Contingency Mode** (hard mode), and stretch scenario **CC-03: The Compounding Broker** (app-loan / BNPL debt trap).

### Zone B — My Finance (Real-Money Sanctuary)
* **Deterministic SMS-Paste Parser:** Users manually paste bKash/Nagad SMS messages (zero live SMS inbox access or bank login) to extract amount, counterparty, fee, balance, and TrxID.
* **Hidden-Fee & Budget Tracker:** Exposes cumulative cash-out and send-money fees (`DP Leakage`), monthly category budgets, and one savings goal.
* **Cash-Crunch Days (Plain Arithmetic):** `Current Balance / Trailing Average Daily Burn`—transparent arithmetic, never an opaque ML score.
* **Privacy by Design:** Protected by Supabase Row-Level Security (RLS) post-Dec 11; pasted SMS text is **never logged for analytics**; 1-click export and account deletion controls.

### Partner Dashboard (B2B2C Licensing)
* Free forever for students and youth; licensed per active learner or completed certification to **commercial banks, MFS providers, universities, and NGOs** (never per bank account opened).
* Partners receive **cohort-level aggregates only** (cells with **<20 users suppressed**). Individual scores are never shared, and **credit-underwriting use is strictly prohibited**.

---

## 3. UN SDG Alignment & Impact Measurement

* **Primary SDG — Target 8.10:** *Strengthen the capacity of domestic financial institutions to encourage and expand access to banking, insurance, and financial services for all.* (Reducing fraud fear and hidden-fee shock unlocks dormant accounts and safe MFS usage.)
* **Secondary SDG — Target 4.4:** *Substantially increase the number of youth and adults who have relevant skills, including technical and vocational skills, for employment, decent jobs, and entrepreneurship.*

### Pre-Committed Exploratory Pilot Indicators (Dec 17–19, Target $n \ge 30$)
1. **Pre/Post Scam-Recognition Accuracy Gain:** 10-item Form A → gameplay → 10-item Form B (counterbalanced forms; paired difference with bootstrap 95% CI).
2. **CC-02 Completion Rate:** Pseudonymous, consented event logs.
3. **My Finance Adoption:** Share of users logging a fee or setting a budget (no pasted SMS text stored).
4. **Mode Comparison:** Exploratory A/B on completion (Default vs. Contingency Mode).
5. **7-Day & 21-Day Retention:** Post-competition follow-up with consenting participants (not claimed in the Dec 17–19 pilot).

---

## 4. System Architecture & Planned AI Engines (Post–Dec 11 Build)

> **Note:** Everything below is implemented **only after December 11, 2026 at 12:00 PM**.

| Layer | Planned Technology |
| :--- | :--- |
| **Frontend** | React + Vite + Tailwind CSS + Recharts (Vercel); Bangla-first UI with English toggle; single-file white-label theme config |
| **API & Inference** | FastAPI in Docker Hugging Face Space (free tier: 2 vCPU, 16 GB RAM) with local full-stack fallback |
| **Database & Auth** | Supabase PostgreSQL with Auth and Row-Level Security (RLS) *(introduced post-Dec 11)* |
| **Game Engine** | Single authoritative, deterministic Python engine; schema-validated JSON scenarios; all money logic in code (never an LLM) |
| **Model Training** | Local GPU , Google Colab, or Kaggle |

### Three Non-Wrapper ML / Algorithmic Components
1. **Engine 1 — Bangla/Banglish Scam-Message Classifier:** Binary scam/not-scam + manipulation-tactic label. Baseline: TF-IDF + logistic regression; candidate encoders: **BanglaBERT**, **XLM-R**, and **BanglaTLit**. Single-pass gradient token attribution (precomputed for curated scenarios; live latency benchmarked). Evaluated once on a **SHA-256 committed, sealed 300–500 hand-annotated Banglish test set** with near-duplicate clustering/deduplication before splitting (acceptance goal: `macro-F1 >= 0.85`).
2. **Engine 2 — Deterministic SMS Parser:** Rule-based parser for bKash/Nagad SMS evaluated by per-field exact-match accuracy on 30+ redacted real SMS per provider.
3. **Engine 3 — Adaptive Recommender:** Bayesian Knowledge Tracing (BKT) over *Scam Resilience* and *Liquidity Discipline*, evaluated offline on simulated learners (no opaque readiness scoring).

---

## 5. Repository Structure

### Current State (Round 1: Before Dec 11, 12:00 PM)
```text
arkledger/
├── README.md                 # Project documentation, disclosures & build plan
├── LICENSE                   # MIT Open-Source License
└── frontend/                 # Static Round 1 UI mockup only (deployed to Vercel)
