
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ShelterDashboard from "./pages/ShelterDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Animals from "./pages/Animals";
import AddAnimal from "./pages/AddAnimal";
import Apply from "./pages/Apply";
import EditAnimal from "./pages/EditAnimal";
import Profile from "./pages/Profile";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        <Route path="/animals" element={<Animals />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/shelter-dashboard" element={<ShelterDashboard />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />

        <Route path="/add-animal" element={<AddAnimal />} />
        <Route path="/edit-animal/:id" element={<EditAnimal />} />
        <Route path="/apply/:id" element={<Apply />} />

        <Route path="/profile" element={<Profile />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
