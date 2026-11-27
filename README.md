# CPE494-cloudproject

CPE494 Cloud Security Project. This repository is for our university class, where we were assigned to learn how to use the web application security scanner **OWASP ZAP**.

The focus of the project is **ZAP itself**: how it works, how to use its main features, and what it can and cannot find. To test it properly we needed targets, so this repository contains:

- **TechVault**: a small e-commerce web app we built as a **test target for ZAP**, with six vulnerabilities planted on purpose, so we know exactly what ZAP *should* find.
- **OWASP Juice Shop**: a well-known, deliberately vulnerable app used as a second, independent target.

We run ZAP against both targets, then compare what ZAP finds automatically with what we find through manual testing.

> [!WARNING]
> Both target applications are **intentionally insecure**. Run them only on your own machine for learning purposes. Never deploy them to a public server or expose them to the internet.

---

## What is OWASP ZAP?

**ZAP (Zed Attack Proxy)** is a free, open-source **DAST** (Dynamic Application Security Testing) tool. It tests a web application from the outside, while the app is running, the same way an attacker would, without needing the source code.

ZAP works as an **intercepting proxy**: it sits between your browser and the web app, records every request and response, and can modify, replay and attack them.

> **Note on the name:** The tool was originally an OWASP project, which is why it is widely known as *OWASP ZAP*. In 2024 its core developers joined Checkmarx and it is now branded **ZAP by Checkmarx**. It is still free and open source, and it is the same tool. The official site is [zaproxy.org](https://www.zaproxy.org/).

### Main ZAP features we used

| Feature | What it does |
|---|---|
| **Proxy / History** | Records all traffic between the browser and the app |
| **Spider** | Crawls links in the HTML to discover pages |
| **AJAX Spider** | Uses a real browser to crawl JavaScript-heavy single-page apps (needed for both of our targets) |
| **Passive Scan** | Inspects traffic without sending extra requests (missing security headers, cookie flags, information leaks) |
| **Active Scan** | Sends attack payloads (SQL injection, XSS, path traversal, ...) to discovered endpoints |
| **Manual Explore** | Launches a browser already proxied through ZAP so you can use the app by hand |
| **Breakpoints** | Pause a request before it is sent, edit it, then forward it (e.g. change a price at checkout) |
| **Request Editor** | Resend any recorded request with your own changes |
| **OpenAPI Import** | Loads an API definition so ZAP knows every endpoint without crawling |
| **Reports** | Exports all alerts as an HTML/JSON/PDF report |

Every finding is shown as an **alert** with a risk level (High / Medium / Low / Informational) and a confidence level.

---

## The Test Targets

The lab runs as four Docker containers:

| Container | Technology | Port | Purpose |
|---|---|---|---|
| `zap-frontend` | nginx | 8080 | TechVault web UI (HTML/CSS/JS) |
| `zap-backend` | Node.js + Express | 5000 | TechVault REST API |
| `zap-db-container` | PostgreSQL 15 | internal only | TechVault database, seeded by `init.sql` |
| `juice-shop` | OWASP Juice Shop | 3000 | Second, independent target |

```
ZAP (desktop app on the host)
 │  proxies / scans
 ├──► TechVault Frontend (8080) ──► TechVault API (5000) ──► PostgreSQL
 └──► OWASP Juice Shop (3000)
```

ZAP itself runs as the normal desktop application on the host machine, not in Docker, because the GUI and *Manual Explore* are the main parts we are studying.

### Project Structure

```
projectCPE494/
├── docker-compose.yml      # Starts all four target containers
├── database/
│   ├── Dockerfile
│   └── init.sql            # Creates tables (users, products, reviews, orders) + seed data
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── db.js               # PostgreSQL connection
│   ├── openapi.js          # OpenAPI spec, served at /openapi.json for ZAP import
│   ├── server.js           # Entry point, mounts all routes
│   └── routes/
│       ├── auth.js         # Login / Register
│       ├── products.js     # Product list, search, reviews
│       ├── orders.js       # Checkout and order history
│       ├── users.js        # User profile
│       └── admin.js        # Admin: manage products, view users and orders
└── frontend/
    ├── Dockerfile
    ├── index.html          # Single page with 6 views
    ├── style.css
    └── js/
        ├── api.js          # Fetch wrapper (set baseUrl here)
        ├── auth.js         # Login / Register and session
        ├── store.js        # Catalog, search, product detail, reviews
        ├── cart.js         # Cart and checkout
        ├── profile.js      # Profile and order history
        ├── admin.js        # Admin dashboard
        └── app.js          # Navigation and startup
```

---

## Getting Started

### Requirements

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [ZAP](https://www.zaproxy.org/download/) (desktop app)

### 1. Start the targets

From the project folder:

```bash
docker compose up -d --build
```

The first run downloads the images and takes a few minutes. Check that all four containers are running:

```bash
docker ps
```

### 2. Open the targets

| Target | URL |
|---|---|
| TechVault store | http://localhost:8080 |
| TechVault API | http://localhost:5000/api/v1 |
| TechVault OpenAPI spec | http://localhost:5000/openapi.json |
| OWASP Juice Shop | http://localhost:3000 |
| Juice Shop scoreboard | http://localhost:3000/#/score-board |

TechVault test accounts:

| Username | Password | Role |
|---|---|---|
| `admin` | `admin123` | admin |
| `alice` | `alice123` | customer |
| `bob` | `bob123` | customer |

### 3. Stop the targets

```bash
docker compose down
```

This removes the containers. The TechVault database is recreated from `init.sql` on the next start, so all test data resets.

> **Note:** If you change any file in `frontend/` (for example `js/api.js`), rebuild that container with `docker compose up -d --build frontend` and hard-refresh the browser (Ctrl+F5).

---

## How We Test with ZAP

### Step 1: Automated Scan
1. Open ZAP and choose **Automated Scan**.
2. Enter `http://localhost:8080` (TechVault) or `http://localhost:3000` (Juice Shop).
3. Enable **Use AJAX Spider**, because both apps are single-page JavaScript apps and the normal spider finds very little on its own.
4. Click **Attack** and review the **Alerts** tab when it finishes.

### Step 2: API Scan (TechVault)
1. Go to **Import → Import an OpenAPI Definition from a URL**.
2. Enter `http://localhost:5000/openapi.json`.
3. Right-click the imported site in the **Sites** tree → **Attack → Active Scan**.

ZAP can only test the endpoints that the definition describes. Endpoints left out of the spec are invisible to this scan, which is one of the things we compare.

### Step 3: Manual Explore
1. Choose **Manual Explore**, enter the target URL, and click **Launch Browser**. The browser is automatically proxied through ZAP.
2. Log in and use the app normally. Everything appears in ZAP's **History** tab.
3. Use **Breakpoints** (the green circle button) to stop a request, edit it, and forward it. For example, change `total_price` in the checkout request.
4. Use **Open/Resend with Request Editor** on any recorded request to change IDs, roles or parameters.

This is how logic and access-control flaws are found. ZAP's automated scanners do not understand *who* should be allowed to see something or *what* a price should be.

### Step 4: Generate a Report
**Report → Generate Report** exports all alerts as HTML for documentation.

---

## Inspecting the Database

To confirm the effect of an attack (for example a manipulated order price or a stored XSS payload), open a SQL shell inside the database container:

```bash
docker exec -it zap-db-container psql -U postgres -d securitylab
```

Useful commands: `\dt` (list tables), `SELECT * FROM users;`, `SELECT * FROM orders;`, `SELECT * FROM reviews;`, `\q` (quit).

---

## Planted Vulnerabilities in TechVault

<details>
<summary>Spoilers: click to show the vulnerabilities built into TechVault</summary>

### Group 1: Technical flaws that ZAP detects easily

| # | Vulnerability | Location | Cause |
|---|---|---|---|
| 1 | SQL Injection | `GET /api/v1/products?q=` | Search term concatenated directly into the SQL query |
| 2 | Stored XSS | `POST /api/v1/products/:id/reviews` | Reviews stored without sanitizing and rendered with `innerHTML` |
| 3 | Security Misconfiguration / Information Disclosure | Whole API | `Access-Control-Allow-Origin: *`, public `/openapi.json`, raw SQL errors returned to the client |

### Group 2: Logic and access-control flaws that need manual testing

| # | Vulnerability | Location | Cause |
|---|---|---|---|
| 4 | IDOR | `GET /api/v1/users/:id`, `GET /api/v1/orders/user/:userId` | No check that the logged-in user owns the requested ID |
| 5 | Broken Access Control | `/api/v1/admin/*` | Admin menu hidden in the UI only, with no role check on the backend |
| 6 | Business Logic Flaw (Price Manipulation) | `POST /api/v1/orders` | Backend trusts `total_price` sent by the client |

</details>

## Credits

- [ZAP](https://www.zaproxy.org/) (formerly OWASP ZAP)
- [OWASP Juice Shop](https://github.com/juice-shop/juice-shop) by Björn Kimminich and contributors