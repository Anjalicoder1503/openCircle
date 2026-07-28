import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "../layouts/mainLayout";
import GuestLayout from "../layouts/guestLayout";

import LandingPage from "../screen/LandingPage";
import Home from "../screen/Home";
import Login from "../screen/Login";
import Register from "../screen/Register";
import PostDetails from "../screen/PostDetails";
import SavedPosts from "../screen/SavedPosts";
import Profile from "../screen/Profile";
import Communities from "../screen/Communities";
import CommunityDetails from "../screen/CommunityDetails";
import { useAuth } from "../context/AuthContext";

export default function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
        <div className="spinner-border text-warning" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {!user ? (
        /* Guest Layout Routes */
        <Route path="/" element={<GuestLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      ) : (
        /* Authenticated Main Application Layout Routes */
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="post/:id" element={<PostDetails />} />
          <Route path="saved" element={<SavedPosts />} />
          <Route path="profile" element={<Profile />} />
          <Route path="communities" element={<Communities />} />
          <Route path="community/:name" element={<CommunityDetails />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      )}
    </Routes>
  );
}
