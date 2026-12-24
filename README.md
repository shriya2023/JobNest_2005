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
- Code0 VS Code Extension (limited assistance)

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

Create a `.env` file inside the backend folder with your MongoDB connection details and the environment variables required by the backend configuration.

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite.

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

Run backend tests:

```bash
npm test
```

Additional verification commands:

```bash
npm run build
npm run lint
```

**Verified results:**
- Backend tests: 5 passed, 0 failed.
- Frontend production build: successful.
- Frontend ESLint check: successful.
- Git diff check: successful.

## AI-Assisted Development Experience

Code0 VS Code Extension was used for limited development assistance during the project.

AI assistance was treated as a support tool. Generated suggestions were reviewed, and project changes were checked independently through code inspection and testing.

**Note:** Specific Code0 activities and their independently verified outcomes will be documented here after confirming the actual tasks performed with Code0.

## Screenshots

### CareerTrack Dashboard

![CareerTrack Dashboard](screenshots/dashboard.png)

### Add Application Form

![Add Application Form](screenshots/add-application.png)
## Future Improvements

- User authentication
- Resume upload
- Email notifications
- Application deadlines and reminders
- Advanced analytics

## Author

Sneha Shaw

B.Tech – Computer Science and Technology