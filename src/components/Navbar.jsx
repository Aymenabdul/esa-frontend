import { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Box,
  Button,
  useMediaQuery,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { KeyboardArrowDown } from "@mui/icons-material";
import { useNavigate } from "react-router";
import GoogleTranslateWidget from "./GoogleTranslateWidget"; 

export default function Navbar({ currentUser, onLogout }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [navMenuAnchor, setNavMenuAnchor] = useState(null);
  const navigate = useNavigate();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const handleAvatarMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleNavMenuOpen = (event) => {
    setNavMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setNavMenuAnchor(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    onLogout();
    navigate("/");
  };

  const navLinks =
    currentUser === "admin"
      ? [
          { label: "Dashboard", path: "/admin/dashboard" },
          { label: "Statistics", path: "/admin/statistics" },
        ]
      : [
          { label: "Home", path: "/user/home" },
          { label: "Survey", path: "/user/survey" },
        ];

  return (
    <AppBar position="static" sx={{ bgcolor: "#36d399" }} elevation={0}>
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          ESA Portal
        </Typography>

        <Box sx={{ display: "flex", alignItems: "center", marginLeft: "auto" }}>
          <GoogleTranslateWidget />
        </Box>

        {isMobile ? (
          <>
            <IconButton onClick={handleNavMenuOpen} color="inherit">
              <KeyboardArrowDown />
            </IconButton>
            <Menu
              anchorEl={navMenuAnchor}
              open={Boolean(navMenuAnchor)}
              onClose={handleMenuClose}
            >
              {navLinks.map((link) => (
                <MenuItem
                  key={link.label}
                  onClick={() => {
                    navigate(link.path);
                    handleMenuClose();
                  }}
                >
                  {link.label}
                </MenuItem>
              ))}
            </Menu>
          </>
        ) : (
          <Box sx={{ display: "flex", gap: 2 }}>
            {navLinks.map((link) => (
              <Button
                key={link.label}
                sx={{ color: "white" }}
                onClick={() => navigate(link.path)}
              >
                {link.label}
              </Button>
            ))}
          </Box>
        )}

        <Box>
          <IconButton onClick={handleAvatarMenuOpen} color="inherit">
            <Avatar sx={{ bgcolor: "#1b5e20" }}>
              {currentUser?.[0]?.toUpperCase() || "U"}
            </Avatar>
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
          >
            <MenuItem disabled>{currentUser}</MenuItem>
            <MenuItem onClick={handleLogout}>Logout</MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
