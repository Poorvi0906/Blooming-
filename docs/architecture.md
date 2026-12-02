# System Architecture & Database Design — Bloomingಬಾಲ್ಯ

> *Every Child. Every Milestone. Every Bloom.*

## 1. High-Level System Architecture

```mermaid
flowchart LR
    U["Users: Admin / Teacher / Parent"] -->|HTTPS + JWT| FE["React.js + Vite SPA (Vercel)"]
    FE -->|REST API /api/*| BE["Node.js + Express.js API (Render)"]
    BE -->|Auth & RBAC Middleware| CTRL["Controllers & Analytics Service"]
    CTRL -->|Mongoose ODM| DB[("MongoDB Atlas")]
```

---

## 2. API Request–Response Flow (with RBAC)

```mermaid
sequenceDiagram
    participant C as React Client (Axios)
    participant M as Auth & Role Middleware
    participant S as Controller / Service
    participant D as MongoDB Atlas

    C->>M: Request + Authorization: Bearer <JWT>
    alt Invalid or missing token
        M-->>C: 401 Unauthorized
    else Valid token, unauthorized role or record
        M-->>C: 403 Forbidden
    else Authorized
        M->>S: Forward req.user
        S->>D: Mongoose Query / Aggregation
        D-->>S: Documents / Aggregated Result
        S-->>C: 200 OK / 201 Created (JSON)
    end
```

---

## 3. Database Entity–Relationship (ER) Diagram

```mermaid
erDiagram
    USER ||--o{ CLASS : "assigned as teacher"
    USER ||--o{ STUDENT : "linked as parent"
    CLASS ||--o{ STUDENT : "enrolls"
    CLASS ||--o{ ATTENDANCE : "has daily"
    USER ||--o{ ATTENDANCE : "markedBy"
    ACTIVITY ||--o{ ACTIVITY_SESSION : "conducted as"
    CLASS ||--o{ ACTIVITY_SESSION : "hosts"
    USER ||--o{ ACTIVITY_SESSION : "led by teacher"
    STUDENT ||--o{ OBSERVATION : "observed in"
    ACTIVITY_SESSION ||--o{ OBSERVATION : "linked to"
    USER ||--o{ OBSERVATION : "recorded by teacher"
    USER ||--o{ ANNOUNCEMENT : "published by admin"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
        string role "admin | teacher | parent"
        string phone
        ObjectId[] assignedClasses
        boolean isActive
    }
    CLASS {
        ObjectId _id PK
        string name
        string ageGroup
        string academicYear
        ObjectId[] teachers
        number capacity
        boolean isActive
    }
    STUDENT {
        ObjectId _id PK
        string admissionNumber UK
        string firstName
        string lastName
        date dateOfBirth
        string gender
        ObjectId classId FK
        ObjectId[] parents
        string status "active | inactive"
    }
    ATTENDANCE {
        ObjectId _id PK
        ObjectId classId FK
        string date "YYYY-MM-DD"
        ObjectId markedBy FK
        array records "studentId, status, note"
    }
    ACTIVITY {
        ObjectId _id PK
        string title
        string category
        string description
        string[] developmentalAreas
        boolean isActive
    }
    ACTIVITY_SESSION {
        ObjectId _id PK
        ObjectId activityId FK
        ObjectId classId FK
        ObjectId teacherId FK
        date date
        ObjectId[] participants
        string notes
    }
    OBSERVATION {
        ObjectId _id PK
        ObjectId studentId FK
        ObjectId classId FK
        ObjectId teacherId FK
        ObjectId activitySessionId FK
        date date
        array ratings "area, level (1-4)"
        string feedback
    }
    ANNOUNCEMENT {
        ObjectId _id PK
        string title
        string message
        string targetAudience "all | teachers | parents"
        string priority "normal | important"
        ObjectId createdBy FK
    }
```

## 4. Six Developmental Areas
Every `Activity` and `Observation` maps to one or more of the following educational areas:
1. `Communication` — Speaking, listening, and expressing ideas.
2. `Creativity` — Imagination, drawing, and creative expression.
3. `Social participation` — Teamwork, sharing, and interaction.
4. `Motor skills` — Movement and coordination.
5. `Problem-solving` — Reasoning and completing simple tasks.
6. `Independence` — Self-help skills and independent participation.
