import React from "react";
import { Link } from "react-router-dom";

export default function AdminDashboard(){
  return (
    <div className="container">
      <h2 className="h2">Admin Dashboard</h2>
      <div className="row">
        <Link className="btn" to="/admin/users">Users</Link>
        <Link className="btn" to="/admin/vendor-requests">Vendor Requests</Link>
        <Link className="btn" to="/admin/events">All Events</Link>
        <Link className="btn" to="/admin/registrations">Registrations</Link>
        <Link className="btn" to="/admin/create-operator">Create Operator</Link>
      </div>
    </div>
  );
}
