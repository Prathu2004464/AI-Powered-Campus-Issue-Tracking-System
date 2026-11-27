
<div align="center">

# CampusTrack

### AI-Powered Campus Issue Management System

**Report · Analyze · Assign · Resolve**

An intelligent full-stack platform designed to transform traditional
campus maintenance into a centralized, AI-assisted digital workflow.

<br/>

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Gemini AI](https://img.shields.io/badge/Gemini_2.5_Flash-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)

<br/>

[Overview](#overview) ·
[Features](#key-features) ·
[Architecture](#system-architecture) ·
[Installation](#getting-started) ·
[Research](#research--academic-contribution)

</div>

---

## Overview

CampusTrack is an AI-powered campus maintenance and issue
management platform that connects students, administrative
authorities, and maintenance staff through a unified digital system.

Traditional campus complaint management often relies on manual
reporting, fragmented communication, repetitive complaints,
and limited visibility into resolution progress.

CampusTrack addresses these challenges by integrating generative
AI with structured issue management, role-based access control,
automated complaint classification, and semantic duplicate detection.

The platform aims to improve operational efficiency,
accountability, transparency, and the overall campus experience.

---

## Key Features

| Feature | Description |
| :--- | :--- |
| AI Issue Classification | Automatically categorizes reported maintenance issues using Google Gemini AI. |
| Image-Based Triage | Analyzes uploaded issue images to identify maintenance problems. |
| Semantic Duplicate Detection | Identifies potentially repetitive complaints using AI-assisted semantic analysis. |
| Intelligent Issue Reporting | Simplifies the process of submitting campus maintenance complaints. |
| Role-Based Access Control | Dedicated interfaces for students, administrators, and maintenance staff. |
| Staff Assignment | Enables administrators to assign maintenance issues to appropriate staff members. |
| Issue Lifecycle Tracking | Tracks complaints throughout their resolution process. |
| Analytics Dashboard | Visualizes issue distribution and maintenance performance. |
| AI Chatbot | Provides conversational assistance to platform users. |
| Centralized Data Management | Maintains structured issue records using PostgreSQL and Prisma ORM. |

---

## System Architecture

CampusTrack follows a layered full-stack architecture that
integrates a responsive frontend, REST API services,
relational database management, and generative AI.

```mermaid
flowchart TD
    S[Student Portal]
    A[Admin Portal]
    M[Staff Portal]

    S --> F
    A --> F
    M --> F

    F["Frontend<br/>React · TypeScript · Vite"]
    F --> API["REST API<br/>Node.js · Express"]

    API --> AUTH["Authentication<br/>JWT · Role-Based Access"]
    API --> ISSUE["Issue Management"]
    API --> AI["AI Services"]
    API --> ANALYTICS["Analytics Services"]

    AI --> G["Google Gemini 2.5 Flash"]

    G --> C["Complaint Classification"]
    G --> I["Image Analysis"]
    G --> D["Duplicate Detection"]

    AUTH --> ORM["Prisma ORM"]
    ISSUE --> ORM
    ANALYTICS --> ORM

    ORM --> DB[("PostgreSQL · Neon")]

    classDef frontend fill:#1e293b,stroke:#64748b,color:#ffffff
    classDef backend fill:#172554,stroke:#60a5fa,color:#ffffff
    classDef ai fill:#312e81,stroke:#818cf8,color:#ffffff
    classDef database fill:#064e3b,stroke:#34d399,color:#ffffff

    class S,A,M,F frontend
    class API,AUTH,ISSUE,ANALYTICS backend
    class AI,G,C,I,D ai
    class ORM,DB database
```

---

## Issue Management Workflow

```mermaid
flowchart LR
    A[Report Issue] --> B[AI Analysis]
    B --> C[Duplicate Check]
    C --> D[Admin Review]
    D --> E[Staff Assignment]
    E --> F[In Progress]
    F --> G[Resolved]
```

The workflow combines AI-assisted recommendations with
human administrative oversight and maintenance execution.

---

## User Modules

### Student Portal

Designed to simplify campus issue reporting and improve
visibility into complaint resolution.

- Submit maintenance complaints.
- Upload supporting issue images.
- Receive AI-assisted issue classification.
- Identify potential duplicate complaints.
- Track submitted issues and their status.
- Access conversational AI assistance.

### Administrator Portal

Provides centralized oversight of campus maintenance operations.

- View and manage reported issues.
- Review AI-generated issue information.
- Assign complaints to maintenance staff.
- Monitor issue resolution progress.
- Manage staff and campus locations.
- Access analytical dashboards and reports.

### Maintenance Staff Portal

Provides a dedicated workspace for assigned maintenance tasks.

- View assigned complaints.
- Access issue descriptions and supporting images.
- Update maintenance progress.
- Mark completed maintenance tasks.
- Monitor assigned workload.

---

## Technology Stack

### Frontend

| Technology | Purpose |
| :--- | :--- |
| React | Component-based user interface |
| TypeScript | Type-safe application development |
| Vite | Development server and build tooling |
| Tailwind CSS | Responsive interface styling |
| Recharts | Data visualization and analytics |

### Backend

| Technology | Purpose |
| :--- | :--- |
| Node.js | Server-side runtime |
| Express.js | REST API framework |
| TypeScript | Type-safe backend development |
| Prisma ORM | Database access and schema management |
| PostgreSQL | Relational database |
| Neon | Cloud PostgreSQL infrastructure |
| JWT | Authentication and authorization |

### Artificial Intelligence

| Technology | Purpose |
| :--- | :--- |
| Google Gemini 2.5 Flash | Generative AI integration |
| Text Classification | Complaint categorization |
| Image Analysis | Visual maintenance issue identification |
| Semantic Analysis | Potential duplicate complaint detection |

---

## Application Screenshots

<!--
Create a docs/screenshots folder in the project root.
Add your actual application screenshots.
Uncomment the HTML below once the images are available.
-->

<!--
<table>
  <tr>
    <td align="center">
      <b>Student Dashboard</b><br/><br/>
      <img src="docs/screenshots/student-dashboard.png" width="100%"/>
    </td>
    <td align="center">
      <b>Admin Dashboard</b><br/><br/>
      <img src="docs/screenshots/admin-dashboard.png" width="100%"/>
    </td>
  </tr>
  <tr>
    <td align="center">
      <b>Staff Dashboard</b><br/><br/>
      <img src="docs/screenshots/staff-dashboard.png" width="100%"/>
    </td>
    <td align="center">
      <b>AI Issue Analysis</b><br/><br/>
      <img src="docs/screenshots/ai-analysis.png" width="100%"/>
    </td>
  </tr>
  <tr>
    <td align="center">
      <b>Duplicate Detection</b><br/><br/>
      <img src="docs/screenshots/duplicate-detection.png" width="100%"/>
    </td>
    <td align="center">
      <b>Analytics Dashboard</b><br/><br/>
      <img src="docs/screenshots/analytics-dashboard.png" width="100%"/>
    </td>
  </tr>
</table>
-->

Application screenshots will be added to demonstrate
the platform's major interfaces and AI-assisted workflows.

---

## Project Structure

```text
CampusTrack/
│
├── backend/
│   └── Express + TypeScript REST API
│
├── frontend/
│   └── React + TypeScript Web Application
│
├── README.md
└── .gitignore
```

---

## Getting Started

Follow the instructions below to run CampusTrack locally.

### Prerequisites

Ensure that the following are available:

- Node.js
- npm
- Git
- PostgreSQL database or Neon account
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/CampusTrack.git
cd CampusTrack
```

### 2. Backend Configuration

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create the environment configuration file.

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

For macOS or Linux:

```bash
cp .env.example .env
```

Configure the environment variables with your own credentials.

Initialize the database:

```bash
npx prisma migrate dev --name init
npx prisma db seed
```

Start the backend server:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### 3. Frontend Configuration

Open a separate terminal from the project root:

```bash
cd frontend
npm install
```

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

For macOS or Linux:

```bash
cp .env.example .env
```

Configure the frontend environment variables.

Start the development server:

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

---

## Environment Variables

### Backend

Create a `.env` file inside the backend directory.

```env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
PORT=5000
```

### Frontend

Create a `.env` file inside the frontend directory.

```env
VITE_API_URL=http://localhost:5000/api
```

> [!IMPORTANT]
> Never commit actual API keys, database credentials,
> JWT secrets, or environment files to a public repository.
> Use `.env.example` files with placeholder values.

---

## Access Control

CampusTrack implements role-based access to separate
student, administrative, and maintenance operations.

| Functionality | Student | Admin | Staff |
| :--- | :---: | :---: | :---: |
| Report Issues | Yes | — | — |
| View Own Issues | Yes | — | — |
| View All Issues | — | Yes | — |
| Assign Staff | — | Yes | — |
| View Assigned Issues | — | — | Yes |
| Update Assigned Issue Status | — | — | Yes |
| View Administrative Analytics | — | Yes | — |

---

## Research & Academic Contribution

CampusTrack has been developed as an academic research-oriented
project exploring the integration of generative artificial
intelligence into campus maintenance management systems.

### Research Objectives

- Investigate AI-assisted complaint classification.
- Explore image-based maintenance issue identification.
- Evaluate semantic duplicate complaint detection.
- Reduce repetitive manual complaint processing.
- Improve transparency in campus maintenance workflows.
- Integrate AI recommendations with human oversight.

### Evaluation Framework

The proposed experimental evaluation considers the following
performance metrics:

| Evaluation Task | Performance Metrics |
| :--- | :--- |
| Text Classification | Macro-F1 and Accuracy |
| Multimodal Image Triage | Category Accuracy |
| Semantic Duplicate Detection | Precision, Recall and F1-score |
| TF-IDF Duplicate Baseline | Precision, Recall and F1-score |
| AI Triage API | Median and p95 Latency |
| Duplicate Check API | Median and p95 Latency |

Quantitative performance results are subject to empirical
validation using labelled datasets and API measurements.

---

## Future Enhancements

- Real-time push notifications.
- Mobile application support.
- Multilingual complaint reporting.
- Predictive maintenance analytics.
- Advanced maintenance performance reporting.
- IoT-enabled campus infrastructure monitoring.
- Automated escalation and service-level tracking.

---

## Contributors

Developed as an academic project focused on intelligent
campus infrastructure management.

<!--
Add your project team members, GitHub profiles,
institution, department, and project guide here.
-->

---

## Acknowledgements

- Google Gemini AI
- React and TypeScript communities
- Node.js and Express.js communities
- Prisma and PostgreSQL
- Neon Database
- Open-source software contributors

---

## License

A project license has not yet been specified.

---

<div align="center">

### CampusTrack

**Building Smarter Campuses Through Artificial Intelligence**

Developed for academic research and intelligent
campus maintenance management.

<br/>

If you find this project useful, consider starring the repository.

</div>
