# Schedulo AI - AI-Based Smart Timetable Assistant

Schedulo AI is a full-stack, AI-based collegiate scheduling system designed to generate conflict-free timetables for department classes, instructors, and lecture halls.

---

## Key Features

- **AI-Based Generation**: A heuristic constraint-satisfaction backtracking engine that schedules classes, labs, and theory courses instantly while avoiding overlapping periods.
- **Advanced Constraint Checkers**:
  - **No Faculty clashes** (instructors can't be in two places at once).
  - **No Classroom/Room clashes** (rooms can only host one session at a time).
  - **Consecutive Lab hours** (multi-hour slots scheduled continuously).
  - **Faculty Max Workload Limits** and **Personal Unavailability Periods**.
- **Interactive Timetable Grid**: Toggle schedule views by Class, Faculty, or Room.
- **Manual Overrides with Real-Time Validation**: Click any occupied slot to manually edit the timing/room/faculty; the backend instantly verifies and rejects overlaps.
- **PDF & CSV Export**: Print clean grid timetables to paper/PDF or download CSV reports for Excel.
- **Preconfigured Seed Data**: Populate a mock Computer Science Department with a single click from the dashboard.

---

## Technology Stack

- **Frontend**: React (Vite) + Lucide Icons + Modern CSS with HSL variables (Glassmorphism & Sleek Dark theme).
- **Backend**: Spring Boot (Java 26) + Spring Data JPA + Hibernate.
- **Databases**: MySQL 8.0 (Primary) and H2 Database (local development in-memory file fallback).

---

## Project Structure

```
Smart AI/
├── backend/            # Spring Boot backend (Gradle build)
├── frontend/           # React + Vite frontend
├── docker-compose.yml  # MySQL 8.0 Docker configuration
└── README.md           # Getting started guide (this file)
```

---

## Getting Started

### Prerequisites

Ensure you have the following installed on your machine:
- **Java JDK 21+** (System is verified running Java 26)
- **Node.js (v18+)**
- **Docker Desktop** (optional, for MySQL)

---

### Step 1: Running the Database (Choose Option A or B)

#### Option A: Running with Docker (Recommended for MySQL)
1. Make sure **Docker Desktop** is running.
2. Open your terminal in the root directory `d:\Project\Smart AI` and run:
   ```bash
   docker compose up -d
   ```
   *This starts a MySQL instance on port `3306` with database name `timetabledb`.*

#### Option B: Running with H2 Fallback (No Setup Required)
If you don't have Docker running, Schedulo AI will automatically fall back to an **H2 file-based local database**. You do not need to install anything! The system runs out-of-the-box using the file `./backend/data/timetabledb`.

---

### Step 2: Running the Spring Boot Backend

1. Open a terminal in the `backend/` directory:
   ```bash
   cd backend
   ```
2. Run the application:
   - **For Docker/MySQL option**:
     ```powershell
     ./gradlew bootRun
     ```
   - **For H2 database fallback option**:
     ```powershell
     ./gradlew bootRun --args='--spring.profiles.active=h2'
     ```
3. The backend API is now running at: `http://localhost:8080`
   - *If running H2, you can debug and view database tables at `http://localhost:8080/h2-console` (Username: `sa`, Password: `password`, JDBC URL: `jdbc:h2:file:./data/timetabledb`).*

---

### Step 3: Running the React Frontend

1. Open a new terminal in the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Start the Vite development server:
   ```bash
   npm run dev
   ```
3. Open your browser and navigate to:
   ```
   http://localhost:5173
   ```

---

## How to Test Schedulo AI

1. Open `http://localhost:5173`.
2. On the **Overview Dashboard**, click the **Seed Database** button at the top right.
   - *This will auto-populate the database with demo Faculty (e.g. Dr. Alan Turing), Subjects (e.g. Compiler Design), Rooms, and default timeslots.*
3. Navigate to the **Timetable AI** tab:
   - Review the existing Course Mappings on the left (which connects a class, subject, and teacher).
   - Select the department and click **Solve & Generate**.
   - The conflict-free timetable will immediately render in the weekly grid!
4. Click on any scheduled slot to open the **Manual Schedule Override** modal. Try modifying the timeslot or room to test the real-time conflict checking engine!
