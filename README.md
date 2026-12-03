# Marks Management System

A web-based application developed using Spring Boot and MySQL to record, manage and report student exam marks efficiently.

## Overview

The Marks Management System lets a teacher or administrator keep a digital register of student marks. Each record stores the student name, subject, marks and exam date in a MySQL database. The Spring Boot REST API validates and processes every request, and a responsive Bootstrap dashboard lets users add, edit, delete, filter and analyse marks without reloading the page.

## Features

- Add new student marks
- View all marks in a sortable, searchable, paginated table
- Update existing marks
- Delete marks with a confirmation prompt
- Search a record by ID
- Filter students scoring above a minimum mark (threshold report)
- Filter marks by subject (case-insensitive)
- Top N scorers report with ranking
- Overview dashboard: total records, average, highest and lowest mark, pass rate, and average mark per subject
- Export the filtered records to a CSV file
- Validate marks (0 to 100), subject (not blank) and student name (letters and spaces only) on both the client and the server
- Clear JSON error messages with proper HTTP status codes (200, 201, 204, 400, 404)
- Responsive user interface for desktop and mobile

## Technologies Used

| Area | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (fetch API), Bootstrap 5, Bootstrap Icons |
| Backend | Java 17, Spring Boot 3.2.5, Spring MVC (REST), Spring Data JPA, Hibernate, Bean Validation |
| Database | MySQL 8 |
| Build tool | Maven |
| Tools | Eclipse / IntelliJ IDEA, Git, GitHub, Postman |

## Project Architecture

```
Browser (HTML + Bootstrap + JavaScript)
        |  JSON over HTTP (fetch)
        v
MarkController      (REST endpoints, status codes)
        v
MarkServiceImpl     (validation rules, ranking, summary)
        v
MarkRepository      (Spring Data JPA)
        v
MySQL table: StudentMarks
```

## Database & Environment Setup

1. Install **MySQL 8** and make sure it runs on `localhost:3306`.
2. The database `student_marks_db` and the table `StudentMarks` are created automatically on first start (`spring.jpa.hibernate.ddl-auto=update`). Ten sample records are inserted when the table is empty.
3. Database credentials are read from environment variables, so no password is stored in the code:

| Variable | Default | Purpose |
|---|---|---|
| `DB_URL` | `jdbc:mysql://localhost:3306/student_marks_db?createDatabaseIfNotExist=true...` | JDBC connection URL |
| `DB_USER` | `root` | MySQL username |
| `DB_PASSWORD` | *(empty)* | MySQL password |

Windows (Command Prompt):
```
set DB_PASSWORD=your_password
```
Linux / macOS:
```
export DB_PASSWORD=your_password
```

**Table structure (`StudentMarks`)**

| Column | Type | Constraint |
|---|---|---|
| StudentID | INT | Primary key, auto increment |
| StudentName | VARCHAR(100) | NOT NULL |
| Subject | VARCHAR(50) | NOT NULL |
| Marks | INT | NOT NULL |
| ExamDate | DATE | NOT NULL |

## How to Run

1. Clone the repository:
   ```
   git clone https://github.com/YOUR-USERNAME/Marks-Management-System.git
   cd Marks-Management-System
   ```
2. Start MySQL and set `DB_PASSWORD` if your root user has a password.
3. Run the application:
   ```
   mvn spring-boot:run
   ```
   (or import the project into Eclipse / IntelliJ as a Maven project and run `StudentMarkApplication`).
4. Open **http://localhost:8080** in your browser.

Requirements: Java 17 or later, Maven 3.8+, MySQL 8.

## API Endpoints

Base URL: `/api/v1/marks`

| Operation | Method | Endpoint | Input | Success status |
|---|---|---|---|---|
| Add mark | POST | `/api/v1/marks` | JSON body | 201 Created |
| Display all | GET | `/api/v1/marks` | none | 200 OK |
| Get by ID | GET | `/api/v1/marks/{studentId}` | path id | 200 OK / 404 |
| Update mark | PUT | `/api/v1/marks/{studentId}` | path id + JSON body | 200 OK / 404 |
| Delete mark | DELETE | `/api/v1/marks/{studentId}` | path id | 204 No Content / 404 |
| Report: threshold | GET | `/api/v1/marks/reports/threshold?minMarks=75` | query | 200 OK |
| Report: subject | GET | `/api/v1/marks/reports/subject?subject=Physics` | query | 200 OK |
| Report: top scorers | GET | `/api/v1/marks/reports/top?limit=5` | query | 200 OK |
| Report: summary | GET | `/api/v1/marks/reports/summary` | none | 200 OK |

Sample request body:
```json
{
  "studentName": "Asha Rao",
  "subject": "Physics",
  "marks": 88,
  "examDate": "2026-09-14"
}
```

## Validation Rules

| Field | Rule |
|---|---|
| Student name | Required, letters and spaces only, maximum 100 characters |
| Subject | Required, not blank, maximum 50 characters |
| Marks | Required, whole number from 0 to 100 |
| Exam date | Required, format `yyyy-MM-dd` |
| `minMarks` | 0 to 100 |
| `limit` | 1 to 100 |

Invalid requests return `400 Bad Request` with a JSON message. Unknown IDs return `404 Not Found`.

## Live Demo Link

Not deployed. The application runs locally at http://localhost:8080

## Screenshots

### Overview Dashboard
#reports
<img width="1910" height="975" alt="photo (2)" src="https://github.com/user-attachments/assets/ec371e1e-80ca-44de-881e-26cb96155dad" />
#reports#overview
<img width="1910" height="961" alt="photo (3)" src="https://github.com/user-attachments/assets/6d1dcacb-595b-434f-8ad5-392365d0bced" />
#records
<img width="1905" height="948" alt="photo (1)" src="https://github.com/user-attachments/assets/621e1f35-ee52-4504-8e73-bab87daac082" />
#overview
<img width="1910" height="939" alt="photo (4)" src="https://github.com/user-attachments/assets/980f1dcb-d873-4a8d-abff-0238068fe929" />

## Author Details

- **Name:** Sahana bhat m
- **USN / Roll Number:** 4al25cs402
