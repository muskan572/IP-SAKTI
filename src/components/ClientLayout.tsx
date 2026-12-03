import { useEffect, type ReactNode } from "react";
import {
  Box,
  Container,
  Divider,
  Grid,
  Link,
  Stack,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

import Header from "./Header";
import { LanguageProvider, useLanguage } from "./LanguageContext";

function LayoutInner({ children }: { children: ReactNode }) {
  const { language, setLanguage } = useLanguage();

  useEffect(() => {
    fetch("/api/seed", { method: "POST" }).catch((error) => {
      console.error("Seed API error:", error);
    });
  }, []);

  const isHindi = language === "hi";

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.default",
      }}
    >
      <Header language={language} onLanguageChange={setLanguage} />

      <Box
        component="main"
        sx={{
          flex: 1,
          width: "100%",
        }}
      >
        {children}
      </Box>

      <Box
        component="footer"
        sx={{
          bgcolor: "#29251F",
          color: "#D6CFC3",
          py: 5,
          mt: "auto",
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            {/* Brand Information */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Stack spacing={1.5}>
                <Typography
                  variant="h6"
                  sx={{
                    color: "#F4B942",
                    fontWeight: 700,
                    fontSize: "1.15rem",
                  }}
                >
                  IP-SAKTI Sahayak
                </Typography>

                <Typography
                  variant="body2"
                  sx={{
                    color: "#B8B0A3",
                    lineHeight: 1.8,
                  }}
                >
                  {isHindi
                    ? "आयुर्वेद में बौद्धिक संपदा और नियामक मार्गदर्शन के लिए बहुभाषी AI सहायक।"
                    : "Multilingual AI assistant for Intellectual Property and regulatory guidance in Ayurveda."}
                </Typography>

                <Typography
                  variant="caption"
                  sx={{
                    color: "#918779",
                    mt: 1,
                  }}
                >
                  Designed for SIH PS #26045 • Ministry of AYUSH
                </Typography>
              </Stack>
            </Grid>

            {/* Quick Links */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Stack spacing={1.5}>
                <Typography
                  variant="subtitle1"
                  sx={{
                    color: "#F4B942",
                    fontWeight: 700,
                  }}
                >
                  {isHindi ? "त्वरित लिंक" : "Quick Links"}
                </Typography>

                <Stack spacing={1}>
                  <Link
                    component={RouterLink}
                    to="/chat"
                    underline="none"
                    sx={{
                      color: "#D6CFC3",
                      fontSize: "0.875rem",
                      transition: "color 0.2s",
                      "&:hover": { color: "#F4B942" },
                    }}
                  >
                    {isHindi ? "IP सहायक" : "IP Assistant"}
                  </Link>

                  <Link
                    component={RouterLink}
                    to="/classify"
                    underline="none"
                    sx={{
                      color: "#D6CFC3",
                      fontSize: "0.875rem",
                      transition: "color 0.2s",
                      "&:hover": { color: "#F4B942" },
                    }}
                  >
                    {isHindi ? "उत्पाद वर्गीकरण" : "Product Classification"}
                  </Link>

                  <Link
                    component={RouterLink}
                    to="/knowledge"
                    underline="none"
                    sx={{
                      color: "#D6CFC3",
                      fontSize: "0.875rem",
                      transition: "color 0.2s",
                      "&:hover": { color: "#F4B942" },
                    }}
                  >
                    {isHindi ? "ज्ञान आधार" : "Knowledge Base"}
                  </Link>

                  <Link
                    component={RouterLink}
                    to="/abs"
                    underline="none"
                    sx={{
                      color: "#D6CFC3",
                      fontSize: "0.875rem",
                      transition: "color 0.2s",
                      "&:hover": { color: "#F4B942" },
                    }}
                  >
                    {isHindi ? "ABS अनुपालन" : "ABS Compliance"}
                  </Link>

                  <Link
                    component={RouterLink}
                    to="/dashboard"
                    underline="none"
                    sx={{
                      color: "#D6CFC3",
                      fontSize: "0.875rem",
                      transition: "color 0.2s",
                      "&:hover": { color: "#F4B942" },
                    }}
                  >
                    {isHindi ? "उपयोगकर्ता गतिविधि और प्रतिक्रिया" : "User History & Feedback"}
                  </Link>

                  <Link
                    component={RouterLink}
                    to="/admin-login"
                    underline="none"
                    sx={{
                      color: "#918779",
                      fontSize: "0.875rem",
                      transition: "color 0.2s",
                      "&:hover": { color: "#F4B942" },
                    }}
                  >
                    {isHindi ? "व्यवस्थापक पोर्टल" : "Admin Portal"}
                  </Link>
                </Stack>
              </Stack>
            </Grid>

            {/* Important Notice */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Stack spacing={1.5}>
                <Typography
                  variant="subtitle1"
                  sx={{
                    color: "#F4B942",
                    fontWeight: 700,
                  }}
                >
                  {isHindi ? "महत्वपूर्ण सूचना" : "Important Notice"}
                </Typography>

                <Typography
                  variant="caption"
                  sx={{
                    color: "#B8B0A3",
                    lineHeight: 1.8,
                  }}
                >
                  {isHindi
                    ? "⚠️ यह उपकरण केवल जानकारी प्रदान करता है, कानूनी सलाह नहीं। विशिष्ट कानूनी सलाह के लिए हमेशा एक योग्य IP वकील से परामर्श करें। DPDPA 2023 के अनुपालन में।"
                    : "⚠️ This tool provides information only, NOT legal advice. Always consult a qualified IP attorney for specific legal advice. Compliant with DPDPA 2023."}
                </Typography>
              </Stack>
            </Grid>
          </Grid>

          <Divider
            sx={{
              borderColor: "#514A40",
              my: 3,
            }}
          />

          {/* Copyright */}
          <Typography
            variant="caption"
            sx={{
              display: "block",
              color: "#918779",
              textAlign: "center",
            }}
          >
            © {new Date().getFullYear()} IP-SAKTI Sahayak — Built for Smart
            India Hackathon
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}

export default function ClientLayout({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <LayoutInner>{children}</LayoutInner>
    </LanguageProvider>
  );
}
