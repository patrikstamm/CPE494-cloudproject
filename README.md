# CPE494-cloudproject

CPE494 Cloud Security Project. This repository is for our university class, where we were assigned to learn how to use the web security scanner **OWASP ZAP**.

To do that, we built **TechVault**, a small e-commerce web app with deliberately planted vulnerabilities, and run it alongside **OWASP Juice Shop** as a well-known reference target. We then compare what ZAP finds automatically against what we find through manual testing.

> [!WARNING]
> This application is **intentionally insecure**. Run it only on your own machine for learning purposes. Never deploy it to a public server or expose it to the internet.

---

## Architecture

The lab runs as four Docker containers:

| Container | Technology | Port | Purpose |
|---|---|---|---|
| `zap-frontend` | nginx | 8080 | TechVault web UI (HTML/CSS/JS) |
| `zap-backend` | Node.js + Express | 5000 | TechVault REST API |
| `zap-db-container` | PostgreSQL 15 | internal only | TechVault database, seeded by `init.sql` |
| `juice-shop` | OWASP Juice Shop | 3000 | Reference vulnerable app for comparison |

```
Browser ──► Frontend (8080) ──► Backend API (5000) ──► PostgreSQL
Browser ──► Juice Shop (3000)
```

## Project Structure

```
projectCPE494/
├── docker-compose.yml      # Starts all four containers
├── database/
│   ├── Dockerfile
│   └── init.sql            # Creates tables (users, products, reviews, orders) + seed data
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── db.js               # PostgreSQL connection
│   ├── openapi.js          # OpenAPI spec, served at /openapi.json for ZAP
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

## Getting Started

### Requirements

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [OWASP ZAP](https://www.zaproxy.org/download/)

### Run the lab

From the project folder:

```bash
docker compose up -d --build
```

The first run downloads the images and takes a few minutes. Check that all four containers are running:

```bash
docker ps
```

### Open the targets

| Target | URL |
|---|---|
| TechVault store | http://localhost:8080 |
| TechVault API | http://localhost:5000/api/v1 |
| TechVault OpenAPI spec | http://localhost:5000/openapi.json |
| OWASP Juice Shop | http://localhost:3000 |
| Juice Shop scoreboard | http://localhost:3000/#/score-board |

### TechVault test accounts

| Username | Password | Role |
|---|---|---|
| `admin` | `admin123` | admin |
| `alice` | `alice123` | customer |
| `bob` | `bob123` | customer |

### Stop the lab

```bash
docker compose down
```

This removes the containers. The database is recreated from `init.sql` on the next start, so all test data resets.

> **Note:** If you change any file in `frontend/` (for example `js/api.js`), rebuild that container with `docker compose up -d --build frontend` and hard-refresh the browser (Ctrl+F5).

## Testing with OWASP ZAP

1. **Automated Scan:** In ZAP, choose *Automated Scan* and enter `http://localhost:8080` or `http://localhost:3000`. Enable the AJAX Spider, since both apps are single-page JavaScript apps.
2. **API Scan:** Use *Import → Import an OpenAPI Definition from a URL* with `http://localhost:5000/openapi.json`, then run an Active Scan against the imported endpoints.
3. **Manual Explore:** Use *Manual Explore* to open a browser proxied through ZAP, log in, and use the app normally. Then intercept and modify requests (for example the checkout request) to test logic flaws that automated scanning cannot understand.

## Inspecting the Database

Open a SQL shell inside the database container:

```bash
docker exec -it zap-db-container psql -U postgres -d securitylab
```

Useful commands: `\dt` (list tables), `SELECT * FROM users;`, `SELECT * FROM orders;`, `\q` (quit).

## Planted Vulnerabilities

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

- [OWASP ZAP](https://www.zaproxy.org/)
- [OWASP Juice Shop](https://github.com/juice-shop/juice-shop) by Björn Kimminich and contributors

