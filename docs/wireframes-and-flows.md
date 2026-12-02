# UI Wireframes & User Flows — Bloomingಬಾಲ್ಯ

## 1. Central Workflow & Role User Flows

```mermaid
flowchart TD
    L["Login Page (/login)"] --> AUTH{"JWT Role Check"}
    AUTH -->|Admin| AD["Admin Dashboard (/admin)"]
    AUTH -->|Teacher| TD["Teacher Dashboard (/teacher)"]
    AUTH -->|Parent| PD["Parent Dashboard (/parent)"]

    AD --> A1["Students / Teachers / Classes"]
    AD --> A2["Activity Catalogue"]
    AD --> A3["Preschool Analytics & Announcements"]

    TD --> T1["Mark Daily Attendance"]
    TD --> T2["Log Activity Session"]
    TD --> T3["Record Observation (1-4 Rubric + Feedback)"]
    TD --> T4["View Student Progress"]

    PD --> P1["Child Profile & Attendance"]
    PD --> P2["Classroom Activities & Feedback"]
    PD --> P3["6-Area Development Charts & Trends"]
```

---

## 2. Screen Wireframes

### A. Login Screen (`/login`)
```text
+----------------------------------------------------+
|  Bloomingಬಾಲ್ಯ                                     |
|  Every Child. Every Milestone. Every Bloom.        |
|                                                    |
|  [ Email Address                              ]    |
|  [ Password                                   ]    |
|  [              Sign In                       ]    |
|                                                    |
|  Role-based redirect -> Admin / Teacher / Parent   |
+----------------------------------------------------+
```

### B. Admin Dashboard (`/admin`)
```text
+-------------------------------------------------------------------+
| Bloomingಬಾಲ್ಯ   [Overview] [Students] [Teachers] [Classes] ...     |
+-------------------------------------------------------------------+
| [Total Students]  [Teachers]  [Classes]  [Observations This Week] |
+-------------------------------------------------------------------+
| Preschool Developmental Observations (6 Areas Bar Chart)            |
|  Communication | Creativity | Social | Motor | Problem | Indep.   |
+-------------------------------------------------------------------+
| Recent Announcements                      [+ New Announcement]    |
+-------------------------------------------------------------------+
```

### C. Teacher Observation Screen (`/teacher/observations`)
```text
+-------------------------------------------------------------------+
| Teacher Portal  [Dashboard] [Attendance] [Activities] [Observe]   |
+-------------------------------------------------------------------+
| Class: [Nursery A v]   Activity Session: [Storytelling - Today v] |
| Student: [Aarav K. v]  Date: [2026-12-02]                         |
|                                                                   |
| Relevant Developmental Areas (1=Emerging ... 4=Flourishing):      |
|  Communication:        (1) (2) (3*) (4)                           |
|  Social participation: (1) (2) (3)  (4*)                          |
|                                                                   |
| Teacher Feedback: [Shared ideas warmly during circle time...]     |
|                                        [ Save Observation ]       |
+-------------------------------------------------------------------+
```

### D. Parent Dashboard (`/parent`)
```text
+-------------------------------------------------------------------+
| Parent Portal   Child: [Aarav K. (Nursery A) v]                   |
+-------------------------------------------------------------------+
| [Attendance: 92%]  [Activities: 14]  [Observations: 18]           |
+-------------------------------------------------------------------+
| 6-Area Development Chart        | Historical Progress Trend       |
| (Areas without data show        | (Date-wise average rating line) |
|  "Not yet observed" - never 0)  |                                 |
+-------------------------------------------------------------------+
| Recent Teacher Feedback & Classroom Activities                    |
| Note: Insights support educational understanding, not diagnosis.  |
+-------------------------------------------------------------------+
```
