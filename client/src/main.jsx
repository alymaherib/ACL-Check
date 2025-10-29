import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./styles.css";

import { AuthProvider } from "./context/AuthContext.jsx";
import Navbar from "./components/Navbar.jsx";
import Protected from "./components/Protected.jsx";

import Home from "./pages/Home.jsx";
import Login from "./pages/Auth/Login.jsx";
import Signup from "./pages/Auth/Signup.jsx";
import VerifyGate from "./pages/VerifyGate.jsx";

/** Academic */
import AcademicDashboard from "./pages/Academic/Dashboard.jsx";
import AllEventsAcademic from "./pages/Academic/AllEvents.jsx";
import Gym from "./pages/Academic/Gym.jsx";
import MyRegistrations from "./pages/Academic/MyRegistrations.jsx";
import StudentCourts from "./pages/Student/Courts.jsx";

/** Admin */
import AdminDashboard from "./pages/Admin/Dashboard.jsx";
import AdminUsers from "./pages/Admin/Users.jsx";
import AdminVendorRequests from "./pages/Admin/VendorRequests.jsx";
import AdminAllEvents from "./pages/Admin/AllEvents.jsx";
import CreatePrivilege from "./pages/Admin/CreatePrivilege.jsx";

/** Event Office */
import EODashboard from "./pages/EventOffice/Dashboard.jsx";
import EOAllEvents from "./pages/EventOffice/AllEvents.jsx";
import CreateEvents from "./pages/EventOffice/CreateEvents.jsx";
import GymManager from "./pages/EventOffice/GymManager.jsx";
import WorkshopApprovals from "./pages/EventOffice/WorkshopApprovals.jsx";

/** Vendor */
import VendorDashboard from "./pages/Vendor/Dashboard.jsx";
import MyVendorRequests from "./pages/Vendor/MyRequests.jsx";
import PlatformRequest from "./pages/Vendor/PlatformRequest.jsx";

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/verify-gate" element={<VerifyGate />} />

        {/* Academic (courts only for students) */}
        <Route
          path="/academic"
          element={
            <Protected allow={["student", "staff", "ta", "professor"]}>
              <AcademicDashboard />
            </Protected>
          }
        />
        <Route
          path="/academic/events"
          element={
            <Protected allow={["student", "staff", "ta", "professor"]}>
              <AllEventsAcademic />
            </Protected>
          }
        />
        <Route
          path="/academic/gym"
          element={
            <Protected allow={["student", "staff", "ta", "professor"]}>
              <Gym />
            </Protected>
          }
        />
        <Route
          path="/academic/my-registrations"
          element={
            <Protected allow={["student", "staff", "ta", "professor"]}>
              <MyRegistrations />
            </Protected>
          }
        />
        <Route
          path="/academic/courts"
          element={
            <Protected allow={["student"]}>
              <StudentCourts />
            </Protected>
          }
        />

        {/* Admin */}
        <Route
          path="/admin"
          element={
            <Protected allow={["admin"]}>
              <AdminDashboard />
            </Protected>
          }
        />
        <Route
          path="/admin/users"
          element={
            <Protected allow={["admin"]}>
              <AdminUsers />
            </Protected>
          }
        />
        <Route
          path="/admin/vendor-requests"
          element={
            <Protected allow={["admin"]}>
              <AdminVendorRequests />
            </Protected>
          }
        />
        <Route
          path="/admin/events"
          element={
            <Protected allow={["admin"]}>
              <AdminAllEvents />
            </Protected>
          }
        />
        <Route
          path="/admin/create-operator"
          element={
            <Protected allow={["admin"]}>
              <CreatePrivilege />
            </Protected>
          }
        />

        {/* Event Office */}
        <Route
          path="/event-office"
          element={
            <Protected allow={["event_office"]}>
              <EODashboard />
            </Protected>
          }
        />
        <Route
          path="/event-office/events"
          element={
            <Protected allow={["event_office"]}>
              <EOAllEvents />
            </Protected>
          }
        />
        <Route
          path="/event-office/create"
          element={
            <Protected allow={["event_office"]}>
              <CreateEvents />
            </Protected>
          }
        />
        <Route
          path="/event-office/gym"
          element={
            <Protected allow={["event_office"]}>
              <GymManager />
            </Protected>
          }
        />
        <Route
          path="/event-office/workshops"
          element={
            <Protected allow={["event_office"]}>
              <WorkshopApprovals />
            </Protected>
          }
        />

        {/* Vendor */}
        <Route
          path="/vendor"
          element={
            <Protected allow={["vendor"]}>
              <VendorDashboard />
            </Protected>
          }
        />
        <Route
          path="/vendor/my-requests"
          element={
            <Protected allow={["vendor"]}>
              <MyVendorRequests />
            </Protected>
          }
        />
        <Route
          path="/vendor/request"
          element={
            <Protected allow={["vendor"]}>
              <PlatformRequest />
            </Protected>
          }
        />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <App />
  </AuthProvider>
);
