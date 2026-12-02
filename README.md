# Tech Job Board & Candidate Portal

A full-stack MERN application that allows employers to post and manage job opportunities while candidates can explore jobs and submit applications.

## Features

### Job Management
- Post new job opportunities
- View all available jobs
- Edit and delete jobs
- View complete job details
- Salary range management

### Job Search & Filters
- Search jobs by title, company and tech stack
- Filter jobs by Remote, Hybrid and Onsite
- Sort jobs by newest
- Sort salary from low to high
- Sort salary from high to low
- Pagination for job listings

### Candidate Applications
- Apply for available jobs
- Submit candidate details
- Prevent duplicate applications for the same job and email
- View submitted applications
- Manage application status:
  - Pending
  - Reviewed
  - Shortlisted
  - Rejected

### Technical Features
- MongoDB database integration
- REST API using Express.js
- React frontend
- Server-side validation
- Responsive user interface

## Tech Stack

**Frontend**
- React.js
- Vite
- Tailwind CSS
- Axios
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose

## Project Structure

```text
tech-job-board/
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── Applications.jsx
│   ├── .env
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation & Setup

### 1. Clone Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd tech-job-board
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000
```

Start frontend:

```bash
npm run dev
```

Open the local URL shown by Vite in your browser.

## API Endpoints

### Jobs API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/jobs` | Get all jobs |
| POST | `/api/jobs` | Create a job |
| PUT | `/api/jobs/:id` | Update a job |
| DELETE | `/api/jobs/:id` | Delete a job |

### Applications API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/applications` | Get all applications |
| POST | `/api/applications` | Submit an application |
| PUT | `/api/applications/:id/status` | Update application status |

## Database Models

### Job Model

- title
- company
- location
- locationType
- salaryMin
- salaryMax
- tags
- description
- createdAt
- updatedAt

### Application Model

- job – Reference to Job document
- candidateName
- email
- portfolio
- resume
- coverLetter
- status
- createdAt
- updatedAt

**Database Relationship:** Each application references a Job document through its MongoDB ObjectId. Multiple applications can belong to one job.

## Environment Variables

Never upload actual `.env` files or database credentials to GitHub.

## Future Improvements

- User authentication
- Employer and candidate dashboards
- Resume upload functionality
- Email notifications
- Advanced job recommendations

## Author

**Vanshika Khandelwal**

GitHub: [vanshika2723](https://github.com/vanshika2723)

---

*Built as a Full Stack Development Project using the MERN Stack.*
