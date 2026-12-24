# CareerTrack – Job Application Tracker

CareerTrack is a MERN stack web application designed to help job seekers manage and track their job applications in one place. It provides a centralized dashboard to organize applications, monitor progress, and gain insights into job search activities.

## Features

- Add new job applications.
- Edit existing applications.
- Delete applications.
- Track application status:
  - Applied
  - Interview
  - Selected
  - Rejected
- Search applications by company or position.
- Filter applications by status.
- Dashboard with application statistics.
- Analytics and Company Insights.
- Settings and Help Desk.
- MongoDB database integration.
- Form validation and error handling.
- Loading and error states.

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

CareerTrack follows the MERN stack architecture:

1. React.js provides the frontend user interface.
2. Express.js handles HTTP requests and API routing.
3. Node.js runs the backend server.
4. Mongoose manages communication between the backend and MongoDB.
5. MongoDB stores job application records.

### Application Flow

React Frontend → Express.js API → Node.js Backend → Mongoose → MongoDB Atlas

## Project Structure

```text
CareerTrack/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── apiErrors.js
│   ├── models/
│   │   └── Application.js
│   ├── routes/
│   │   ├── ApplicationRoutes.js
│   │   └── ApplicationRoutes.test.js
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

Create a `.env` file inside the backend folder and configure the required MongoDB Atlas connection details and environment variables.

Start the backend server:

```bash
node server.js
```

The backend server will start on the configured port.

### 3. Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite in your browser.

**Note:** Keep both frontend and backend servers running while using the application.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/applications` | Get all applications |
| POST | `/api/applications` | Add a new application |
| PUT | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |

## Validation and Error Handling

The backend implements validation and consistent error handling:

- Validates required company and position fields.
- Checks application status values.
- Validates application IDs.
- Accepts only HTTP and HTTPS job links.
- Rejects unexpected request fields.
- Returns structured JSON error responses.
- Handles unexpected server and database errors without exposing internal database details.
- Handles loading, saving, and API error states in the frontend.

## Testing

Backend tests are implemented using the Node.js built-in Test Runner.

Run backend tests from the project root:

```bash
npm --prefix backend test
```

Run the frontend production build:

```bash
npm --prefix frontend run build
```

Run the frontend ESLint check:

```bash
npm --prefix frontend run lint
```

### Verified Results

- Backend tests: **13 passed, 0 failed.**
- Frontend production build: Successful.
- Frontend ESLint check: Successful.
- MongoDB Atlas connection: Successfully verified.
- GitHub repository: Latest changes pushed successfully.

## AI-Assisted Development Experience – Code0

The Code0 VS Code Extension was used during the development of CareerTrack to assist with understanding the project, improving backend implementation, validation, error handling, and testing.

The following development activities demonstrate how Code0 supported the development process:

### 1. Project Understanding and Development Planning

- **Code0 assistance:** Used as an AI development assistant to understand the project structure and identify areas requiring development and improvement.
- **Independent verification:** Reviewed the existing frontend, backend, API routes, and database-related code.
- **Outcome:** Gained a clearer understanding of the application architecture and development workflow.

### 2. Backend API Validation

- **Code0 assistance:** Used Code0 to plan and implement consistent validation for application creation and update operations.
- **Independent verification:** Tested required fields, application status values, job links, unexpected fields, and invalid application IDs.
- **Outcome:** Improved API input validation and consistency across backend routes.

### 3. Error Handling Improvements

- **Code0 assistance:** Used Code0 to improve API error handling and provide consistent JSON error responses.
- **Independent verification:** Checked malformed JSON, missing records, and simulated database failures through backend tests.
- **Outcome:** Improved error handling while preventing internal database details from being exposed in API responses.

### 4. Backend Testing and Debugging

- **Code0 assistance:** Used Code0 to assist with backend test implementation and validation of API behavior.
- **Independent verification:** Ran the backend test suite and checked the test results independently.
- **Outcome:** Successfully passed all 13 backend tests with zero failures.

### Independent Verification

AI-generated suggestions were reviewed and verified before being incorporated into the project. Backend tests, frontend build checks, lint checks, and database connectivity were independently tested to validate the final implementation.

Code0 was used as a development assistance tool, while the final implementation and verification were reviewed by the developer.

## Screenshots

### 1. Dashboard

![Dashboard](screenshots/Dashboard-image1.png.png)

### 2. Applications

![Applications](screenshots/Dashboard-image2.png.png)

### 3. Application Management

![Application Management](screenshots/Dashboard-image-application.png.png)

### 4. Analytics

![Analytics](screenshots/Dashboard-image-analytics.png.png)

### 5. Company Insights

![Company Insights](screenshots/Dashboard-image-company-insights.png.png)

## Future Improvements

- User authentication.
- Resume upload.
- Email notifications.
- Application deadlines and reminders.
- Advanced analytics.

## Known Limitations

- User authentication is not currently implemented.
- The application requires an active MongoDB Atlas connection.
- The application is currently configured for local development.
- Email notifications and resume uploads are not yet implemented.

## Author

**Sneha Shaw**

B.Tech – Computer Science and Technology

GitHub: https://github.com/snehashaw0330-arch

---

**Project:** CareerTrack – Job Application Tracker  
**Technology:** MERN Stack  
**AI Development Tool:** Code0 VS Code Extension