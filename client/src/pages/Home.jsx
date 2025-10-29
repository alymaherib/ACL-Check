import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  return (
    <div className="container">
      <h1 className="h1">CampusConnect3</h1>
      <p className="p-muted">“One smart grid for events, courts, gyms, and vendors.”</p>
      {!user ? (
        <div className="row">
          <Link to="/login" className="btn">Log in</Link>
          <Link to="/signup" className="btn">Sign up</Link>
        </div>
      ) : (
        <div className="card">Welcome back! Use the navbar to access your dashboard.</div>
      )}
    </div>
  );
}
