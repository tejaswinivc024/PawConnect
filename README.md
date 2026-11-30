# PawConnect – Pet Adoption and Foster Care Platform

PawConnect is a full-stack web application designed to connect animal shelters with people interested in adopting or fostering pets. It provides a centralized platform where shelters can list animals, applicants can explore available pets and submit applications, and administrators can manage platform activities.

## Problem Statement

Many animal shelters face difficulties reaching potential adopters and managing adoption and foster applications efficiently. PawConnect aims to simplify this process by providing a centralized digital platform that connects shelters, adopters and foster volunteers.

## Objectives

- Provide a platform for animal shelters to list pets available for adoption and foster care.
- Allow users to browse animals and submit adoption or foster applications.
- Enable shelters to manage animal listings and review applications.
- Provide administrators with tools to manage users, animals and applications.

## Key Features

### 1. User Authentication
- User registration and login.
- JWT-based authentication.
- Role-based access control.

### 2. Animal Listings
- Browse available animals with images and details.
- Search and filter animal listings.
- View animal information.
- Shelters can add, edit and delete their listings.

### 3. Adoption and Foster Applications
- Submit adoption or foster applications.
- Track application status.
- Shelters can approve or reject applications.
- Animal availability is updated based on application approval.

### 4. Applicant Dashboard
- View submitted applications.
- Track application statuses.
- Access and update profile information.

### 5. Shelter Dashboard
- Manage animal listings.
- View dashboard statistics.
- Review and manage adoption and foster applications.

### 6. Admin Dashboard
- View platform statistics.
- Manage registered users.
- Manage animal listings.
- View applications.

### 7. Profile Management
- View and update personal profile details.

## User Roles

| Role | Responsibilities |
|---|---|
| Applicant | Browse animals, submit applications and track their status. |
| Shelter | Manage animal listings and review applications. |
| Admin | Manage users, animals and applications across the platform. |

## Technology Stack

**Frontend**
- React.js
- Vite
- HTML5
- CSS3
- JavaScript
- React Router

**Backend**
- Node.js
- Express.js
- REST API

**Database**
- MongoDB

**Authentication and Other Tools**
- JSON Web Token (JWT)
- bcrypt.js
- Multer
- Fetch API
- Bruno (API testing)

## Project Structure

```text
PawConnect/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── pages/
│       ├── App.jsx
│       └── main.jsx
│
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── .env
│   └── server.js
│
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/tejaswinivc024/PawConnect.git
```

```bash
cd PawConnect
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/pawconnect
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Database

PawConnect uses MongoDB to store application data.

Main collections include:

- Users – Stores user accounts and role information.
- Animals – Stores animal details, images and availability.
- Applications – Stores adoption and foster application details and statuses.

## Application Workflow

1. Users register and log in.
2. Applicants browse available animals.
3. Applicants submit adoption or foster applications.
4. Shelters review submitted applications.
5. Shelters approve or reject applications.
6. Applicants track their application status.
7. Administrators manage platform activities.

## Future Enhancements

- Email notifications for application status updates.
- Advanced animal search and filtering.
- Improved reporting and analytics.
- Additional communication features between shelters and applicants.

## Conclusion

PawConnect provides a centralized and user-friendly platform for pet adoption and foster care management. By connecting animal shelters with potential adopters and foster volunteers, it aims to make the process of finding homes for animals more organized and accessible.
