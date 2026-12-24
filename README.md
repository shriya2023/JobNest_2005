# CareerTrack – Job Application Tracker

CareerTrack is a MERN stack web application designed to help job seekers manage and track their job applications in one place.

## Features

- Add new job applications
- Edit existing applications
- Delete applications
- Track application status:
  - Applied
  - Interview
  - Selected
  - Rejected
- Search applications by company or position
- Filter applications by status
- Dashboard with application statistics
- Analytics and Company Insights
- Settings and Help Desk
- MongoDB database integration
- Form validation and error handling
- Loading and error states

## Technologies Used

**Frontend**
- React.js
- Vite
- CSS

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB Atlas
- Mongoose

**Testing and Development**
- Node.js Test Runner
- ESLint
- Git and GitHub
- Code0 VS Code Extension

## Project Architecture

CareerTrack follows a MERN stack architecture:

1. React frontend provides the user interface.
2. Express.js handles API requests.
3. Node.js runs the backend server.
4. Mongoose manages communication with MongoDB.
5. MongoDB stores job application records.

## Project Structure

```text
CareerTrack/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   └── Application.js
│   ├── routes/
│   │   └── ApplicationRoutes.js
│   ├── test/
│   │   └── applicationRoutes.test.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
├── screenshots/
│   ├── dashboard.png
│   ├── add-application.png
│   ├── applications-list.png
│   ├── edit-application.png
│   └── delete-application.png
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/snehashaw0330-arch/CareerTrack.git
cd CareerTrack
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder with the required MongoDB connection details and environment variables.

Start the backend:

```bash
npx nodemon server.js
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite.

**Note:** Keep both backend and frontend terminals running.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/applications` | Get all applications |
| POST | `/api/applications` | Add an application |
| PUT | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |

## Validation and Error Handling

- Validates required company and position fields.
- Checks application status values.
- Validates application IDs.
- Accepts only HTTP/HTTPS job links.
- Rejects unexpected request fields.
- Returns structured API error responses.
- Handles loading, saving and API error states in the frontend.

## Testing

Backend tests are implemented using Node.js Test Runner.

Run backend tests from the project root:

```bash
npm --prefix backend test
```

Run frontend production build:

```bash
npm --prefix frontend run build
```

Run frontend ESLint check:

```bash
npm --prefix frontend run lint
```

**Verified results:**
- Backend tests: 5 passed, 0 failed.
- Frontend production build: successful.
- Frontend ESLint check: successful.
- Git diff check: successful.

## AI-Assisted Development Experience

Code0 VS Code Extension was used as a development assistance tool during the project.

Tasks performed with Code0:

1. Understanding the project structure and code.
2. Getting assistance with code refactoring.
3. Getting assistance with backend API development.
4. Understanding MongoDB integration.
5. Getting assistance with testing and debugging.

AI-generated suggestions were reviewed and tested before incorporating changes into the project.

## Screenshots

### Dashboard
![Dashboard](screenshots/Dashboard-image1.png.png)

### Applications
![Applications](screenshots/Dashboard-image2.png.pn)

### Application Page
![Application](screenshots/Dashboard-image-application.png.png)

### Analytics
![Analytics](screenshots/Dashboard-image-analytics.png.png)

### Company Insights
![Company Insights](screenshots/Dashboard-image-company-insights.png.png)

### 1. CareerTrack Dashboard

![CareerTrack Dashboard](screenshots/dashboard.png)

### 2. Add Application (Create)

![Add Application](screenshots/add-application.png)

### 3. Applications List (Read)

![Applications List](screenshots/applications-list.png)

### 4. Edit Application (Update)

![Edit Application](screenshots/edit-application.png)

### 5. Delete Application (Delete)

![Delete Application](screenshots/delete-application.png)

## Future Improvements

- User authentication
- Resume upload
- Email notifications
- Application deadlines and reminders
- Advanced analytics

## Author

Sneha Shaw

B.Tech – Computer Science and Technology

## Known Limitations

- User authentication is not currently implemented.
- The application requires an active MongoDB Atlas connection.
- The application is currently designed for local development.
- Email notifications and resume uploads are not yet implemented.