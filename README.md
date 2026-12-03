# Livestock Profiling

A full-stack pig farm management system for maintaining an animal registry and recording health, vaccination, breeding, and weight data. The application uses a React single-page interface, PHP JSON API endpoints, and a MariaDB/MySQL database.

## Features

- **Dashboard:** herd totals, healthy/sick/quarantined counts, vaccine status, upcoming vaccination list, and herd status distribution.
- **Pig management:** create, view, search, edit, and delete pigs, including tag number, breed, gender, birth date, status, and latest weight.
- **Health records:** record visits, veterinarians, observations, diagnoses, and link them to individual pigs.
- **Vaccinations:** track administered vaccines, dosage, batch number, administrator, and next due date.
- **Breeding:** track dams and sires, mating dates, farrowing dates, litter counts, weaning counts, and notes.
- **Weight log:** add weight entries, filter and search by pig or text, view averages and trends, and display each pig's weight history as a sparkline.

## Technology Stack

| Area | Technology |
|---|---|
| Frontend | React 19, React Router 7, Vite 8 |
| Styling | Custom CSS with DM Sans and Tabler Icons |
| Backend | PHP with PDO |
| Database | MariaDB/MySQL |
| Local server | XAMPP/Apache |

## Project Structure

```text
Livestock_Profiling/
├── api/
│   ├── dashboard.php       # Dashboard summary queries
│   ├── pigs.php            # Pig CRUD
│   ├── health.php          # Health-record CRUD
│   ├── vaccinations.php    # Vaccination-record CRUD
│   ├── breeding.php        # Breeding-record CRUD
│   └── weight_log.php      # Weight-entry CRUD
├── database/
│   └── db_livestock.sql    # Database schema and initial sample pig
├── includes/
│   └── db_livestock.php    # Shared PDO database connection
├── livestock-react/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx         # Client routes
│       ├── main.jsx        # React entry point
│       ├── index.css       # Global application styling
│       ├── api/client.js   # PHP API wrapper
│       ├── components/     # Layout, modal, toast, and status UI
│       └── pages/          # Dashboard and feature pages
└── assets/images/
    └── logo.jpg
```

## Requirements

- XAMPP with Apache and PHP
- PHP PDO MySQL extension
- MariaDB or MySQL
- Node.js and npm

## Installation

### 1. Clone or place the project

Place the repository in the XAMPP web root:

```text
C:\xampp\htdocs\Livestock_Profiling
```

The folder name must remain `Livestock_Profiling` because the frontend API client is configured for that URL.

### 2. Create the database

Start Apache and MySQL in XAMPP, open phpMyAdmin, and import:

```text
database/db_livestock.sql
```

The import creates the `db_livestock` database objects. The dump includes one sample pig; all created records use `AUTO_INCREMENT` primary keys.

### 3. Configure the database connection

The default connection is in `includes/db_livestock.php`:

```php
mysql:host=localhost;dbname=db_livestock;charset=utf8mb4
username: root
password: (empty)
```

Change these values if the local MySQL/MariaDB credentials differ.

### 4. Install and run the frontend

```powershell
cd C:\xampp\htdocs\Livestock_Profiling\livestock-react
npm install
npm run dev
```

Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

Apache must be running for the frontend to call the PHP API at:

```text
http://localhost/Livestock_Profiling/api
```

To create a production build:

```powershell
npm run build
npm run preview
```

Build output is written to `livestock-react/dist/`. The PHP API is separate and remains served by Apache.

## Running the Application

Start:

1. MySQL/MariaDB in XAMPP.
2. Apache in XAMPP.
3. `npm run dev` inside `livestock-react`.

Then open `http://localhost:5173`.

The PHP API CORS configuration allows requests from `http://localhost:5173`. If Vite, Apache, or the project is hosted on a different origin or folder name, update `livestock-react/src/api/client.js` and the `Access-Control-Allow-Origin` headers in the API files.

## Frontend Structure

`src/main.jsx` mounts the React application. `src/App.jsx` defines the following browser routes:

| Route | Page | Purpose |
|---|---|---|
| `/` | Dashboard | Summary cards and herd/vaccination status |
| `/pigs` | Pigs | Pig registry and latest weight |
| `/health` | Health | Veterinary visits and diagnoses |
| `/vaccinations` | Vaccinations | Vaccine schedules and records |
| `/breeding` | Breeding | Mating and farrowing records |
| `/weight-log` | Weight Log | Weight history, trends, and statistics |

`Layout.jsx` supplies the sidebar, top bar, live clock, navigation, and page content container. `Modal.jsx`, `StatusBadge.jsx`, and `Toast.jsx` provide shared UI behavior.

The pages load data with `src/api/client.js`, keep the response in component state, and render it in tables or cards. Searches are performed in the browser. Add, edit, and delete operations send JSON to PHP and reload the relevant data after a successful response.

## API Endpoints

All endpoints return JSON and support `OPTIONS` preflight requests. CRUD endpoints accept JSON request bodies and use prepared PDO statements.

| Endpoint | Methods | Description |
|---|---|---|
| `api/dashboard.php` | `GET` | Herd totals, vaccine counts, status distribution, and the five nearest vaccination deadlines |
| `api/pigs.php` | `GET`, `POST`, `PUT`, `DELETE` | Pig records plus latest weight |
| `api/health.php` | `GET`, `POST`, `PUT`, `DELETE` | Health records joined with pig details |
| `api/vaccinations.php` | `GET`, `POST`, `PUT`, `DELETE` | Vaccination records and available pig options |
| `api/breeding.php` | `GET`, `POST`, `PUT`, `DELETE` | Breeding records with dam and sire tags |
| `api/weight_log.php` | `GET`, `POST`, `PUT`, `DELETE` | Weight entries joined with pig details |

Record deletions use these JSON keys:

- Pig: `animal_id`
- Health: `record_id`
- Vaccination: `vaccination_id`
- Breeding: `breeding_id`
- Weight: `log_id`

## Database Design

### `pig`

Stores the central animal registry.

- Primary key: `animal_id`
- Unique: `tag_number`
- `gender`: `Boar` or `Sow`
- `status`: `Healthy`, `Sick`, `Quarantined`, `Sold`, or `Deceased`

Deleting a pig cascades to its health, vaccination, breeding, and weight records. A breeding record's sire link is set to `NULL` when the sire pig is deleted.

### `health_record`

Stores veterinary visits with an `animal_id`, visit date, veterinarian, observation, and diagnosis.

### `health_treatment`

Supports linked treatments with medication, dosage, and notes. The current frontend and PHP API do not expose this table.

### `vaccination_record`

Stores vaccine name, administration date, dosage, next due date, batch number, and administrator.

### `breeding_record`

Stores the sow through `animal_id`, optional boar through `sire_id`, mating date, expected and actual farrowing dates, piglet totals, and notes.

### `weight_log`

Stores each pig's weighed date, float weight in kilograms, and optional notes.

Relationships are defined as foreign keys with cascading pig or health-record deletion. All tables use `utf8mb4`.

## Dashboard Calculations

The dashboard PHP endpoint calculates:

- **Healthy:** pigs whose status is `Healthy`.
- **Sick / Quarantined:** pigs in either of those two statuses.
- **Upcoming:** vaccination records due from today through the next 30 days.
- **Overdue:** vaccination records with a due date before today.
- **Herd status:** counts grouped by each pig status.

Vaccination deadlines are ordered ascending and limited to five records.

## Development Notes

- The frontend uses browser `fetch` calls and does not include authentication or authorization.
- API responses and client state are not cached; each page reloads its data as needed.
- API errors are currently returned as raw PDO/JSON behavior rather than a centralized error format.
- Most forms use HTML date and number controls, but required-field behavior is mostly browser-oriented; PHP endpoints do not implement a centralized validation layer.
- XAMPP's PHP and MySQL/MariaDB must run together with the Vite development server.
- External assets require internet access for Google Fonts and the Tabler Icons CDN.

## npm Scripts

Run these inside `livestock-react`:

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the built frontend locally |
