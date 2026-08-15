# Umeed — Unified Disaster Response Platform

**Smart India Hackathon 2025 · Problem Statement SIH1440**

Umeed ("hope") is an integrated disaster-response platform built to help authorities, NGOs, and citizens coordinate before, during, and after a disaster — from real-time hazard monitoring to victim identification and relief logistics. It brings together four modules, built and tested independently, into a single Django project.

---

## Modules

| Module | What it does | Entry point |
|---|---|---|
| **Landing Page** | Public-facing homepage with live platform stats, mission, and helpline info | `/` |
| **Hazard Map** | Real-time hazard monitoring across 147 Indian cities, pulling live readings and rendering severity zones on a Leaflet map | `/hazard-map/` |
| **DRID** (Disaster Rescue ID) | Generates and looks up unique Disaster Rescue IDs for victims during rescue operations | `/api/drid/` |
| **DRMS** (Disaster Rescue Management System) | Backend REST APIs for victim records, transport, medical, shelter, relief, tracking, and status | `/api/...` (see below) |
| **Supply Management** | Tracks relief supply inventory and stock status, with a resources dashboard | `/resources/` |

---

## Tech Stack

- **Backend:** Django 5.2, Django REST Framework, django-filter, django-cors-headers
- **Database:** SQLite (dev)
- **Frontend:** Server-rendered Django templates (landing page, hazard map, DRID) + vanilla HTML/CSS/JS, Leaflet.js for mapping
- **External data:** USGS, Open-Meteo (hazard readings)

---

## Project Structure

```
Umeed/
├── manage.py
├── requirements.txt
├── db.sqlite3
├── drms/                  # Project settings & root URL config
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py / asgi.py
├── portal/                # Landing page + resources dashboard + live stats API
├── hazard_map/             # Hazard monitoring (147 cities) — models, API, map UI
├── rescue/                 # DRID generator — ID creation, search, records table
├── supply_api/             # Relief supply inventory API
├── victims/                # DRMS: victim records
├── transport/               # DRMS: transport coordination
├── medical/                # DRMS: medical assessments
├── shelter/                 # DRMS: shelters & shelter allocations
├── relief/                  # DRMS: relief distribution
├── tracking/                # DRMS: location/status tracking
├── victim_status/           # DRMS: victim status updates
└── migration/                # Reserved for migration-center module (not yet implemented)
```

Each module is a self-contained Django app with its own `models.py`, `views.py`, `urls.py`, and (where relevant) templates/static files — all registered under one project (`drms`) so they share a single database and server.

---

## Routes

**Pages**
| URL | Description |
|---|---|
| `/` | Landing page |
| `/hazard-map/` | Hazard map UI |
| `/api/drid/` | DRID generation page |
| `/resources/` | Supply/resources dashboard |
| `/admin/` | Django admin |

**APIs**
| URL | Module |
|---|---|
| `/api/hazard/zones/` | Hazard Map — zone data |
| `/api/hazard/regions/<id>/summary/` | Hazard Map — region summary |
| `/api/generate-id/`, `/api/search/<id>/`, `/api/health/`, `/api/rescue-records/` | DRID |
| `/api/victims/` | DRMS — victims |
| `/api/transport/` | DRMS — transport |
| `/api/medical/` | DRMS — medical |
| `/api/shelters/`, `/api/shelter-allocations/` | DRMS — shelter |
| `/api/relief/` | DRMS — relief |
| `/api/tracking/` | DRMS — tracking |
| `/api/status/` | DRMS — victim status |
| `/api/supplies/` | Supply management |
| `/api/portal/stats/` | Live platform-wide counts (victims rescued, IDs issued, regions monitored, etc.), pulled directly from the database |
| `/api/status/` (root) | Simple API health check ("Welcome to DRMS Backend API") |

---

## Setup

1. **Clone and enter the project**
   ```bash
   cd Umeed
   ```

2. **Create a virtual environment and install dependencies**
   ```bash
   python -m venv venv
   source venv/bin/activate      # Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Apply migrations**
   ```bash
   python manage.py migrate
   ```

4. **(Optional) Create an admin user**
   ```bash
   python manage.py createsuperuser
   ```

5. **Run the server**
   ```bash
   python manage.py runserver
   ```

6. Visit `http://127.0.0.1:8000/`

---

## Notes for contributors / judges

- **Security hardening:** The supply management module has been hardened — authentication on write endpoints, XSS fixes, and proper CORS configuration.
- **Live stats, not demo data:** The `/api/portal/stats/` endpoint reflects real row counts from the database at request time — no hardcoded numbers on the landing page dashboard.
- **`migration` app:** Currently a scaffold with no models/views wired up yet — reserved for a future migration-center module.
- **Before deploying:** set `DEBUG = False`, fill in `ALLOWED_HOSTS`, move `SECRET_KEY` to an environment variable, and switch `CORS_ALLOW_ALL_ORIGINS` to an explicit allow-list in `drms/settings.py`.

---

## Team

Built by the Umeed team for Smart India Hackathon 2025, Problem Statement 1440.
