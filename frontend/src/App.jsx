import { BrowserRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ShelterDashboard from "./pages/ShelterDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Animals from "./pages/Animals";
import AnimalDetails from "./pages/AnimalDetails";
import AddAnimal from "./pages/AddAnimal";
import Apply from "./pages/Apply";
import EditAnimal from "./pages/EditAnimal";
import Profile from "./pages/Profile";
import Wishlist from "./pages/Wishlist";
import LostAndFound from "./pages/LostAndFound";
import ShelterVisits from "./pages/ShelterVisits";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        <Route path="/animals" element={<Animals />} />
        <Route path="/animals/:id" element={<AnimalDetails />} />
        <Route path="/lost-and-found" element={<LostAndFound />} />
        <Route path="/visits" element={<ShelterVisits />} />

        <Route
          path="/wishlist"
          element={
            <ProtectedRoute>
              <Wishlist />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["applicant"]}>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/shelter-dashboard"
          element={
            <ProtectedRoute allowedRoles={["shelter"]}>
              <ShelterDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/add-animal"
          element={
            <ProtectedRoute allowedRoles={["shelter"]}>
              <AddAnimal />
            </ProtectedRoute>
          }
        />

        <Route
          path="/edit-animal/:id"
          element={
            <ProtectedRoute allowedRoles={["shelter"]}>
              <EditAnimal />
            </ProtectedRoute>
          }
        />

        <Route
          path="/apply/:id"
          element={
            <ProtectedRoute allowedRoles={["applicant"]}>
              <Apply />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
