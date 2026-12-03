
import { useEffect, useState, type FormEvent } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import { Link, useLocation, useNavigate } from "react-router-dom";
import { saveSession, type SessionUser } from "../lib/auth";

// Google Sign-In Type Declaration
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;

          renderButton: (
            element: HTMLElement,
            options: Record<string, unknown>
          ) => void;
        };
      };
    };
  }
}

export default function AuthPage({
  adminOnly = false,
}: {
  adminOnly?: boolean;
}) {
  // State Variables
const location = useLocation();
const mode: "login" | "signup" =
  location.pathname === "/signup" ? "signup" : "login";  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const navigate = useNavigate();

  // Handle Authentication Response
  async function accept(response: Response) {
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Authentication failed");
    }

    const user = data.user as SessionUser;

    if (adminOnly && user.role !== "admin") {
      throw new Error(
        "This login is reserved for administrators."
      );
    }

    saveSession(data.token, user);

    navigate(
      user.role === "admin" ? "/admin" : "/dashboard",
      { replace: true }
    );
  }

  // Handle Login and Signup
  async function submit(event: FormEvent) {
    event.preventDefault();

    setError("");
    setBusy(true);

    try {
      const endpoint = adminOnly
        ? "admin-login"
        : mode === "signup"
          ? "signup"
          : "login";

      await accept(
        await fetch(`/api/auth/${endpoint}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            password,
          }),
        })
      );
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Something went wrong"
      );
    } finally {
      setBusy(false);
    }
  }

  // Google Sign-In Integration
  useEffect(() => {
    if (adminOnly) return;

    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const host = document.getElementById("google-signin");

    if (!clientId || !host) return;

    const script = document.createElement("script");

    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;

    script.onload = () => {
      window.google?.accounts.id.initialize({
        client_id: clientId,

        callback: async ({ credential }) => {
          try {
            setBusy(true);

            await accept(
              await fetch("/api/auth/google", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ credential }),
              })
            );
          } catch (e) {
            setError(
              e instanceof Error
                ? e.message
                : "Google login failed"
            );
          } finally {
            setBusy(false);
          }
        },
      });

      if (host) {
        window.google?.accounts.id.renderButton(host, {
          theme: "outline",
          size: "large",
          width: 300,
        });
      }
    };

    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, [adminOnly]);

  return (
    <Container maxWidth="sm" sx={{ py: 7 }}>
      <Card elevation={2} sx={{ borderRadius: 4 }}>
        <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
          <Stack spacing={2.5}>

            {/* Page Heading */}
            <Box>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  color: "#354b40",
                }}
              >
                {adminOnly
                  ? "Administrator Login"
                  : mode === "login"
                    ? "Welcome Back"
                    : "Create Your Account"}
              </Typography>

              <Typography sx={{ color: "text.secondary" }}>
  {adminOnly
    ? "Restricted access for authorized administrators only."
    : mode === "login"
      ? "Sign in to access your personal IP-SAKTI workspace."
      : "Create your account to get started with IP-SAKTI."}
</Typography>
            </Box>

            {/* Error Message */}
            {error && (
              <Alert severity="error">
                {error}
              </Alert>
            )}

            {/* Authentication Form */}
            <Box component="form" onSubmit={submit}>
              <Stack spacing={2}>

                {/* Full Name - Signup Only */}
                {mode === "signup" && !adminOnly && (
                  <TextField
                    label="Full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    fullWidth
                  />
                )}

                {/* Email */}
                <TextField
                  label="Email address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  fullWidth
                />

                {/* Password */}
                <TextField
                  label="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  slotProps={{
                    htmlInput: {
                      minLength: 8,
                    },
                  }}
                  fullWidth
                />

                {/* Submit Button */}
                <Button
                  type="submit"
                  variant="contained"
                  disabled={busy}
                  size="large"
                  sx={{
                    bgcolor: "#354b40",
                    py: 1.3,
                  }}
                >
                  {busy
                    ? "Please wait…"
                    : adminOnly
                      ? "Admin Sign In"
                      : mode === "login"
                        ? "Sign In"
                        : "Create Account"}
                </Button>
              </Stack>
            </Box>

            {/* Google Sign-In and Mode Switch */}
            {!adminOnly && (
              <>
                {import.meta.env.VITE_GOOGLE_CLIENT_ID && (
  <>
    <Divider>OR</Divider>

    <Box
      id="google-signin"
      sx={{
        display: "flex",
        justifyContent: "center",
        minHeight: 35,
        mt: 0,
      }}
    />
  </>
)}

                {/* Login / Signup Toggle */}
                <Typography
                  sx={{
                    textAlign: "center",
                    color: "text.secondary",
                  }}
                  variant="body2"
                >
                  {mode === "login"
                    ? "New to IP-SAKTI?"
                    : "Already have an account?"}

                 <Button
  onClick={() =>
    navigate(mode === "login" ? "/signup" : "/login")
  }
  size="small"
>
  {mode === "login" ? "Create account" : "Sign in"}
</Button>
                </Typography>
              </>
            )}

            {/* Admin Login Back Link */}
            {adminOnly && (
              <Typography
                variant="body2"
                sx={{ textAlign: "center" }}
              >
                <Link to="/login">
                  Back to user login
                </Link>
              </Typography>
            )}

          </Stack>
        </CardContent>
      </Card>
    </Container>
  );
}
