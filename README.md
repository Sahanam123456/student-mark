# Student Mark Management System
# Student Mark Management System

## Screenshots
# Screenshots

![Image 1](images/photo%20(2).png)

![Image 2](images/photo%20(3).png)

![Image 3](images/photo%20(1).png)

![Image 4](images/photo%20(4).png)
Spring Boot 3 (Java 17) REST API + MySQL, with a Bootstrap 5 / Vanilla JS frontend served from `src/main/resources/static/`.

## Run
1. Start MySQL on `localhost:3306` (user `root`, empty password). The database `student_marks_db` and table `StudentMarks` are created automatically.
2. From this folder: `mvn spring-boot:run`  (or open in IntelliJ / Eclipse / STS and run `StudentMarkApplication`).
3. Open http://localhost:8080 . Ten demo rows are inserted on first start.

To use other credentials: set env vars `DB_URL`, `DB_USER`, `DB_PASSWORD` (or edit `application.properties`).

## Architecture
Controller (`MarkController`) -> Service (`MarkService` / `MarkServiceImpl`) -> Repository (`MarkRepository`, Spring Data JPA) -> MySQL table `StudentMarks`.

## REST API  (base: `/api/v1/marks`)
| Operation | Method & path | Input | Output | Status |
|---|---|---|---|---|
| MarkAdd | POST `/api/v1/marks` | JSON body | StudentMarkDTO | 201 |
| MarkDisplay | GET `/api/v1/marks` | - | List | 200 |
| MarkGetById | GET `/api/v1/marks/{studentId}` | path id | StudentMarkDTO | 200 / 404 |
| MarkUpdate | PUT `/api/v1/marks/{studentId}` | path id + body | StudentMarkDTO | 200 / 404 |
| MarkDelete | DELETE `/api/v1/marks/{studentId}` | path id | - | 204 / 404 |
| Rep: Threshold | GET `/api/v1/marks/reports/threshold?minMarks=75` | query | List | 200 |
| Rep: Subject | GET `/api/v1/marks/reports/subject?subject=Physics` | query | List | 200 |
| Rep: TopScorers | GET `/api/v1/marks/reports/top?limit=5` | query | List | 200 |
| Rep: Summary (extra) | GET `/api/v1/marks/reports/summary` | - | count, average, highest, lowest, pass %, per-subject averages (SQL aggregates) | 200 |

Sample body: `{"studentName":"Asha","subject":"Physics","marks":88,"examDate":"2026-09-14"}`

Validation: name and subject required, marks 0-100, exam date required. Failures return 400 with JSON `{status, error, message, errors[]}`; unknown ids return 404.
