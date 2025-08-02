import { useState, useEffect } from "react";
import { Navigate } from "react-router";
import {
  Tabs,
  Tab,
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Snackbar,
  Alert
} from "@mui/material";

const initialUsers = {
  admin: "password",
  surveyor: "password",
};

export default function Login({ onLogin, currentUser }) {
  const [tab, setTab] = useState("surveyor");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [resetMode, setResetMode] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [users, setUsers] = useState(() => {
    const stored = localStorage.getItem("users");
    return stored ? JSON.parse(stored) : initialUsers;
  });

  useEffect(() => {
    localStorage.setItem("users", JSON.stringify(users));
  }, [users]);

  if (currentUser === "admin") return <Navigate to="/admin/dashboard" />;
  if (currentUser === "surveyor") return <Navigate to="/user/home" />;

  const handleSubmit = () => {
    if (resetMode) {
      if (!newPassword.trim()) {
        setError("New password cannot be empty");
        return;
      }
      setUsers((prev) => {
        const updated = { ...prev, [tab]: newPassword };
        localStorage.setItem("users", JSON.stringify(updated));
        return updated;
      });
      setNewPassword("");
      setResetMode(false);
      setError("");
      setSnackbarOpen(true);
    } else {
      if (users[tab] && password === users[tab]) {
        onLogin(tab);
      } else {
        setError("Invalid credentials");
      }
    }
  };

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
      px={2}
      sx={{ background: "linear-gradient(135deg, #a8edea, #fed6e3)" }}
    >
      <Paper
        elevation={3}
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          width: { xs: '100%', sm: '90%', md: '800px' },
          maxWidth: '900px',
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            flex: 1,
            order: { xs: 2, md: 1 },
            bgcolor: 'white',
            px: 4,
            py: 5,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <Typography variant="h4" align="center" fontWeight="bold" mb={3}>
            {resetMode ? "Reset Password" : "Login"}
          </Typography>

          <Tabs
            value={tab}
            onChange={(e, val) => {
              setTab(val);
              setError('');
              setPassword('');
              setNewPassword('');
              setResetMode(false);
            }}
            centered
            sx={{ mb: 3 }}
          >
            <Tab label="Surveyor" value="surveyor" />
            <Tab label="Admin" value="admin" />
          </Tabs>

          <TextField
            fullWidth
            label="Username"
            value={tab}
            disabled
            sx={{ mb: 2 }}
          />

          {resetMode ? (
            <TextField
              fullWidth
              type="password"
              label="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              sx={{ mb: 2 }}
            />
          ) : (
            <TextField
              fullWidth
              type="password"
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              sx={{ mb: 2 }}
            />
          )}

          {error && (
            <Typography color="error" variant="body2" sx={{ mb: 1 }}>
              {error}
            </Typography>
          )}

          <Button
            fullWidth
            variant="contained"
            color={resetMode ? "info" : "success"}
            onClick={handleSubmit}
            sx={{ mt: 1 }}
          >
            {resetMode ? "Update Password" : "Login"}
          </Button>

          <Button
            fullWidth
            variant="outlined"
            color="secondary"
            onClick={() => {
              setResetMode((prev) => !prev);
              setError("");
              setPassword("");
              setNewPassword("");
            }}
            sx={{ mt: 2 }}
          >
            {resetMode ? "Back to Login" : "Reset Password"}
          </Button>
        </Box>

        <Box
          sx={{
            flex: 1,
            order: { xs: 1, md: 2 },
            bgcolor: 'linear-gradient(to right, #00c853, #00bfa5)',
            background: 'linear-gradient(to right, #00c853, #00bfa5)',
            color: 'white',
            px: 4,
            py: 5,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Welcome back!
          </Typography>
          <Typography variant="body1">
            Welcome back! We are so happy to have you here.
            It's great to see you again. We hope you had a safe and enjoyable time away.
          </Typography>
        </Box>
      </Paper>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={() => setSnackbarOpen(false)} severity="success" sx={{ width: '100%' }}>
          Password updated successfully!
        </Alert>
      </Snackbar>
    </Box>
  );
}
