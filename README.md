# MERN Stack Task Manager

A MERN stack application for managing agents and distributing tasks via CSV/XLSX uploads.

## Features

- **Admin Login**: Secure authentication using JWT.
- **Agent Management**: Add and view agents (Name, Email, Mobile, Password).
- **Task Distribution**: Upload CSV/XLSX files containing task lists.
- **Auto-Distribution**: Tasks are distributed equally among agents.
- **Dashboard**: User-friendly interface built with React and TailwindCSS.

## Prerequisites

- Node.js installed
- MongoDB installed and running locally

## Setup Instructions

### 1. Clone/Download
Ensure you have the project files.

### 2. Backend Setup
 Navigate to the `server` directory:
 ```bash
 cd server
 npm install
 ```

 Create a `.env` file in `server/` (if not present) with:
 ```env
 PORT=5000
 MONGO_URI=mongodb://localhost:27017/mern-task-manager
 JWT_SECRET=your_jwt_secret_key_here
 ```

 Seed the database with an Admin user:
 ```bash
 node seed.js
 ```
 *Default Admin: `admin@example.com` / `admin123`*

 Start the server:
 ```bash
 npm run dev
 ```
 Server runs on `http://localhost:5000`.

### 3. Frontend Setup
 Open a new terminal and navigate to the `client` directory:
 ```bash
 cd client
 npm install
 ```

 Start the React app:
 ```bash
 npm run dev
 ```
 access the app at `http://localhost:5173`.

## Usage

1.  **Login**: Use `admin@example.com` / `admin123`.
2.  **Add Agents**: Go to "Manage Agents" and add at least 5 agents (as per requirement logic).
3.  **Upload List**:
    - Prepare a CSV/XLSX file with headers: `FirstName`, `Phone`, `Notes`.
    - Go to "Upload & Distribute".
    - Upload the file.
4.  **View Results**: The distributed lists will appear below the upload section.

## Technologies Used

- **MongoDB**: Database
- **Express.js**: Backend Framework
- **React.js**: Frontend Framework (Vite)
- **Node.js**: Runtime Environment
- **TailwindCSS**: Styling
