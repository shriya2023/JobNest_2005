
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

## Tech Stack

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

## Project Structure

```text
CareerTrack/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   └── Application.js
│   ├── routes/
│   │   └── applicationRoutes.js
│   ├── server.js
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone Repository

```bash
git clone https://github.com/snehashaw0330-arch/CareerTrack.git
cd CareerTrack
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside backend:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start backend:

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

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/applications | Get all applications |
| POST | /api/applications | Add application |
| PUT | /api/applications/:id | Update application |
| DELETE | /api/applications/:id | Delete application |

## Testing

The following workflows were tested:

- Adding job applications
- Editing application details
- Deleting applications
- Searching by company name
- Filtering by application status
- Dashboard statistics
- MongoDB data persistence

## Future Improvements

- User authentication
- Resume upload
- Email notifications
- Application deadlines and reminders
- Advanced analytics

## Author

Sneha Shaw

B.Tech – Computer Science and Technology



## Screenshots

### CareerTrack Dashboard

![CareerTrack Dashboard](screenshots/dashboard.png)
