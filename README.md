# 🏥 IT Labs — Open Enterprise ITSM Starter Framework
> **Modern, Multi-Role IT Service Management (ITSM) & Precision Incident Triage Starter Template for Teams & Enterprises**

[English](README.md) • [Bahasa Indonesia](README.id.md)

[![Template Repository](https://img.shields.io/badge/GitHub-Template_Repository-2ea44f?style=for-the-badge&logo=github)](https://github.com/JunShichi/IT-Labs)
[![Live Demo](https://img.shields.io/badge/Live_Demo-Available-25a475?style=for-the-badge&logo=firebase&logoColor=white)](https://itlabs-bantuteman.web.app)
[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore_%26_Hosting-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com)
[![i18n](https://img.shields.io/badge/i18n-English_%26_Indonesian-brightgreen?style=for-the-badge)](#-internationalization--extensible-bilingual-architecture-i18n)
[![White Label Ready](https://img.shields.io/badge/White_Label-Ready_(1_Config_File)-8A2BE2?style=for-the-badge)](#-centralized-white-label--customization-guide)

---

> [!IMPORTANT]
> **THIS REPOSITORY IS AN OPEN-SOURCE STARTER FRAMEWORK & BOILERPLATE TEMPLATE**  
> Provided as a production-grade foundation for IT teams, foundations, startups, universities, and enterprises seeking a turnkey, secure, and modular internal Helpdesk & ITSM platform.
> 
> - 🟢 **Ready as a Template**: Click the green **`Use this template`** button on the top right of this repository to create your own clean instance.
> - 🟢 **Secure & Isolated**: This codebase is **decoupled from private production credentials, live company databases, and internal employee PII**.
> - 🟢 **Zero-Config Standalone Demo**: Runs locally out-of-the-box (`npm run dev`) with persistent browser state and starter demo personas—no mandatory Firebase setup required to test.
> - 🟢 **60-Second White-Label**: Simply edit one configuration file ([`src/config/company.config.ts`](file:///c:/Projects/IT-Labs/src/config/company.config.ts)) to adapt company name, email domains, ticket numbering prefix, and your primary IT Manager credentials.
> - 🟢 **Dual-Language i18n**: Out-of-the-box support for **English (`en`)** as the open-source default, **Bahasa Indonesia (`id`)** for Indonesian organizations, and zero-effort extensibility for community translations.

---

## 📑 Table of Contents

- [🚀 Template Adoption & Developer Onboarding Flow](#-template-adoption--developer-onboarding-flow)
- [🏢 Centralized White-Label & Customization Guide](#-centralized-white-label--customization-guide)
- [🌐 Internationalization & Extensible Bilingual Architecture (i18n)](#-internationalization--extensible-bilingual-architecture-i18n)
- [👥 4 Operational Role Portals & Public Ticket Tracking](#-4-operational-role-portals--public-ticket-tracking)
- [🔄 Incident Lifecycle & ITSM 4-Stage Workflow](#-incident-lifecycle--itsm-4-stage-workflow)
- [🖥️ Live Hardware Diagnostics & Non-Device SaaS Detection](#-live-hardware-diagnostics--non-device-saas-detection)
- [🔐 Security Architecture & Privacy Safeguards](#-security-architecture--privacy-safeguards)
- [🏗️ Technology Stack](#️-technology-stack)
- [📁 Repository Structure](#-repository-structure)
- [📜 License & Attribution](#-license--attribution)

---

## 🚀 Template Adoption & Developer Onboarding Flow

To deploy this framework for your own organization or company, follow this standardized 4-step onboarding lifecycle:

```mermaid
flowchart LR
    A["1. Clone & Choose Your ITSM Name"] --> B["2. Initial Access: IT Manager (Lead Admin)"]
    B --> C["3. Register Employees & Assign Roles in /admin"]
    C --> D["4. Full Team Runs Standard ITSM Workflow"]
```

### Step 1: Clone the Repository with Your Custom ITSM Name
Developers can clone this template and name the project directory and platform according to their organization's branding:
```bash
git clone https://github.com/JunShichi/IT-Labs.git my-company-itsm
cd my-company-itsm
npm install
npm run dev
```
The application will immediately launch at `http://localhost:3000` in **Standalone Local Demo Mode**.

---

### Step 2: Acquire First-Time Access as the IT Manager (Highest IT Authority)
This system enforces strict **Role-Based Access Control (RBAC)**:  
> *General users (employees, technicians, general affairs) **CANNOT** log in or access the application until their accounts are explicitly registered in the corporate directory.*

Therefore, the **developer / cloner must enter first as the primary IT Manager (Super Admin)**:
1. Open the centralized configuration file: [`src/config/company.config.ts`](file:///c:/Projects/IT-Labs/src/config/company.config.ts).
2. Under the `initialAdmin` block, set your own IT leadership credentials:
   ```typescript
   initialAdmin: {
     name: 'Your Name / IT Lead',
     email: 'it.manager@yourcompany.com',
     nik: 'ITM-00101',
     division: 'IT Operations Management',
     avatar: 'IT',
   }
   ```
3. Open the login page in your browser and enter the quick-login keyword: **`manager`** (or your configured name/email).
4. You will be authenticated immediately into the **IT Manager Portal (`/admin`)** with full administrative rights.

---

### Step 3: Register Employee Directory & Distribute Roles
This is the pivotal gatekeeper step that grants access to your teammates:

1. Inside the IT Manager Portal (`/admin`), navigate to **Database Karyawan (Employee Database / Directory)** on the left sidebar.
2. Register your organization's staff:
   - **Manual Registration**: Click **`+ Tambah Manual`** to input Name, Employee ID (NIK), Corporate Email, Division, and Role.
   - **Batch Sync / Import (CSV / JSON)**: Click **`Sync / Import Data`** to bulk-import employee rosters from Google Workspace Admin or company HRIS CSV exports.
   - **Or via Template File**: You can also seed starter accounts by modifying [`src/data/corporateMasterEmployees.ts`](file:///c:/Projects/IT-Labs/src/data/corporateMasterEmployees.ts).
3. **Assign Specific Roles**:
   - Assigning **`IT Staff`** ➔ Unlocks the **Technician Workspace (`/support`)** for triage, diagnostic runbooks, and SLA handling.
   - Assigning **`Human Capital Supervisor`** or **`General Affairs Staff`** ➔ Unlocks the **GA / HC Portal (`/assets`)** for office facilities and Digital Password Vault management.
   - Assigning **`Karyawan` (Employee)** ➔ Unlocks the **Employee Portal (`/user`)** for filing incident tickets, requesting software access, and tracking resolution.

> [!TIP]
> Once registered in the directory, staff members can instantly sign in from the login gateway using their **Email**, **Employee ID (NIK)**, or **Name** without requiring a separate registration procedure.

---

### Step 4: Full Team Operates the End-to-End ITSM Workflow
Once roles are provisioned, your organization's incident management lifecycle operates autonomously:
- An employee submits an incident ticket at `/user` ➔
- Dispatched to the Technician's On-Desk Triage Planner at `/support` ➔
- Technicians execute guided runbook SOPs and log diagnostic evidence ➔
- Dual-Tier Verification (Tier-1 QA Review by IT Manager at `/admin` & Tier-2 Client Sign-Off at `/user`) ➔
- Ticket officially resolved and archived to the Closed Vault (with printable formal Handover Dockets / BAST).

---

## 🏢 Centralized White-Label & Customization Guide

This framework implements a **Single Source of Truth** architecture for tenant branding. You do not need to modify dozens of React TSX components. Simply customize [`src/config/company.config.ts`](file:///c:/Projects/IT-Labs/src/config/company.config.ts):

```typescript
export const COMPANY_CONFIG = {
  brand: {
    name: 'TechOps Core',                     // Your ITSM / Helpdesk platform name
    organizationName: 'Acme Technologies Inc', // Official corporate legal entity
    shortName: 'Acme',                        // Short brand moniker
    tagline: 'Internal IT Service Management',
    copyrightYear: 2026,
    complianceStandard: 'ISO/IEC 20000-1 Certified',
  },
  domains: {
    primaryDomain: 'acme.com',
    allowedEmailDomains: ['@acme.com'],       // Authorized login email domains
    ssoProviderName: 'Google Workspace Corporate SSO',
  },
  roles: {
    employee: { label: 'Employee', portalTitle: 'Employee Portal' },
    technician: { label: 'IT Support', portalTitle: 'Technician Workspace' },
    manager: { label: 'IT Manager', portalTitle: 'IT Manager Portal' },
    generalAffairs: { label: 'General Affairs', portalTitle: 'Facilities & GA Portal' },
  },
  i18n: {
    defaultLanguage: 'en',                      // Default language for public repo ('en' or 'id')
    supportedLanguages: [
      { code: 'en', label: 'English', flag: '🇬🇧' },
      { code: 'id', label: 'Bahasa Indonesia', flag: '🇮🇩' },
    ],
  },
  standards: {
    ticketPrefix: 'TKT',                      // Ticket reference prefix (e.g., TKT-2026-0001)
    assetTagPrefix: 'AST',                    // Asset tag prefix (e.g., AST-PC-001)
    defaultSlaHours: 8,                       // Default resolution SLA target (hours)
  },
  support: {
    helpdeskEmail: 'it-support@acme.com',
    hotlineContact: '+1 (555) 019-2834',
    operatingHours: 'Mon - Fri, 08:30 - 17:30 EST',
  },
  initialAdmin: {
    name: 'Your IT Lead Name',
    email: 'it.lead@acme.com',
    nik: 'ITM-00101',
    division: 'IT Operations Management',
  },
};
```
*All navbar banners, login headers, formal handover print dockets (BAST), and email domain validators automatically react to this single configuration file.*

> [!TIP]
> **Private Production Tenant Isolation (`company.config.private.ts`)**:  
> If you wish to configure live corporate entities, internal employee rosters, or set the default language to Indonesian (`id`) for internal production without modifying public template defaults, create a file named `src/config/company.config.private.ts` (strictly ignored by `.gitignore`). The application automatically detects and overlays this file over the generic configuration at runtime.

### (Optional) Connect to Your Own Cloud Firestore Database
For real-time multi-device synchronization over the cloud:
1. Create a project in the [Firebase Console](https://console.firebase.google.com).
2. Copy the sanitized credentials template:
   ```bash
   cp firebase-applet-config.example.json firebase-applet-config.json
   ```
3. Open `firebase-applet-config.json` and paste your web application keys:
   ```json
   {
     "projectId": "your-itsm-project",
     "appId": "1:xxxx:web:xxxx",
     "apiKey": "AIzaSy...",
     "authDomain": "your-itsm-project.firebaseapp.com",
     "firestoreDatabaseId": "(default)"
   }
   ```
4. Deploy the production security rules:
   ```bash
   npx firebase-tools deploy --only firestore:rules
   ```

---

## 🌐 Internationalization & Extensible Bilingual Architecture (i18n)

This framework includes a **native, type-safe Internationalization (i18n) engine** with **zero external dependencies** located in `src/i18n/`:

- 🇬🇧 **English (`en`)**: Pre-configured as the default locale for open-source GitHub adoption, featuring standard ITIL enterprise terminology.
- 🇮🇩 **Bahasa Indonesia (`id`)**: Fully translated operational locale used for internal enterprise deployment and local organizational units.
- 🔄 **1-Click Interactive Switcher**: A compact `[ EN | ID ]` toggle button is seamlessly embedded across the Top Header ([`TopHeader.tsx`](file:///c:/Projects/IT-Labs/src/components/common/TopHeader.tsx)), Login Gateway ([`LoginGateway.tsx`](file:///c:/Projects/IT-Labs/src/components/auth/LoginGateway.tsx)), Public Ticket Tracking ([`PublicTicketTrackingView.tsx`](file:///c:/Projects/IT-Labs/src/components/common/PublicTicketTrackingView.tsx)), and Profile / Logout dialog ([`LogoutOverlayModal.tsx`](file:///c:/Projects/IT-Labs/src/components/common/LogoutOverlayModal.tsx)). User preference is automatically saved to `localStorage` and synchronizes `<html lang="...">`.

### Adding a New Language (e.g. Spanish, Japanese, German)
Developers can easily contribute or add custom local languages in 3 simple steps:
1. Create a new dictionary file under `src/i18n/locales/<lang_code>.ts` conforming to `TranslationDictionary`:
   ```typescript
   import { TranslationDictionary } from '../types';
   export const es: TranslationDictionary = { ... };
   ```
2. Register the dictionary in `src/i18n/I18nContext.tsx`:
   ```typescript
   import { es } from './locales/es';
   const translations: Record<string, TranslationDictionary> = { en, id, es };
   ```
3. Add the language metadata to `src/config/company.config.ts`:
   ```typescript
   supportedLanguages: [
     { code: 'en', label: 'English', flag: '🇬🇧' },
     { code: 'id', label: 'Bahasa Indonesia', flag: '🇮🇩' },
     { code: 'es', label: 'Español', flag: '🇪🇸' },
   ]
   ```

---

## 👥 4 Operational Role Portals & Public Ticket Tracking

| Portal | Role Code | Route URL | Target Users & Responsibilities |
|---|---|---|---|
| **Employee Portal** | `EMPLOYEE` | `/user` | Streamlined direct ticket intake form (zero sidebar distraction), live hardware & serial number telemetry detection, 1-minute periodic auto-save draft recovery, and Tier-2 client resolution sign-off with star ratings. |
| **Technician Workspace** | `TECHNICIAN` | `/support` | On-Desk Triage Planner, automated ticket deduplication, step-by-step runbook checklists, diagnostic evidence uploads, and escalation for QC audit. |
| **IT Manager Portal** | `IT_MANAGER` | `/admin` | Global incident queue monitoring, Tier-1 QC audit approvals, corporate employee master directory, hardware inventory CMDB, and SIEM audit logging. |
| **GA / HC Portal** | `GENERAL_AFFAIRS` | `/hc-ga` | Shared office facility tracking, non-IT physical inventory, and client-side encrypted Digital Password & Cloud License Vault. |
| **Public Ticket Tracking** | *Guest / Anyone* | `/track` or `/track/:code` | Dedicated standalone tracking portal allowing employees to inspect live technician work progress, ticket logs, and resolution without logging in. |

---

## 🔄 Incident Lifecycle & ITSM 4-Stage Workflow

```mermaid
flowchart TD
    classDef startNode fill:#003351,stroke:#93ccff,stroke-width:2px,color:#dae2fd;
    classDef stepNode fill:#171f33,stroke:#3f4850,stroke-width:1.5px,color:#dae2fd;
    classDef alertNode fill:#3b1b1f,stroke:#ffb4ab,stroke-width:1.5px,color:#ffb4ab;
    classDef successNode fill:#0a291f,stroke:#68dba9,stroke-width:2px,color:#68dba9;
    classDef closedNode fill:#0b1326,stroke:#82d3ff,stroke-width:2px,color:#82d3ff;

    A(["1. Ticket Submission by Employee (/user Portal)"]) --> B["Automated Intake & Browser Telemetry Probe"]
    B --> C["Status: ON_DESK (Technician Triage Desk)"]:::startNode
    
    subgraph STAGE_1["Stage 1: On-Desk Triage & Intake"]
        C --> D{"Deduplication & Allocation Check"}:::stepNode
        D -- "Duplicate Found" --> D1["Flag Duplicate / Merge Ticket"]:::alertNode
        D -- "Valid Incident" --> E["Assign PIC Technician & Set SLA Target"]:::stepNode
    end

    E --> F["Status: IN_PROGRESS (Under Execution)"]:::startNode

    subgraph STAGE_2["Stage 2: Remediation & SOP Execution"]
        F --> G["Technician Executes Runbook Checklist SOP"]:::stepNode
        G --> H["Log Diagnostic Output & Attach Photo/Logs"]:::stepNode
        H --> I["Technical Work Completed"]:::stepNode
    end

    I --> J["Status: UNDER_VERIFICATION (Dual-Tier Review)"]:::startNode

    subgraph STAGE_3["Stage 3: Dual-Tier Sign-Off Verification"]
        J --> K{"Tier 1: IT Manager QC Review"}:::stepNode
        K -- "Revision Required" --> K_REVISE["Return to Technician with Notes"]:::alertNode
        K_REVISE --> F
        K -- "Approved" --> L{"Tier 2: Client Employee Validation"}:::stepNode
        L -- "Issue Persists" --> L_REJECT["Client Requests Re-Investigation"]:::alertNode
        L_REJECT --> F
        L -- "Confirmed Solved" --> M["Validation Complete (1-5 Star Rating & Feedback)"]:::successNode
    end

    M --> N["Status: CLOSED (Officially Resolved)"]:::closedNode

    subgraph STAGE_4["Stage 4: Archival & Closed Vault"]
        N --> O["Removed from Active Queue (Queue Clean: 0)"]:::closedNode
        O --> P["Permanently Preserved in Riwayat Selesai (Closed Vault)"]:::closedNode
        P --> Q["Formal Handover Docket (BAST) & CSV Export Ready"]:::closedNode
    end
```

---

## 🖥️ Live Hardware Diagnostics & Non-Device SaaS Detection

The system features an integrated **Live Hardware Diagnostic & Specification Inspector**:
- **Physical Endpoints (Laptops / Workstations / Desktops)**: Real-time client-side read-only probe extracting active WebGL GPU renderer (e.g. *Intel Iris Xe*, *NVIDIA RTX*), logical CPU core concurrency, estimated memory, and display resolution.
- **Non-Device Services (Software Access & Cloud SaaS)**: When an issue is software/access related (such as Canva Pro, Microsoft 365, or VPN credentials), the dashboard seamlessly switches to a dedicated **Non-Device Service Overview**, eliminating irrelevant physical hardware cards (SSD, TPM 2.0, BIOS, Audio Chip) in favor of IAM identity, corporate SSO status, and endpoint integrity confirmations.

---

## 🔐 Security Architecture & Privacy Safeguards

1. **Decoupled Private Configurations**:
   `firebase-applet-config.json` is strictly excluded from version control (`.gitignore`). No production credentials or database identifiers are exposed to public Git repositories.
2. **Hardened Database Rules (`firestore.rules`)**:
   Cloud Firestore rules enforce schema validation and a strict *default deny* stance on all unmanaged collections.
3. **Client-Side Encrypted Digital Password Vault**:
   Credentials saved in the *Digital Assets Vault* are encrypted in the authorized administrator's browser local storage and **are never transmitted to or stored on public clouds**.
4. **Sanitized Starter Directory**:
   All real company employee names and corporate emails have been replaced with 8 standard role personas in `src/data/corporateMasterEmployees.ts`.

---

## 🏗️ Technology Stack

```
IT-Labs Starter Framework/
├── Client Tier      : React 19 (Hooks, Context API, Strict Type Contracts)
├── Bundler & Dev    : Vite 8.3 (Fast HMR & Optimized Code Splitting)
├── Styling & Design : Tailwind CSS v4.0 + Google Material Symbols Outlined
├── Type Safety      : TypeScript 5.x (Strict ITSM Domain Schemas)
├── Cloud Database   : Google Cloud Firestore (Real-time NoSQL Collections)
└── Cloud Edge       : Firebase Hosting (Global CDN Edge Deployment)
```

---

## 📁 Repository Structure

```
IT-Labs/
├── README.md                           # 📖 English Documentation (Default)
├── README.id.md                        # 📖 Dokumentasi Bahasa Indonesia
├── LICENSE                             # MIT Open Source License
├── firebase-applet-config.example.json # Sanitized Firebase configuration template
├── .env.example                        # Local environment template
├── firestore.rules                     # Cloud Firestore security rules
├── firebase.json                       # Firebase Hosting SPA routing configuration
├── package.json                        # NPM package dependencies and build scripts
├── src/
│   ├── config/
│   │   ├── company.config.ts           # 🌟 SINGLE SOURCE OF TRUTH (TENANT & ADMIN CONFIG)
│   │   └── company.config.private.ts   # (Optional / Gitignored) Private tenant credentials overlay
│   ├── i18n/                           # 🌐 NATIVE ZERO-DEPENDENCY BILINGUAL i18n ENGINE
│   │   ├── types.ts                    # Strongly-typed translation dictionary schema
│   │   ├── I18nContext.tsx             # React Context, useTranslation() hook & localStorage cache
│   │   └── locales/                    # English (en.ts), Indonesian (id.ts) & custom languages
│   ├── components/
│   │   ├── auth/                       # Role-based login gateway with quick-demo keyword triggers
│   │   ├── common/                     # TopHeader, LanguageSwitcher, PublicTicketTracking, BAST Modal
│   │   ├── employee/                   # Employee Portal (CreateTicket direct intake, MyTickets)
│   │   ├── manager/                    # IT Manager & GA Portals (QC Review, CMDB, Vault)
│   │   └── technician/                 # Technician Workspace (On-Desk, Executing, Closed Vault)
│   ├── data/
│   │   ├── corporateMasterEmployees.ts # Sanitized demo employee roster
│   │   └── mockData.ts                 # Sample workflow steps, runbook & audit log
│   ├── services/
│   │   └── firebase.ts                 # Safe dynamic Firestore connector with offline fallback
│   ├── types/
│   │   └── itsm.ts                     # TypeScript definitions for ITSM domain models
│   ├── utils/                          # Telemetry helpers, deduplication, CSV exporter, runbooks
│   ├── App.tsx                         # Root application state & role router
│   ├── main.tsx                        # Application entry point
│   └── index.css                       # Clinical Precision Tech theme & Tailwind styles
└── vite.config.ts                      # Vite build configuration & manual chunks
```

---

## 📜 License & Attribution

This project is created and maintained by **Harits Maulana Muzakki** ([@JunShichi](https://github.com/JunShichi)) as an **Open-Source Starter Template** released under the [MIT License](LICENSE).

You are free to clone, modify, distribute, and deploy this software for internal enterprise operations, non-profit institutions, educational centers, or commercial projects.

Copyright (c) 2026 **Harits Maulana Muzakki**. All rights reserved.
