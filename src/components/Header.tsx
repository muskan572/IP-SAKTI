import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  getUser,
  clearSession,
  type SessionUser,
} from "../lib/auth";import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Container,
  Divider,
} from "@mui/material";

import {
  MenuRounded,
  CloseRounded,
  Public,
  ShieldRounded,
} from "@mui/icons-material";
import type { Language } from "../lib/i18n";
interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

const languageNames: Record<Language, string> = {
  en: "English",
  hi: "हिन्दी",
  ta: "தமிழ்",
  te: "తెలుగు",
  bn: "বাংলা",
  mr: "मराठी",
};

export default function Header({ language, onLanguageChange }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(getUser);

const location = useLocation();
const navigate = useNavigate();

// Update user whenever the route changes
useEffect(() => {
  setUser(getUser());
}, [location.pathname]);

// Logout function
const handleLogout = () => {
  clearSession();
  setUser(null);
  setMobileOpen(false);
  navigate("/");
};
  const [languageAnchor, setLanguageAnchor] = useState<null | HTMLElement>(
    null,
  );

  const isHi = language === "hi";

const navItems = [
  { href: "/", label: isHi ? "होम" : "Home" },
  { href: "/workspace", label: isHi ? "वर्कस्पेस" : "Workspace" },
  { href: "/chat", label: isHi ? "IP सहायक" : "IP Assistant" },
  { href: "/classify", label: isHi ? "वर्गीकरण" : "Classify" },
  { href: "/tkdl", label: "TKDL" },
  { href: "/export", label: isHi ? "निर्यात" : "Export" },
  { href: "/knowledge", label: isHi ? "ज्ञान" : "Knowledge" },
  { href: "/abs", label: "ABS" },

  ...(user
    ? [
        {
          href: user.role === "admin" ? "/admin" : "/dashboard",
          label: isHi ? "डैशबोर्ड" : "Dashboard",
        },
      ]
    : [
        { href: "/login", label: isHi ? "लॉगिन" : "Login" },
        { href: "/signup", label: isHi ? "साइन अप" : "Sign Up" },
      ]),
];

  const handleLanguageClick = (event: React.MouseEvent<HTMLElement>) => {
    setLanguageAnchor(event.currentTarget);
  };

  const handleLanguageClose = () => {
    setLanguageAnchor(null);
  };

  const handleLanguageChange = (lang: Language) => {
    onLanguageChange(lang);
    handleLanguageClose();
  };

  const handleMobileClose = () => {
    setMobileOpen(false);
  };

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: "rgba(255,255,255,0.94)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid #e6e8df",
          color: "#354b40",
          zIndex: 1100,
        }}
      >
        <Container maxWidth="xl">
          <Toolbar
            disableGutters
            sx={{
              minHeight: "72px",
              display: "flex",
              justifyContent: "space-between",
             gap: 1,
             width: "100%",
            }}
          >
            {/* Logo */}
            <Box
              component="a"
              href="/"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.3,
                textDecoration: "none",
                color: "inherit",
                flexShrink: 0,
              }}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: 2.5,
                  background: "linear-gradient(135deg, #d88921, #354b40)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 12px rgba(53,75,64,0.2)",
                }}
              >
                <ShieldRounded sx={{ color: "white", fontSize: 27 }} />
              </Box>

              <Box sx={{ display: { xs: "none", sm: "block" } }}>
                <Typography
                  sx={{
                    fontSize: "1.15rem",
                    fontWeight: 800,
                    lineHeight: 1.2,
                    color: "#263b32",
                  }}
                >
                  IP-SAKTI{" "}
                  <Box component="span" sx={{ color: "#d88921" }}>
                    Sahayak
                  </Box>
                </Typography>

                <Typography
                  sx={{
                    fontSize: "0.72rem",
                    color: "#78847c",
                    letterSpacing: 0.3,
                  }}
                >
                  Ayurveda IP Guide
                </Typography>
              </Box>
            </Box>

            {/* Desktop Navigation */}
           <Box
              component="nav"
              sx={{
                display: { xs: "none", lg: "flex" },
                alignItems: "center",
                justifyContent: "center",
                flex: 1,
                minWidth: 0,
                gap: 0,
                overflow: "hidden",
              }}
            >
              {navItems.map((item) => (
                <Button
                  key={item.href}
                  component="a"
                  href={item.href}
                 sx={{
                      px: 0.85,
                      py: 1,
                      minWidth: "auto",
                      color: "#59685f",
                      fontSize: "0.78rem",
                      fontWeight: 600,
                      textTransform: "none",
                      borderRadius: 2,
                      whiteSpace: "nowrap",
                      "&:hover": {
                        color: "#bd7418",
                        bgcolor: "#fff4e5",
                      },
                    }}
                >
                  {item.label}
                </Button>
              ))}
              {user && (
  <Button
    onClick={handleLogout}
    sx={{
      px: 0.85,
      color: "#bd7418",
      fontSize: "0.78rem",
      fontWeight: 700,
      textTransform: "none",
      whiteSpace: "nowrap",
    }}
  >
    Logout
  </Button>
)}
            </Box>

            {/* Language Selector and Mobile Menu */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <Button
                onClick={handleLanguageClick}
                startIcon={<Public />}
                sx={{
                  color: "#59685f",
                  textTransform: "none",
                  fontWeight: 600,
                  borderRadius: 2,
                  px: 1.5,
                  "&:hover": {
                    bgcolor: "#fff4e5",
                    color: "#bd7418",
                  },
                }}
              >
                {languageNames[language]}
              </Button>

              <Menu
                anchorEl={languageAnchor}
                open={Boolean(languageAnchor)}
                onClose={handleLanguageClose}
                anchorOrigin={{
                  vertical: "bottom",
                  horizontal: "right",
                }}
                transformOrigin={{
                  vertical: "top",
                  horizontal: "right",
                }}
              >
                {(Object.entries(languageNames) as [Language, string][]).map(
                  ([code, name]) => (
                    <MenuItem
                      key={code}
                      selected={language === code}
                      onClick={() => handleLanguageChange(code)}
                      sx={{
                        minWidth: 130,
                        fontSize: "0.9rem",
                        "&.Mui-selected": {
                          bgcolor: "#fff4e5",
                          color: "#bd7418",
                          fontWeight: 700,
                        },
                      }}
                    >
                      {name}
                    </MenuItem>
                  ),
                )}
              </Menu>

              {/* Mobile Menu Button */}
              <IconButton
                onClick={() => setMobileOpen(true)}
                sx={{
                  display: { xs: "flex", lg: "none" },
                  color: "#354b40",
                }}
                aria-label="Open navigation menu"
              >
                <MenuRounded />
              </IconButton>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Navigation Drawer */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={handleMobileClose}
        slotProps={{
          paper: {
            sx: {
              width: { xs: "80%", sm: 320 },
              maxWidth: 360,
              bgcolor: "#faf8f1",
            },
          },
        }}
      >
        <Box sx={{ p: 2 }}>
          {/* Drawer Header */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <ShieldRounded sx={{ color: "#d88921", fontSize: 27 }} />

              <Typography sx={{ fontWeight: 800, color: "#354b40" }}>
                IP-SAKTI
              </Typography>
            </Box>

            <IconButton
              onClick={handleMobileClose}
              aria-label="Close navigation menu"
            >
              <CloseRounded />
            </IconButton>
          </Box>

          <Divider sx={{ borderColor: "#e5e4d9", mb: 1.5 }} />

          {/* Mobile Navigation Links */}
          <List disablePadding>
            {navItems.map((item) => (
              <ListItemButton
                key={item.href}
                component="a"
                href={item.href}
                onClick={handleMobileClose}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  color: "#59685f",
                  "&:hover": {
                    bgcolor: "#fff0d7",
                    color: "#bd7418",
                  },
                }}
                
              >
                <ListItemText
                  primary={item.label}
                  slotProps={{
                    primary: {
                      sx: {
                        fontSize: "0.95rem",
                        fontWeight: 600,
                      },
                    },
                  }}
                />
              </ListItemButton>
            ))}
            {user && (
  <ListItemButton
    onClick={handleLogout}
    sx={{
      borderRadius: 2,
      color: "#bd7418",
      fontWeight: 700,
    }}
  >
    <ListItemText primary="Logout" />
  </ListItemButton>
)}
          </List>
        </Box>
      </Drawer>
    </>
  );
}
