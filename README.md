# Udhaar Manager Lite

**A digital credit ledger (udhaar khata) for small shopkeepers in Karachi.**

Small shops record goods given on credit in a paper register. Registers get lost, balances are calculated by hand, and reminding customers is awkward. Udhaar Manager Lite replaces the register with a simple web app that calculates balances automatically and sends payment reminders through WhatsApp.

> Semester project · Software Engineering · BS Computer Science, Iqra University
> Developer: **Love Kumar** (IU 72294) · Supervisor: **Dr. Rizwan Munir**

---

## Features

| Feature | Requirements | Status |
|---|---|---|
| One-time account setup with salted SHA-256 password | FR-1, NFR-3 | ✅ Done (Week 7–8) |
| Login, session (ends when browser closes), logout | FR-2 – FR-6 | ✅ Done (Week 7–8) |
| Add, list, search and delete customers | FR-7 – FR-12 | ✅ Done (Week 7–8) |
| Dashboard with shop totals | FR-22 | ✅ Basic version |
| Credit and payment entries, running-balance rule | FR-13 – FR-18 | ⏳ Week 9–10 |
| Customer ledger with running balance | FR-19 – FR-21 | ⏳ Week 9–10 |
| WhatsApp payment reminder (wa.me link) | FR-23, FR-24 | ⏳ Week 11–12 |

## Screenshots (UI mock-ups)

| Setup and Login | Dashboard and Customers | Ledger and Dialog |
|---|---|---|
| ![Setup and Login](docs/images/mockup-setup-login.png) | ![Dashboard and Customers](docs/images/mockup-dashboard-customers.png) | ![Ledger and Dialog](docs/images/mockup-ledger-dialog.png) |

## How to run

1. Download or clone this repository.
2. Open `index.html` in Google Chrome, Microsoft Edge or Firefox.
3. Create an account, log in, and add customers.

No installation, server or internet connection is needed. All data stays in your browser (localStorage).

**Live demo:** https://lovekumar0110.github.io/udhaar-manager-lite/

## Tech stack

- HTML5, CSS3, plain JavaScript (no frameworks)
- Browser localStorage and sessionStorage
- Web Crypto API (salted SHA-256)
- WhatsApp click-to-chat links (wa.me)

## Project structure

```
udhaar-manager-lite/
├── index.html        screens: setup, login, dashboard, customers, dialog
├── style.css         layout and mobile design
├── app.js            all logic, comments show requirement IDs (FR-x)
├── README.md
├── CHANGELOG.md
└── docs/
    ├── 01_Project_Proposal.docx
    ├── 02_Requirement_Notes.docx
    ├── 03_SRS_v1.1.docx
    ├── 04_Software_Design_Document.docx
    ├── forms/        requirement interview form
    └── images/       UI mock-ups
```

## Documentation

| Document | Week | Description |
|---|---|---|
| [Project Proposal](docs/01_Project_Proposal.docx) | 1–2 | Problem, solution, scope, 16-week schedule |
| [Requirement Notes](docs/02_Requirement_Notes.docx) | 1–2 | Interviews with two shopkeepers |
| [SRS v1.1](docs/03_SRS_v1.1.docx) | 3–4 | 24 functional and 17 non-functional requirements, use cases, test cases |
| [Software Design Document](docs/04_Software_Design_Document.docx) | 5–6 | Architecture, functions, data design, UI mock-ups |

## Project schedule

| Weeks | Milestone | Status |
|---|---|---|
| 1–2 | Proposal and requirement gathering | ✅ |
| 3–4 | Software Requirements Specification | ✅ |
| 5–6 | System design and UI mock-ups | ✅ |
| 7–8 | Account, login and customer module | ✅ |
| 9–10 | Entries, running balance and ledger | ⏳ |
| 11–12 | Dashboard and WhatsApp reminder | ⏳ |
| 13–14 | Testing (TC-1 to TC-22) and feedback | ⏳ |
| 15–16 | Deployment, final report and viva | ⏳ |

## Known limitations

- Data is stored only in one browser on one device; clearing browser data deletes it.
- No password recovery (no server or email).
- Two people using the shop must share one phone and one account.

## Author

**Love Kumar** · [github.com/lovekumar0110](https://github.com/lovekumar0110)
