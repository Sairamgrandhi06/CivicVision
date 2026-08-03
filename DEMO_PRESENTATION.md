# CivicVision AI - Faculty Evaluation & Demonstration Package

**Project Title**: CivicVision AI – Smart City Civic Complaint Management & Automated AI Triage System  
**Evaluation Mode**: Final Year Engineering Project / Faculty Evaluation Demonstration  
**System Status**: Fully Operational & Verified (100% End-to-End Live Execution)

---

## 📋 Faculty Demonstration Checklist

| Component | Port / Target | Status | Verification Protocol |
|---|---|:---:|---|
| **Spring Boot REST Backend** | `http://localhost:8080` | **ONLINE** | `GET /actuator/health` → `200 OK` |
| **React 19 / Vite Frontend** | `http://localhost:5173` | **ONLINE** | SPA rendered with dynamic Leaflet maps & MUI |
| **FastAPI AI Microservice** | `http://localhost:8001` | **ONLINE** | `GET /` → `HEALTHY` (YOLOv8 & Risk Triage Engine) |
| **PostgreSQL Database** | `localhost:5432` (`civicvision`) | **ONLINE** | Connection pool active via HikariCP |
| **JWT Authentication** | `/api/v1/auth/login` | **VERIFIED** | Bearer tokens issued for Citizen, Admin, Officer |
| **AI Classification Engine** | `/api/v1/ai/analyze` | **VERIFIED** | Category, Priority, Risk Score & Duplicate Score returned |
| **Live Notifications** | WebSocket STOMP + Service Fallbacks | **VERIFIED** | Live alerts pushed on complaint creation & resolution |
| **Analytics & Telemetry** | `/api/v1/analytics/*` | **VERIFIED** | Executive Telemetry, GIS Map Pins & Hotspots active |

---

## 🔑 Demo Test Credentials & Seed Data Matrix

### Pre-configured Evaluation Accounts

| Role | Email | Password | Assigned Area / Access Level |
|---|---|---|---|
| 👑 **Administrator** | `admin@civicvision.ai` | `Admin@123` | Full System Administration, Officer Assignment & Telemetry |
| 🧑‍🏙️ **Citizen** | `citizen@civicvision.ai` | `Citizen@123` | Complaint Submission, Location Selection & Live Timeline |
| 👮 **Field Officer** | `officer@civicvision.ai` | `Officer@123` | Field Task Dispatch, Work Lifecycle & Proof-of-Resolution Upload |

### Sample Complaint & AI Prediction Benchmark Dataset

```json
{
  "ticketNumber": "TK-DF7B92A7",
  "category": "POTHOLE",
  "severity": "HIGH",
  "latitude": 12.9716,
  "longitude": 77.5946,
  "addressText": "Central Market Road, Ward 12",
  "description": "Large dangerous pothole near central market causing traffic slowdown",
  "aiPredictions": {
    "predictedCategory": "POTHOLE",
    "predictedSeverity": "HIGH",
    "riskScore": 0.85,
    "confidenceScore": 0.92,
    "duplicateScore": 0.12,
    "piiRedacted": true
  }
}
```

---

## ⏱️ 10–15 Minute Faculty Presentation Script

### Part 1: Project Introduction & Problem Statement (2 Minutes)
- **Presenter**: *"Good morning Respected Faculty Members. Our project, **CivicVision AI**, is an enterprise-grade civic complaint lifecycle and AI triage platform designed for smart city governance. It bridges the gap between citizens, automated computer vision AI, municipal administrators, and field officers."*
- **Architecture Highlight**: Point to the 3-Tier Architecture (Spring Boot Backend + React Frontend + FastAPI Python Microservice + PostgreSQL).

### Part 2: Citizen Workflow – Complaint Submission & AI Triage (4 Minutes)
- **Step 1**: Open Browser to `http://localhost:5173` (or run automated CLI simulation).
- **Step 2**: Login using Citizen credentials: `citizen@civicvision.ai` / `Citizen@123`.
- **Step 3**: Navigate to **"File a Complaint"**.
- **Step 4**: Select Location on Leaflet Map (Lat: `12.9716`, Lng: `77.5946`), upload image, select category `POTHOLE`, and click **Submit**.
- **Demonstration Note for Faculty**: Explain how Spring Boot asynchronously invokes the FastAPI microservice (`http://localhost:8001/api/v1/ai/analyze`) to predict severity, calculate duplicate scores, and store audit metadata.
- **Expected Result**: Ticket `TK-DF7B92A7` is created in state `SUBMITTED` with live notification dispatched.

### Part 3: Admin Review & Officer Assignment (3 Minutes)
- **Step 5**: Logout and Login as Administrator: `admin@civicvision.ai` / `Admin@123`.
- **Step 6**: Navigate to **"Admin Complaint Registry"**. Observe the newly submitted complaint appearing at the top of the queue.
- **Step 7**: Select **Officer John Doe** (`officer@civicvision.ai`) from the assignment dropdown and click **Assign Officer**.
- **Expected Result**: Complaint status changes from `SUBMITTED` to `ASSIGNED`. System audit log records the assignment action.

### Part 4: Officer Field Workflow & Proof of Resolution (3 Minutes)
- **Step 8**: Login as Field Officer: `officer@civicvision.ai` / `Officer@123`.
- **Step 9**: View **"Assigned Tasks"**. Click **Accept Assignment** → Status moves to `ASSIGNED`.
- **Step 10**: Click **Start Work** → Status transitions to `IN_PROGRESS`.
- **Step 11**: Click **Pause Work** → Status transitions to `WORK_PAUSED` (Demonstrating field interruption tracking).
- **Step 12**: Click **Resume Work** → Status returns to `IN_PROGRESS`.
- **Step 13**: Click **Complete Work**. Upload resolution image (`http://localhost:8080/uploads/resolution_pothole.jpg`) and enter notes: *"Pothole filled with asphalt, leveled, and road cleared."*
- **Expected Result**: Complaint status updates to `RESOLVED`. Timestamp `resolvedAt` is recorded in PostgreSQL.

### Part 5: Citizen Notification & Executive Analytics (3 Minutes)
- **Step 14**: Switch back to Citizen account. View **"My Complaints"** and show the updated timeline (`SUBMITTED` → `ASSIGNED` → `IN_PROGRESS` → `RESOLVED`).
- **Step 15**: Switch to Admin Account. Open **"Analytics & Executive Dashboard"**.
- **Demonstrate**:
  1. Live KPI metrics (Total Complaints, Resolution Rate %, SLA Compliance %).
  2. Category Distribution Pie Chart & Status Distribution Bar Chart.
  3. Interactive GIS Map Pins & Hotspot Density Heatmap.

---

## 🛠️ Automated Quick-Run Simulation Command

To execute the entire 15-step walkthrough programmatically in front of faculty:
```powershell
powershell -ExecutionPolicy Bypass -File .\e2e_full_verification.ps1
```

---

## ⚠️ Known Issues

1. **Local Disk Media Storage**: Uploaded complaint and resolution images are currently stored in local static paths (`/uploads/`) rather than an AWS S3 / Cloud Storage bucket.
2. **Standard Memory Caching**: In local single-node mode, Spring uses `ConcurrentMapCacheManager`. Production multi-node deployments require enabling Redis (`spring.cache.type=redis`).

---

## 🚀 Future Enhancements (Post-Graduation Scope)

1. **IoT Sensor & Smart Camera Integration**: Automatically capture potholes and traffic hazards using city bus dashcams connected directly to the FastAPI YOLOv8 engine.
2. **Mobile Native App (React Native / Flutter)**: Push-to-file complaint capture with offline GPS offline queuing for citizens in low-connectivity areas.
3. **Automated Dynamic SLA Escalation**: Machine learning models predicting resolution delays and auto-escalating unassigned tickets to municipal supervisors after 24 hours.
4. **PostGIS & Geospatial Clustering**: Upgrading PostgreSQL to PostGIS for spatial polygon querying across municipal ward boundaries.
