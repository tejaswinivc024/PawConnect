# PawConnect – Pet Adoption and Foster Care Platform

PawConnect is a full-stack web application designed to connect animal shelters with people interested in adopting or fostering pets. It provides a platform where visitors can explore available animals, applicants can submit adoption and foster applications, and shelters can manage pet listings and applications.

The platform also includes Wishlist, Lost & Found Pets, and Shelter Visit Booking features to make the adoption process more convenient and organized.

## Problem Statement

Animal shelters often face difficulties connecting animals with potential adopters and managing adoption-related activities. PawConnect aims to simplify this process by providing a centralized platform where users can discover pets, apply for adoption or foster care, and interact with shelters.

## Objectives

- Develop a platform connecting animal shelters and potential adopters.
- Allow users to browse available pets and view their details.
- Enable users to submit adoption and foster applications.
- Provide a Wishlist to save favourite pets.
- Support Lost & Found pet reporting.
- Allow users to request visits to animal shelters.
- Provide separate dashboards for Applicants, Shelters, and Administrators.

## Key Features

### 1. User Authentication and Role Management
- User registration and login.
- JWT-based authentication.
- Password hashing using bcryptjs.
- Role-based access for Applicants, Shelters, and Admins.
- Protected pages and account functionality.

### 2. Explore Pets
- Browse available animals.
- View detailed pet information.
- Search and filter pet listings.
- View pet photographs, breed, age, gender, and other details.
- Shelters can add, edit, and manage their pet listings.

### 3. Adoption and Foster Applications
- Submit adoption or foster applications.
- Provide personal information and contact details.
- Select a reason for adoption.
- Track application status.
- Shelters can review applications and approve or reject requests.

### 4. Wishlist
- Save favourite pets for later.
- View saved pets on a dedicated Wishlist page.
- Remove pets from the Wishlist.
- Store Wishlist information in MongoDB.
- Prevent duplicate Wishlist entries for the same user and pet.

### 5. Lost & Found Pets
- Report lost and found animals.
- Upload photographs of reported pets.
- Provide pet details such as name, breed, colour, location, and description.
- Browse lost and found reports.
- Search and filter reports.
- View report details and communicate through report messages.
- Update report status when a pet is reunited or a report is closed.

### 6. Shelter Visit Booking
- Browse shelters.
- Request a visit to a shelter.
- Select a pet to meet, where applicable.
- Choose a preferred date and time slot.
- Provide visitor details and additional notes.
- View booking history and status.
- Shelters can manage incoming visit requests.

Booking statuses include:
- Pending
- Approved
- Rejected
- Completed
- Cancelled

### 7. Applicant Dashboard
- View submitted adoption and foster applications.
- Track application progress.
- Access personal profile information.
- View saved pets.
- View shelter visit requests.

### 8. Shelter Dashboard
- Manage animal listings.
- Add and update pet information.
- Review adoption and foster applications.
- Approve or reject applications.
- Manage shelter visit requests.
- View shelter information.

### 9. Admin Dashboard
- View platform overview.
- Manage users.
- Manage animal listings.
- View adoption applications.
- Manage Lost & Found reports.
- Manage shelter visit information.

### 10. Profile Management
- View user profile details.
- Update personal information.
- Manage account information.

## User Roles

| Role | Responsibilities |
|---|---|
| Applicant (Adopter) | Browse pets, save favourite pets, apply for adoption or foster care, report lost/found pets, and request shelter visits. |
| Shelter | Manage pets, review applications, and manage shelter visit requests. |
| Admin | Manage users, animals, applications, and platform activities. |
| Public Visitor | Browse available pets and public Lost & Found reports. |

**Note:** The backend uses `applicant` as the role name for adopters.

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- React Router
- Axios

### Backend
- Node.js
- Express.js
- REST API
- Mongoose

### Database
- MongoDB

### Other Technologies
- JSON Web Token (JWT)
- bcryptjs
- Multer
- dotenv
- CORS

## Project Structure

```text
PawConnect/
│
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   │   ├── Animal.js
│   │   ├── Application.js
│   │   ├── LostFoundReport.js
│   │   ├── User.js
│   │   ├── VisitBooking.js
│   │   └── Wishlist.js
│   │
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── animalRoutes.js
│   │   ├── applicationRoutes.js
│   │   ├── authRoutes.js
│   │   ├── lostFoundRoutes.js
│   │   ├── profileRoutes.js
│   │   ├── visitRoutes.js
│   │   └── wishlistRoutes.js
│   │
│   ├── seed/
│   ├── uploads/
│   ├── .env.example
│   └── server.js
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── pages/
│       ├── App.jsx
│       ├── App.css
│       └── index.css
│
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js
- npm
- MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/tejaswinivc024/PawConnect.git
cd PawConnect
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/pawconnect
JWT_SECRET=your_secret_key
```

Replace the values with your own configuration.

Start the backend:

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

To insert sample pet records, use the seed command if configured:

```bash
npm run seed:pets
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Route Groups

| API Route | Description |
|---|---|
| `/api/auth` | User registration and login |
| `/api/animals` | Pet listings and management |
| `/api/applications` | Adoption and foster applications |
| `/api/profile` | User profile management |
| `/api/admin` | Administrative operations |
| `/api/wishlist` | Wishlist management |
| `/api/lost-found` | Lost and Found pet reports |
| `/api/visits` | Shelter visit booking |

## MongoDB Models

The application uses the following main Mongoose models:

- **User:** Stores user account and role information.
- **Animal:** Stores pet details and shelter information.
- **Application:** Stores adoption and foster application details.
- **Wishlist:** Stores pets saved by users.
- **LostFoundReport:** Stores lost and found pet reports.
- **VisitBooking:** Stores shelter visit booking information.

## Application Workflow

1. Visitors access PawConnect and explore available pets.
2. Users register and log in to access account-based features.
3. Applicants browse pets and save favourites to their Wishlist.
4. Applicants submit adoption or foster applications.
5. Users can create Lost & Found pet reports.
6. Users can request appointments to visit shelters.
7. Shelters manage pet listings and review applications.
8. Shelters manage incoming visit requests.
9. Administrators oversee users, pets, applications, and platform activities.

## Future Enhancements

- Email notifications for adoption application updates.
- Notifications for shelter visit confirmations.
- Improved pet search and filtering.
- Shelter verification and approval.
- Advanced administrative reports.
- Improved communication between shelters and applicants.

## Conclusion

PawConnect provides a centralized platform for pet adoption and foster care. By combining pet discovery, adoption applications, Wishlist, Lost & Found reporting, and shelter visit booking, the platform aims to make it easier for animals to find loving homes while helping shelters manage their activities efficiently.