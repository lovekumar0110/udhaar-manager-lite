# Udhaar Manager Lite

A digital credit ledger (udhaar khata) for small shopkeepers in Karachi. It runs in the browser, needs no server, and keeps the data on the device.

**Live demo:** https://lovekumar0110.github.io/udhaar-manager-lite/

## Features

| Feature | Requirements | Status |
|---|---|---|
| One-time account setup with salted SHA-256 password | FR-1, NFR-3 | ✅ Done (Week 7–8) |
| Login, session (ends when browser closes), logout | FR-2 – FR-6 | ✅ Done (Week 7–8) |
| Add, list, search and delete customers | FR-7 – FR-12 | ✅ Done (Week 7–8) |
| Dashboard with shop totals | FR-22 | ✅ Done (Week 9–12) |
| Credit and payment entries, running-balance rule | FR-13 – FR-16, FR-18 | ✅ Done (Week 9–10) |
| Customer ledger with running balance | FR-19 – FR-21 | ✅ Done (Week 9–10) |
| Delete entry with balance check | FR-17 | ✅ Done (Week 9–10) |
| WhatsApp payment reminder (wa.me link) | FR-23, FR-24 | ✅ Done (Week 11–12) |

## Running balance rule

A customer's balance can never go below zero on any date. Entries are sorted by date, then by the time they were added. A payment that would make the balance negative is rejected, and so is a delete that would cause this.

## How to run

1. Download or clone this repository.
2. Open `index.html` in Chrome, Edge or Firefox. Or use the live demo link above.
3. Create an account on first use (username, password, shop name).
4. Add customers, then open a customer to add credit and payment entries.

No installation or internet connection is needed to run it locally.

## Technology

- HTML, CSS and vanilla JavaScript (no frameworks)
- `localStorage` for data and `sessionStorage` for the login session
- Web Crypto API (SHA-256) for password hashing
- WhatsApp `wa.me` links for reminders
- Hosted on GitHub Pages

## Project structure

```
udhaar-manager-lite/
├── index.html      # All screens (setup, login, dashboard, customers, ledger)
├── style.css       # Mobile-first styles
├── app.js          # Application logic
├── README.md
├── CHANGELOG.md
├── .gitignore
└── docs/          # Proposal, requirements, SRS, design and testing documents
```

## Documentation

- `docs/01_Project_Proposal.docx`: project proposal and 16-week schedule
- `docs/02_Requirement_Notes.docx`: notes from interviews with two shopkeepers
- `docs/03_SRS_v1.1.docx`: Software Requirements Specification (FR, NFR, use cases, test cases)
- `docs/04_Software_Design_Document.docx`: design, data model and UI mock-ups
- `docs/05_Testing_Report.docx`: test results for TC-1 to TC-22, item-wise feature tests and shopkeeper feedback
- `docs/06_Final_Report.docx`: final project report (requirements, design, implementation, testing, feedback, limitations)

## Project schedule
s
## Project schedule

| Weeks | Milestone | Status |
|---|---|---|
| 1–2 | Proposal and requirement gathering | ✅ |
| 3–4 | Software Requirements Specification | ✅ |
| 5–6 | System design and UI mock-ups | ✅ |
| 7–8 | Account, login and customer module | ✅ |
| 9–10 | Entries, running balance and ledger | ✅ |
| 11–12 | Dashboard and WhatsApp reminder | ✅ |
| 13–14 | Testing (TC-1 to TC-22) and feedback | ✅ |
| 15–16 | Deployment and final report | ✅ |

## Limitations

- Data is stored in the browser of the device used. It does not sync between devices.
- Clearing browser data deletes all records. There is no backup or export yet.
- Anyone using the same browser can open the app if the session is still active. Use a private device.
- Password protection is for basic access only. It is not a full security system.
- Entries cannot be edited yet. Only add and delete are supported.
- WhatsApp reminders are opened manually, and the message is sent by the shopkeeper.
- Tested in Chromium only (see testing report).

## Author

**Love Kumar**
BS Computer Science, Iqra University (Reg. 72294)
Supervisor: Dr. Rizwan Munir

## License

This project is for academic use.