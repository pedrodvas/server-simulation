# Implementation Guide: Traffic Simulator and Key-Value Store

This document was created to guide you through building a full-stack project focused on understanding the integration between **Frontend (TypeScript)**, **Backend (Python or Rust)**, and **Database (PostgreSQL)**, including a traffic simulation layer.

Since the goal is for you to write the code manually, this guide outlines the architecture, core concepts, recommended tools, and a step-by-step roadmap of what needs to be built in each layer.

---

## 1. Architecture Overview

The system will be divided into four main parts that communicate with each other:

1. **Database (PostgreSQL):** Stores `key` and `value` pairs (Redis-style, but persisted on disk in Postgres).
2. **Backend (REST API):** Receives HTTP requests, queries or inserts data in PostgreSQL, and returns JSON responses.
3. **Frontend (Web Interface):** Allows manually registering keys/values, querying values, and **starting/monitoring the user simulation**.
4. **Simulation Engine (Load):** Can live either in the Frontend (firing multiple asynchronous requests via the browser) or in a separate script/endpoint in the Backend that generates concurrency. *(To start, having the Frontend itself fire bursts of requests is great for visualizing behavior in real time).*

---

## 2. Tech Stack Selection (Recommendations)

To stay focused on integration without getting bogged down in excessive configuration:

- **Database:** PostgreSQL.
- **Backend (Choose one option):**
  - **Option A — Python (Recommended for agility):** Use the **FastAPI** framework. It is modern, fast, generates automatic documentation (Swagger) so you can test your routes before even having a frontend, and features strong typing that pairs well with TypeScript. To connect to the database, use `psycopg` (version 3) or `SQLAlchemy`.
  - **Option B — Rust (Recommended for learning concurrency and performance):** Use **Axum** or **Actix-web** as the HTTP server, **Tokio** as the asynchronous runtime, and **SQLx** to communicate with PostgreSQL (SQLx validates your SQL queries at compile time).
- **Frontend:** **Vite + React + TypeScript**. Vite creates a lightweight and extremely fast project without the complexity of full-stack frameworks like Next.js (which could blur the boundary between frontend and backend early on).

---

## 3. Step-by-Step Execution Roadmap

### Phase 1: Setting Up the Database (PostgreSQL)
Before writing any application code, ensure the database exists and is accessible.

1. **Spin up a PostgreSQL instance:** Install it locally.
2. **Connect to the database:** Use a visual tool (such as DBeaver or pgAdmin) or the terminal (`psql`) to create a dedicated database for the project (e.g., `kv_simulator`).
3. **Model the table:** Create a simple table called `items` (or `kv_store`). It only needs:
   - A column for the `key` (Text, must be the **Primary Key** or have a `UNIQUE` constraint and be indexed for fast lookups).
   - A column for the `value` (Text or JSONB).
   - *(Optional)* A `created_at` or `access_count` column (a counter of how many times that key was read — great for seeing the simulation's impact later!).
4. **Seed initial data:** Manually insert 5 to 10 records via SQL so you have data to query during your initial tests.

---

### Phase 2: Building the Backend (The Bridge)
The goal here is to safely expose the database over the HTTP protocol.

1. **Project Setup:** Initialize the project (a virtual environment in Python or `cargo new` in Rust) and install the web server and Postgres driver dependencies.
2. **Database Connection (Connection Pool):**
   - *Important concept:* Do not open and close a database connection on every single request. Configure a **Connection Pool** on server startup. When you simulate dozens of users hitting the server simultaneously, the pool will manage the database access queue.
3. **Define Contracts (Data Models):** Create the structures representing API inputs and outputs (e.g., an object containing `key` and `value`).
4. **Implement Endpoints (Routes):**
   - `POST /items` (or `PUT /items/{key}`): Receives a key and value in the request body (JSON) and saves them to the database (if the key already exists, update the value — look up `UPSERT` or `ON CONFLICT` in PostgreSQL).
   - `GET /items/{key}`: Receives the key via the URL, queries Postgres, and returns the value. If not found, it should return HTTP status **404 (Not Found)**.
   - `GET /items`: Returns all registered keys (useful for the frontend to know which keys exist so it can simulate accesses to them).
5. **Configure CORS:** Since the Frontend and Backend will run on different ports (e.g., `5173` and `8000`), you will need to enable **CORS** middleware on the backend so the browser does not block requests.
6. **Test in isolation:** Use Postman, Insomnia, `curl`, or Swagger (if using FastAPI) to verify that creating and fetching keys works properly.

---

### Phase 3: Building the Base Frontend (TypeScript)
Now you will build the interface that consumes the API you just created.

1. **Setup:** Create the project with Vite using the `react-ts` template.
2. **Typing:** Create a types file (e.g., `types.ts`) mirroring the exact JSON objects your backend sends and receives.
3. **Service Layer (API Client):** Create isolated functions using `fetch` or `axios` to call your endpoints (`createItem`, `getItem`, `getAllKeys`).
4. **Manual Interface:**
   - Build a simple form with two inputs (`Key` and `Value`) and a save button.
   - Build a search field where you type a `Key` and see the returned `Value` on screen, along with the time the request took (in milliseconds).

---

### Phase 4: The User and Request Simulator
With the basic flow working end-to-end, we reach the most interesting part: generating traffic and observing how the components react.

1. **Simulation Control Panel (In the Frontend):**
   Create on-screen controls to configure the load test:
   - **Number of Virtual Users (Concurrency):** e.g., 10, 50, 100 simultaneous users.
   - **Total Requests (or Duration):** How many calls each user will make.
   - **Interval (Delay):** Wait time between requests from the same user (e.g., 100ms).
2. **Simulator Logic (TypeScript):**
   - First, fetch the list of available keys in the database (`GET /items`).
   - Create a function representing "1 User". In a loop, this user picks a random key from the list, records the start time (`performance.now()`), sends a `GET /items/{key}` request, and calculates the response time as well as whether it succeeded (status 200) or failed.
   - Launch multiple "Users" simultaneously using `Promise.all()`.
3. **Real-Time Metrics (Visual Feedback):**
   - Update on-screen state as requests finish to display:
     - Total requests sent vs. completed.
     - Success rate vs. errors (e.g., if the database hits its connection limit, you will see 500 errors appear!).
     - Average latency (average response time in ms).
     - Requests per second (RPS).

---

## 4. Next Steps and Extra Challenges (Optional)

Once everything above is working, you will have a solid grasp of a full-stack application's lifecycle. If you want to go further and simulate real-world software engineering bottlenecks:

- **Artificial Bottleneck:** Add an intentional `50ms` delay to the database query in the backend to simulate a heavy query and observe how frontend latency behaves under load.
- **Terminal Logs:** Watch your backend and PostgreSQL logs while the simulation runs to understand the order in which requests arrive and get processed.
- **In-Memory Cache:** Implement a simple dictionary/HashMap in your backend's memory before hitting PostgreSQL and compare the difference in latency (ms) and RPS in your simulator!