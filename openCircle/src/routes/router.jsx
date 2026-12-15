import { Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "../layouts/mainLayout";
import GuestLayout from "../layouts/guestLayout";
import AdminLayout from "../layouts/adminLayout";

import LandingPage from "../screen/LandingPage";
import Home from "../screen/Home";
import Login from "../screen/Login";
import Register from "../screen/Register";
import ForgotPassword from "../screen/ForgotPassword";

import Communities from "../screen/Communities";
import CommunityDetails from "../screen/CommunityDetails";

import PostDetails from "../screen/PostDetails";
import SavedPosts from "../screen/SavedPosts";
import Profile from "../screen/Profile";
import Chat from "../screen/Chat";
import Admin from "../screen/Admin";

import { useAuth } from "../context/AuthContext";

export default function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-warning"></div>
      </div>
    );
  }

  return (
    <Routes>
      {/* SEPARATE ADMIN DASHBOARD */}
      {user?.role === "admin" && (
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Admin />} />
        </Route>
      )}

      {!user ? (
        /* GUEST ROUTES */
        <Route path="/" element={<GuestLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />

          {/* PUBLIC COMMUNITIES & POSTS */}
          <Route path="communities" element={<Communities />} />
          <Route path="community/:name" element={<CommunityDetails />} />
          <Route path="post/:id" element={<PostDetails />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      ) : (
        /* AUTH ROUTES */
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="post/:id" element={<PostDetails />} />
          <Route path="saved" element={<SavedPosts />} />
          <Route path="profile" element={<Profile />} />
          <Route path="communities" element={<Communities />} />
          <Route path="community/:name" element={<CommunityDetails />} />
          <Route path="chat" element={<Chat />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      )}
    </Routes>
  );
}
