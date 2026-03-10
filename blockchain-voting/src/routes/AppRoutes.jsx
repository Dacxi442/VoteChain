// src/routes/AppRoutes.jsx
// eslint-disable-next-line no-unused-vars
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import SystemLayout from "../layout/SystemLayout";
import WebsiteLayout from "../layout/WebsiteLayout";

// Website Public Pages
import Home from "../pages/website/home/Home";
import About from "../pages/website/about/About";
import Solution from "../pages/website/solutions/Solution";

// Authentication Pages
import Sign_up from "../pages/votingSystem/sign up/Sign_up";
import Sign_in from "../pages/votingSystem/sign_in/Sign_in";

// System (Logged-in) Pages
import Dashboard from "../pages/votingSystem/dashboard/Dashboard";
import Voting from "../pages/votingSystem/vote/Voting";
import Results from "../pages/votingSystem/vote/results";
import Profile from "../pages/votingSystem/Profile/Profile";

// ProtectedRoute component
import ProtectedRoute from "../context/ProtectedRoute";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Website Pages */}
      <Route element={<WebsiteLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/About" element={<About />} />
        <Route path="/Solution" element={<Solution />} />
      </Route>

      {/* Authentication Pages */}
      <Route path="/Sign_up" element={<Sign_up />} />
      <Route path="/Sign_in" element={<Sign_in />} />

      {/* Protected System Pages */}
      <Route
        element={
          <ProtectedRoute>
            <SystemLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/Dashboard" element={<Dashboard />} />
        <Route path="/Voting" element={<Voting />} />
        <Route path="/results" element={<Results />} />
        <Route path="/Profile" element={<Profile />} />
      </Route>

      {/* Catch-all redirect (optional) */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
