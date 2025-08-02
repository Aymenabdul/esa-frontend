import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router";
import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Statistics from "./pages/Statistics";
import Home from "./pages/Home";
import Survey from "./pages/Survey";

const ProtectedRoute = ({ children, role, currentUser }) => {
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role === "admin" && currentUser !== "admin") {
    return <Navigate to="/login" replace />;
  }

  if (role === "surveyor" && currentUser !== "surveyor") {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default function App() {
  const [loggedInUser, setLoggedInUser] = useState(null);

  useEffect(() => {
    const user = localStorage.getItem("loggedInUser");
    if (user) {
      setLoggedInUser(user);
    }
  }, []);

  const handleLogin = (username) => {
    localStorage.setItem("loggedInUser", username);
    setLoggedInUser(username);
  };

  const handleLogout = () => {
    localStorage.removeItem("loggedInUser");
    setLoggedInUser(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <Login onLogin={handleLogin} currentUser={loggedInUser} />
          }
        />

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute role="admin" currentUser={loggedInUser}>
              <Dashboard currentUser={loggedInUser} onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/statistics"
          element={
            <ProtectedRoute role="admin" currentUser={loggedInUser}>
              <Statistics currentUser={loggedInUser} onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/user/home"
          element={
            <ProtectedRoute role="surveyor" currentUser={loggedInUser}>
              <Home currentUser={loggedInUser} onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/user/survey/:id?"
          element={
            <ProtectedRoute role="surveyor" currentUser={loggedInUser}>
              <Survey currentUser={loggedInUser} onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
};