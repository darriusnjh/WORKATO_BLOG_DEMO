# To-Do List App with User Authentication

A full-stack to-do list application with user authentication, built with Flask backend and React frontend.

## Features

- **User Authentication**
  - User registration
  - User login with JWT tokens
  - Secure password hashing
  - Session persistence
  
- **Task Management**
  - Create tasks
  - Edit tasks
  - Delete tasks
  - Persistent storage (JSON file)
  - User-specific tasks (each user sees only their own tasks)

- **User Profile**
  - View profile information
  - Add and edit personal description
  - See total task count
  - Navigate between tasks and profile views

## Setup

### Backend

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

2. Run the Flask server:
```bash
python app/main.py
```

The backend will run on `http://localhost:5000`

### Frontend

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the React app:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Usage

1. Start both the backend and frontend servers
2. Open `http://localhost:3000` in your browser
3. Register a new account or login with existing credentials
4. Use the navigation tabs to switch between "My Tasks" and "Profile"
5. In the Tasks view: Add, edit, or delete tasks as needed
6. In the Profile view: View your username, task count, and add/edit your personal description
7. All tasks and profile information are automatically saved and associated with your account
8. Logout to end your session

## API Endpoints

### Authentication
- `POST /api/register` - Register a new user
- `POST /api/login` - Login and receive JWT token

### Tasks (Protected - requires authentication)
- `GET /api/tasks` - Get all tasks for the authenticated user
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/<id>` - Update a task
- `DELETE /api/tasks/<id>` - Delete a task

### Profile (Protected - requires authentication)
- `GET /api/profile` - Get profile information (username, description, task count)
- `PUT /api/profile` - Update profile description

## Security Notes

**Important**: The `SECRET_KEY` in `app/main.py` should be changed to a secure random string in production environments.
