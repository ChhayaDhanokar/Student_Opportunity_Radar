# Student Opportunity Intelligence Platform

The **Student Opportunity Intelligence Platform** is a unified production-ready hub where students discover, track, and manage internships, jobs, hackathons, scholarships, and academic workshops. It integrates automatic opportunity scraping, AI-powered resume analysis, matching algorithms, and automated deadline reminders.

---

## 🏗️ System Architecture

```
                                +-----------------------------------+
                                |         React Frontend            |
                                |     (Vite + Tailwind CSS)         |
                                +-----------------+-----------------+
                                                  |
                                           JWT / HTTP REST
                                                  |
                                                  v
                                +-----------------+-----------------+
                                |        Spring Boot API            |
                                |       (Spring Security)           |
                                +--------+----------------+---------+
                                         |                |
                                        JDBC             HTTP
                                         |                |
                                         v                v
                         +---------------+---+   +--------+----------+
                         |    PostgreSQL     |   |  FastAPI Service  |
                         |     Database      |   | (Python AI Engine)|
                         +-------------------+   +-------------------+
                                                          ^
                                                          |
                                                       HTTP / POST
                                                          |
                                                 +--------+----------+
                                                 |  Python Scraper   |
                                                 | (Scheduler Agent) |
                                                 +-------------------+
```

---

## 📂 Project Structure

```
d:\Student_OR
├── docker-compose.yml       # Multi-container orchestration
├── schema.sql               # Database definitions & seed data
├── README.md                # System documentation
├── backend/                 # Spring Boot Backend API
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/java/com/platform/opportunity/
│       ├── config/          # JWT Filters, Security filters
│       ├── controller/      # Auth, User, Admin REST routers
│       ├── dto/             # Request & Response wrappers
│       ├── entity/          # JPA entity mappings
│       ├── exception/       # Globals error interception
│       ├── repository/      # Spring Data JPA repositories
│       └── service/         # Business services (AI, reminders)
├── ai_service/              # Python FastAPI AI Service
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── main.py              # API routes
│   ├── resume_parser.py     # Regex heuristic parser
│   ├── recommender.py       # Weighted match scorer
│   └── skill_gap.py         # Career gap suggestions
├── scraper/                 # Opportunity web crawler
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── scraper.py           # Scraping logic and backend JWT sync
│   └── scheduler.py         # Scheduler cron triggers
└── frontend/                # React Vite Frontend SPA
    ├── Dockerfile
    ├── package.json
    ├── tailwind.config.js   # Custom premium design tokens
    └── src/
        ├── App.jsx          # Routing & Guards
        ├── main.jsx         # DOM Bootstrapper
        ├── index.css        # Tailwind directives & global styling
        ├── components/      # Global Layout (Navbar, Sidebar)
        ├── context/         # Auth & Theme states
        ├── services/        # Axios API client wrapper
        └── pages/           # Pages (Dashboard, Tracker, Profile)
```

---

## 🔑 Authentication & Security Flow

1. **Password Hashing**: Student and administrator passwords are encrypted via BCrypt inside the `UserService` before storage.
2. **Login Verification**: On verification, `JwtTokenProvider` signs a JWT containing the user email and authorization role.
3. **Session Interceptor**: The React app stores the JWT token inside `localStorage`. Axios automatically injects the token as a `Authorization: Bearer <JWT>` header.
4. **Spring Guard**: `JwtAuthenticationFilter` intercepts incoming REST calls, validates signature flags, and registers authentication states into Spring's `SecurityContextHolder` to filter roles.

---

## 🧠 Match Scoring & Recommendations

The FastAPI AI service computes match scores ($S_{match}$) based on a weighted combination of skills, academic branch, and categorical interests:

$$S_{match} = (W_{skills} \cdot S_{skills}) + (W_{branch} \cdot S_{branch}) + (W_{interests} \cdot S_{interests})$$

Where weights are defined as:
* $W_{skills} = 0.70$ (Technical skills alignment)
* $W_{branch} = 0.15$ (Branch/major context match)
* $W_{interests} = 0.15$ (Student career categories overlaps)

### 1. Skills Score ($S_{skills}$)
Determined using intersection overlap against required skills:
$$S_{skills} = \frac{|Skills_{student} \cap Skills_{required}|}{|Skills_{required}|}$$

### 2. Branch Score ($S_{branch}$)
* $1.0$ if user's branch keywords (e.g. computer science) are directly described in the posting.
* $0.8$ if mapped keywords overlap.
* $0.5$ default fallback.

### 3. Interests Score ($S_{interests}$)
Matches student interest tags (e.g., Web Development) with opportunity title keywords.

---

## 🛠️ Deployment Instructions

### Method A: Docker Compose (Recommended)
This runs the entire stack immediately, mapping public web ports on port 80.

1. Ensure Docker Desktop is installed and running.
2. In the root workspace directory, compile and launch services:
   ```bash
   docker-compose up --build -d
   ```
3. Access the web interface at: `http://localhost`.

---

### Method B: Manual Local Startup
If you wish to run services standalone on your local development machine:

#### 1. PostgreSQL Database
1. Create a database called `opportunity_db`.
2. Execute the queries inside the `schema.sql` file to set up tables and insert seed records.

#### 2. FastAPI AI Service
1. Navigate to the folder:
   ```bash
   cd ai_service
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   .\venv\Scripts\activate
   ```
3. Install dependencies and start the uvicorn server:
   ```bash
   pip install -r requirements.txt
   python main.py
   ```
4. Verifiable on: `http://localhost:8000/health`.

#### 3. Spring Boot Backend
1. Navigate to the folder:
   ```bash
   cd backend
   ```
2. Build and boot the jar file using the Maven wrapper:
   ```bash
   ./mvnw spring-boot:run
   ```
3. Verifiable on: `http://localhost:8080/api/opportunities`.

#### 4. Web Scraper Scheduler
1. Navigate to the scraper folder:
   ```bash
   cd scraper
   ```
2. Install libraries and start scheduler scheduler:
   ```bash
   pip install -r requirements.txt
   python scheduler.py
   ```

#### 5. React Frontend
1. Navigate to the folder:
   ```bash
   cd frontend
   ```
2. Install npm assets and boot Vite dev environment:
   ```bash
   npm install
   npm run dev
   ```
3. Open a browser page at: `http://localhost:5173`.

---

## 🛰️ Core Rest API Directory

| Endpoint | Method | Role | Description |
|---|---|---|---|
| `/api/auth/register` | POST | Public | Registers a new student account |
| `/api/auth/login` | POST | Public | Validates credentials and returns JWT token |
| `/api/users/profile` | GET | User | Fetches current authenticated profile |
| `/api/users/profile/resume` | POST | User | Uploads PDF resume for entity parsing |
| `/api/opportunities` | GET | User | Lists opportunity postings with search/sort filters |
| `/api/opportunities/{id}/bookmark`| POST | User | Bookmarks opportunity to user saved list |
| `/api/applications` | GET | User | Fetches applications pipeline for tracker |
| `/api/recommendations` | GET | User | Fetches AI recommendations ranked by match score |
| `/api/recommendations/{oppId}/gap-analysis` | GET | User | Generates skill gaps and learning pathways |
| `/api/admin/stats` | GET | Admin | Retrieves system-wide metric analytics |
| `/api/admin/opportunities`| POST | Admin | Manually creates a new opportunity |
| `/api/admin/users` | GET | Admin | Lists registered platform user accounts |

---

## 👤 Seed Accounts

* **Student Account**:
  * Email: `student@platform.com`
  * Password: `student123`
* **Admin Account**:
  * Email: `admin@platform.com`
  * Password: `admin123`
