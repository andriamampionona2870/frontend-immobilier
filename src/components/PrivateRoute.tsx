import React from "react";
import { Navigate, Outlet } from "react-router-dom";

interface PrivateRouteProps {
  allowedRoles?: string[];
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ allowedRoles }) => {
  const token = localStorage.getItem("authToken");
  const user = localStorage.getItem("user"); // stocké après login

  // Pas connecté
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // Vérifie le rôle
  if (allowedRoles && user) {
    const userData = JSON.parse(user);
    if (!allowedRoles.includes(userData.role)) {
      return <Navigate to="/" replace />;
    }
  }

  // ✅ C’est ça qui permet de rendre les enfants (AdminDashboard, TouristDashboard, etc.)
  return <Outlet />;
};

export default PrivateRoute;
