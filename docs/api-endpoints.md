# REST API Contracts — Bloomingಬಾಲ್ಯ

Base URL: `/api`  
Authentication: `Authorization: Bearer <JWT>` (required for all endpoints except `GET /api/health` and `POST /api/auth/login`).

---

## Module 1: Health & Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server & database readiness status (`200`) |
| `POST` | `/api/auth/login` | Public | Authenticate with email + password, returns JWT & user (`200` / `401`) |
| `GET` | `/api/auth/me` | Authenticated | Return current logged-in user profile (`200` / `401`) |
| `POST` | `/api/auth/register` | Admin | Create a new Admin, Teacher, or Parent account (`201` / `400` / `403`) |

## Module 2: Student Management
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/students` | Admin, Teacher (assigned), Parent (linked) | List students scoped to role (`200`) |
| `GET` | `/api/students/:id` | Admin, Teacher (assigned), Parent (linked) | Get single student profile (`200` / `403` / `404`) |
| `POST` | `/api/students` | Admin | Register a new student (`201` / `400`) |
| `PUT` | `/api/students/:id` | Admin | Update student profile, class, or parent links (`200` / `404`) |
| `PATCH` | `/api/students/:id/status` | Admin | Toggle `active` / `inactive` status (`200`) |

## Module 3: Teacher Management (Users)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users?role=teacher\|parent` | Admin | List teachers or parents (`200`) |
| `POST` | `/api/users` | Admin | Create teacher or parent user (`201`) |
| `PUT` | `/api/users/:id` | Admin | Update user details & assigned classes (`200`) |
| `PATCH` | `/api/users/:id/status` | Admin | Activate or deactivate user (`200`) |

## Module 4: Class Management
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/classes` | Admin (all), Teacher (assigned) | List classes with teacher & student counts (`200`) |
| `GET` | `/api/classes/:id` | Admin, Teacher (assigned) | Get class details & student roster (`200` / `403`) |
| `POST` | `/api/classes` | Admin | Create preschool class (`201`) |
| `PUT` | `/api/classes/:id` | Admin | Update class or teacher assignments (`200`) |
| `DELETE` | `/api/classes/:id` | Admin | Deactivate/delete empty class (`200`) |

## Module 5: Attendance Management
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/attendance` | Teacher (assigned class), Admin | Upsert daily attendance for `classId` + `date` (`200` / `201`) |
| `GET` | `/api/attendance?classId=&date=` | Admin, Teacher (assigned) | View class attendance for a date (`200`) |
| `GET` | `/api/attendance/student/:studentId` | Admin, Teacher (assigned), Parent (linked) | Student attendance history & summary (`200` / `403`) |

## Module 6: Activity Management
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/activities` | Authenticated | List classroom activity catalogue (`200`) |
| `POST` | `/api/activities` | Admin | Create activity mapped to developmental areas (`201`) |
| `PUT` | `/api/activities/:id` | Admin | Update activity (`200`) |
| `DELETE` | `/api/activities/:id` | Admin | Deactivate/delete activity (`200`) |
| `GET` | `/api/activity-sessions?classId=&date=` | Admin, Teacher (assigned) | List conducted classroom sessions (`200`) |
| `POST` | `/api/activity-sessions` | Teacher (assigned), Admin | Log a classroom activity session (`201`) |
| `GET` | `/api/activity-sessions/student/:studentId` | Admin, Teacher (assigned), Parent (linked) | Activities participated in by a student (`200`) |

## Module 7: Observation & Feedback
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/observations?studentId=&classId=&area=&from=&to=` | Admin, Teacher (assigned), Parent (linked) | List filtered observations (`200`) |
| `POST` | `/api/observations` | Teacher (assigned class), Admin | Record structured observation (1–4 ratings + feedback) (`201`) |
| `PUT` | `/api/observations/:id` | Teacher (author), Admin | Update observation (`200` / `403`) |
| `DELETE` | `/api/observations/:id` | Teacher (author), Admin | Delete observation (`200` / `403`) |

## Module 8 & 9: Child Development Analytics & Parent Summary
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/analytics/student/:studentId?from=&to=` | Admin, Teacher (assigned), Parent (linked) | 6-area averages (`null` if unobserved), observation counts, trends (`200`) |
| `GET` | `/api/analytics/class/:classId` | Admin, Teacher (assigned) | Class-level participation & observation summary (`200`) |
| `GET` | `/api/analytics/overview` | Admin | Preschool-wide counts, attendance rate, developmental overview (`200`) |

## Module 10: Announcements
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/announcements` | Authenticated | Announcements filtered by user role (`200`) |
| `POST` | `/api/announcements` | Admin | Publish new announcement (`201`) |
| `DELETE` | `/api/announcements/:id` | Admin | Remove announcement (`200`) |
