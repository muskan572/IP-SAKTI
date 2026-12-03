import { useState, type FormEvent, type ChangeEvent } from "react";
import { getToken } from "../lib/auth";
import {
  Alert,
  Avatar,
  Button,
  CircularProgress,
  Container,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { CheckCircle, Send, Groups, WarningAmber } from "@mui/icons-material";
import { Link as RouterLink } from "react-router-dom";

import { useLanguage } from "./LanguageContext";
import dict from "../lib/translation";

interface EscalationFormData {
  reason: string;
  userQuery: string;
  contactEmail: string;
  contactPhone: string;
}

const initialForm: EscalationFormData = {
  reason: "",
  userQuery: "",
  contactEmail: "",
  contactPhone: "",
};

const reasonOptions = [
  {
    value: "complex_case",
    label: "Complex case requiring professional analysis",
  },
  { value: "patent_filing", label: "Need help with patent filing" },
  {
    value: "trademark_registration",
    label: "Trademark registration assistance",
  },
  { value: "abs_compliance", label: "ABS compliance guidance" },
  { value: "international_filing", label: "International IP filing" },
  { value: "litigation", label: "IP dispute / litigation" },
  { value: "regulatory", label: "Regulatory compliance questions" },
  { value: "other", label: "Other" },
];

export default function EscalationForm() {
  const { language: lang } = useLanguage();

  const t = (key: string): string => {
    const translations = dict as Record<
      string,
      Partial<Record<string, string>>
    >;
    return translations[key]?.[lang] ?? translations[key]?.en ?? key;
  };

  const [form, setForm] = useState<EscalationFormData>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleChange =
    (field: keyof EscalationFormData) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((previous) => ({ ...previous, [field]: event.target.value }));
    };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.reason || !form.userQuery.trim()) return;

    setSubmitting(true);
    setError("");

    try {
      const token = getToken();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const response = await fetch("/api/escalate", {
        method: "POST",
        headers,
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        setError("Failed to submit. Please try again.");
        return;
      }

      setSubmitted(true);
    } catch (submitError) {
      console.error("Consultation request error:", submitError);
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <Container maxWidth="sm" sx={{ py: { xs: 6, md: 8 } }}>
        <Stack spacing={3} sx={{ alignItems: "center", textAlign: "center" }}>
          <Avatar
            sx={{
              width: 64,
              height: 64,
              bgcolor: "success.main",
              boxShadow: 3,
            }}
          >
            <CheckCircle sx={{ fontSize: 34, color: "common.white" }} />
          </Avatar>

          <Typography
            variant="h4"
            sx={{ color: "text.primary", fontWeight: 800 }}
          >
            Request Submitted
          </Typography>

          <Typography
            variant="body1"
            sx={{ color: "text.secondary", lineHeight: 1.8 }}
          >
            Your consultation request has been submitted successfully. A
            qualified IP facilitator will review your query and contact you.
          </Typography>

          <Paper
            variant="outlined"
            sx={{
              width: "100%",
              p: 2.5,
              borderRadius: 3,
              bgcolor: "#FFF8E8",
              borderColor: "#F1D69B",
              color: "#765018",
              textAlign: "left",
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
              What happens next?
            </Typography>

            <Stack spacing={1}>
              {[
                "Your request is reviewed by an IP expert within 2-3 business days",
                "You will receive a response via the contact information provided",
                "Initial consultation is informational; formal legal engagement may follow",
              ].map((item, index) => (
                <Typography
                  key={index}
                  variant="body2"
                  sx={{ lineHeight: 1.7 }}
                >
                  • {item}
                </Typography>
              ))}
            </Stack>
          </Paper>

          <Button
            component={RouterLink}
            to="/"
            variant="contained"
            sx={{
              mt: 1,
              px: 4,
              py: 1.25,
              borderRadius: 2.5,
              fontWeight: 700,
              background: "linear-gradient(90deg, #E9A52D 0%, #D88A16 100%)",
              "&:hover": {
                background: "linear-gradient(90deg, #D88A16 0%, #C4770D 100%)",
              },
            }}
          >
            Return Home
          </Button>
        </Stack>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 4, md: 5 } }}>
      <Stack spacing={3}>
        <Stack spacing={1.5} sx={{ alignItems: "center", textAlign: "center" }}>
          <Avatar
            sx={{
              width: 64,
              height: 64,
              bgcolor: "primary.main",
              boxShadow: 3,
            }}
          >
            <Groups sx={{ fontSize: 34, color: "common.white" }} />
          </Avatar>

          <Typography
            variant="h4"
            sx={{
              color: "text.primary",
              fontWeight: 800,
              fontSize: { xs: "1.8rem", sm: "2.125rem" },
            }}
          >
            {t("expertTitle")}
          </Typography>

          <Typography variant="body1" sx={{ color: "text.secondary", mt: 1 }}>
            {t("expertSubtitle")}
          </Typography>
        </Stack>

        <Alert
          severity="warning"
          icon={<WarningAmber />}
          sx={{
            borderRadius: 3,
            alignItems: "flex-start",
            "& .MuiAlert-message": { fontSize: "0.8rem", lineHeight: 1.7 },
          }}
        >
          This service connects you with IP professionals. The AI assistant
          provides information only — for formal legal advice, expert
          consultation is recommended.
        </Alert>

        <Paper
          component="form"
          onSubmit={handleSubmit}
          elevation={0}
          sx={{
            p: { xs: 2.5, sm: 3 },
            border: 1,
            borderColor: "divider",
            borderRadius: 3,
            bgcolor: "background.paper",
          }}
        >
          <Stack spacing={2.5}>
            <TextField
              fullWidth
              multiline
              minRows={4}
              maxRows={8}
              required
              label="Your IP Question / Issue"
              placeholder="Describe your IP question or the specific issue you need help with..."
              value={form.userQuery}
              onChange={handleChange("userQuery")}
            />

            <TextField
              fullWidth
              select
              required
              label="Reason for Expert Consultation"
              value={form.reason}
              onChange={handleChange("reason")}
            >
              <MenuItem value="" disabled>
                Select a reason...
              </MenuItem>
              {reasonOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              fullWidth
              type="email"
              label="Email Address"
              placeholder="your@email.com"
              value={form.contactEmail}
              onChange={handleChange("contactEmail")}
            />

            <TextField
              fullWidth
              type="tel"
              label="Phone Number"
              placeholder="+91 XXXXX XXXXX"
              value={form.contactPhone}
              onChange={handleChange("contactPhone")}
            />

            {error && (
              <Alert severity="error" sx={{ borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={submitting || !form.reason || !form.userQuery.trim()}
              startIcon={
                submitting ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <Send />
                )
              }
              sx={{
                py: 1.5,
                borderRadius: 2.5,
                fontWeight: 700,
                textTransform: "none",
                background: "linear-gradient(90deg, #E9A52D 0%, #D88A16 100%)",
                boxShadow: 2,
                "&:hover": {
                  background:
                    "linear-gradient(90deg, #D88A16 0%, #C4770D 100%)",
                  boxShadow: 3,
                },
                "&.Mui-disabled": {
                  opacity: 0.55,
                  color: "common.white",
                },
              }}
            >
              {submitting ? "Submitting..." : "Submit Consultation Request"}
            </Button>
          </Stack>
        </Paper>

        <Typography
          variant="caption"
          sx={{ color: "text.secondary", textAlign: "center", lineHeight: 1.7 }}
        >
          Your data is handled in compliance with the Digital Personal Data
          Protection Act, 2023.
        </Typography>
      </Stack>
    </Container>
  );
}
