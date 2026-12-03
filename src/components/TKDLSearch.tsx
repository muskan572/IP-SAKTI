import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
  Collapse,
} from "@mui/material";
import {
  Search,
  MenuBook,
  WarningAmber,
  Security,
  CheckCircle,
  ReportProblemOutlined,
  OpenInNew,
  ArrowForward,
  InfoOutlined,
  Psychology,
  ExpandMore,
  ExpandLess,
} from "@mui/icons-material";
import { Link as RouterLink } from "react-router-dom";

import { useLanguage } from "./LanguageContext";
import dict from "../lib/translation";

interface TKDLResult {
  analysis: string;
  priorArtRisk: "high" | "medium" | "low" | "unknown";
  recommendations: string[];
  relevantSources: string[];
  reasoning?: string;
}

const riskConfig = {
  high: {
    label: "High Prior-Art Risk",
    color: "error" as const,
    background: "#FEF2F2",
    border: "#FECACA",
  },
  medium: {
    label: "Medium Prior-Art Risk",
    color: "warning" as const,
    background: "#FFFBEB",
    border: "#FDE68A",
  },
  low: {
    label: "Low Prior-Art Risk",
    color: "success" as const,
    background: "#F0FDF4",
    border: "#BBF7D0",
  },
  unknown: {
    label: "Risk Unknown — Verify Manually",
    color: "default" as const,
    background: "#F5F5F4",
    border: "#D6D3D1",
  },
};

export default function TKDLSearch() {
  const { language: lang } = useLanguage();

  const t = (key: string): string => {
    const translations = dict as Record<
      string,
      Partial<Record<string, string>>
    >;
    return translations[key]?.[lang] ?? translations[key]?.en ?? key;
  };

  const [formulation, setFormulation] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [therapeuticUse, setTherapeuticUse] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TKDLResult | null>(null);
  const [error, setError] = useState("");
  const [showReasoning, setShowReasoning] = useState(false);

  const handleSearch = async () => {
    if (!formulation.trim() && !ingredients.trim()) return;

    setLoading(true);
    setResult(null);
    setError("");

    try {
      const query = `TKDL prior art check for: ${formulation}. Ingredients: ${ingredients}. Therapeutic use: ${therapeuticUse}. Is this traditional knowledge? Is it documented in authoritative Ayurvedic texts? What is the prior art risk for patent filing?`;

      const response = await fetch("/api/tkdl-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formulation,
          ingredients,
          therapeuticUse,
          query,
          language: lang,
        }),
      });

      if (!response.ok) {
        throw new Error(`TKDL search failed: ${response.status}`);
      }

      const data: TKDLResult = await response.json();
      setResult(data);
    } catch (searchError) {
      console.error("TKDL search error:", searchError);
      setError("Unable to complete the search. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const risk = result ? riskConfig[result.priorArtRisk] : null;

  return (
    <Container maxWidth="md" sx={{ py: { xs: 3, md: 5 } }}>
      <Stack spacing={3}>
        {/* Page heading */}
        <Stack spacing={1.5} sx={{ alignItems: "center", textAlign: "center" }}>
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: "#66513C",
              boxShadow: 3,
            }}
          >
            <MenuBook sx={{ color: "#FFFFFF", fontSize: 34 }} />
          </Box>

          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: "text.primary",
              fontSize: { xs: "1.8rem", sm: "2.125rem" },
            }}
          >
            {t("tkdlTitle")}
          </Typography>

          <Typography
            variant="body1"
            sx={{
              color: "text.secondary",
              maxWidth: 560,
              lineHeight: 1.7,
            }}
          >
            Check if your formulation may overlap with documented traditional
            knowledge before pursuing patent protection.
          </Typography>
        </Stack>

        {/* Important notice */}
        <Alert
          severity="info"
          icon={<InfoOutlined />}
          sx={{
            borderRadius: 3,
            alignItems: "flex-start",
            "& .MuiAlert-message": { lineHeight: 1.7, fontSize: "0.8rem" },
          }}
        >
          <Box component="strong" sx={{ fontWeight: 800 }}>
            Important:{" "}
          </Box>
          This tool does NOT search the actual TKDL database (which has
          restricted access under confidentiality agreements with patent
          offices). It analyzes your formulation against publicly known
          Ayurvedic traditional knowledge from authoritative texts to identify
          potential prior-art overlap. For definitive TKDL verification, the
          Indian Patent Office conducts formal TKDL searches during patent
          examination.
        </Alert>

        {/* Search form */}
        <Paper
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
            <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
              <Search sx={{ color: "#D88A16" }} />
              <Typography
                variant="h6"
                sx={{ fontWeight: 800, color: "text.primary" }}
              >
                Describe Your Formulation
              </Typography>
            </Stack>

            <TextField
              fullWidth
              required
              label="Formulation Name"
              placeholder="e.g., Modified Triphala Churna, Ashwagandha Nanoformulation..."
              value={formulation}
              onChange={(event) => setFormulation(event.target.value)}
            />

            <TextField
              fullWidth
              required
              multiline
              minRows={3}
              maxRows={7}
              label="Key Ingredients"
              placeholder="List main ingredients, e.g.: Withania somnifera (Ashwagandha) root extract, Piper longum (Pippali), Glycyrrhiza glabra (Yashtimadhu)..."
              value={ingredients}
              onChange={(event) => setIngredients(event.target.value)}
            />

            <TextField
              fullWidth
              label="Claimed Therapeutic Use / Indication"
              placeholder="e.g., Immune modulation, anti-inflammatory, digestive health..."
              value={therapeuticUse}
              onChange={(event) => setTherapeuticUse(event.target.value)}
            />

            {error && (
              <Alert severity="error" sx={{ borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <Button
              fullWidth
              variant="contained"
              onClick={handleSearch}
              disabled={loading || (!formulation.trim() && !ingredients.trim())}
              startIcon={
                loading ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <Search />
                )
              }
              sx={{
                py: 1.5,
                borderRadius: 2.5,
                fontWeight: 700,
                textTransform: "none",
                bgcolor: "#66513C",
                "&:hover": { bgcolor: "#51402F" },
                "&.Mui-disabled": { opacity: 0.55 },
              }}
            >
              {loading
                ? "Analyzing against known TK sources..."
                : "Check Prior Art / TK Overlap"}
            </Button>
          </Stack>
        </Paper>

        {/* Search results */}
        {result && risk && (
          <Stack spacing={2.5}>
            {/* Risk indicator */}
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2.5, sm: 3 },
                borderRadius: 3,
                border: 1,
                borderColor: risk.border,
                bgcolor: risk.background,
              }}
            >
              <Stack
                direction={{ xs: "column", sm: "row" }}
                sx={{
                  alignItems: { xs: "flex-start", sm: "center" },
                  gap: 1.5,
                }}
              >
                {result.priorArtRisk === "high" ? (
                  <ReportProblemOutlined
                    sx={{ color: "error.main", fontSize: 28 }}
                  />
                ) : result.priorArtRisk === "low" ? (
                  <CheckCircle sx={{ color: "success.main", fontSize: 28 }} />
                ) : (
                  <WarningAmber sx={{ color: "#D88A16", fontSize: 28 }} />
                )}

                <Typography
                  variant="h6"
                  sx={{ flex: 1, fontWeight: 800, color: "text.primary" }}
                >
                  {risk.label}
                </Typography>

                <Chip
                  label={result.priorArtRisk.toUpperCase()}
                  color={risk.color}
                  sx={{ fontWeight: 800 }}
                />
              </Stack>
            </Paper>

            {/* Analysis */}
            <Paper
              variant="outlined"
              sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 3 }}
            >
              <Stack
                direction="row"
                sx={{ alignItems: "center", gap: 1, mb: 2, flexWrap: "wrap" }}
              >
                <Psychology sx={{ color: "#9333EA" }} />
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  AI Prior-Art Analysis
                </Typography>
                <Chip
                  size="small"
                  label="Nemotron 3 Ultra"
                  sx={{ bgcolor: "#F3E8FF", color: "#7E22CE" }}
                />
              </Stack>

              <Typography
                variant="body2"
                sx={{
                  color: "text.secondary",
                  lineHeight: 1.8,
                  whiteSpace: "pre-line",
                }}
              >
                {result.analysis}
              </Typography>
            </Paper>

            {/* Recommendations */}
            {result.recommendations?.length > 0 && (
              <Paper
                variant="outlined"
                sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 3 }}
              >
                <Stack
                  direction="row"
                  sx={{ alignItems: "center", gap: 1, mb: 2 }}
                >
                  <ArrowForward sx={{ color: "#D88A16" }} />
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    Recommended Actions
                  </Typography>
                </Stack>

                <Stack spacing={1.5}>
                  {result.recommendations.map((item, index) => (
                    <Stack
                      key={`recommendation-${index}`}
                      direction="row"
                      sx={{ alignItems: "flex-start", gap: 1.5 }}
                    >
                      <Chip
                        size="small"
                        label={index + 1}
                        sx={{
                          minWidth: 28,
                          bgcolor: "#FFF1D6",
                          color: "#9A5B00",
                          fontWeight: 800,
                        }}
                      />
                      <Typography
                        variant="body2"
                        sx={{
                          color: "text.secondary",
                          lineHeight: 1.7,
                          pt: 0.25,
                        }}
                      >
                        {item}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Paper>
            )}

            {/* Relevant sources */}
            {result.relevantSources?.length > 0 && (
              <Paper
                variant="outlined"
                sx={{
                  p: { xs: 2.5, sm: 3 },
                  borderRadius: 3,
                  bgcolor: "#FAFAF9",
                }}
              >
                <Stack
                  direction="row"
                  sx={{ alignItems: "center", gap: 1, mb: 2 }}
                >
                  <MenuBook sx={{ color: "#66513C" }} />
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    Potentially Relevant TK Sources
                  </Typography>
                </Stack>

                <Stack spacing={1}>
                  {result.relevantSources.map((source, index) => (
                    <Typography
                      key={`source-${index}`}
                      variant="body2"
                      sx={{ color: "text.secondary", lineHeight: 1.7 }}
                    >
                      📎 {source}
                    </Typography>
                  ))}
                </Stack>
              </Paper>
            )}

            {/* AI reasoning */}
            {result.reasoning && (
              <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
                <Button
                  size="small"
                  onClick={() => setShowReasoning((previous) => !previous)}
                  startIcon={<Psychology />}
                  endIcon={showReasoning ? <ExpandLess /> : <ExpandMore />}
                  sx={{
                    color: "#9333EA",
                    textTransform: "none",
                    fontWeight: 700,
                  }}
                >
                  {showReasoning ? "Hide" : "Show"} AI Reasoning
                </Button>

                <Collapse in={showReasoning}>
                  <Box
                    sx={{
                      mt: 2,
                      p: 2,
                      bgcolor: "#FAF5FF",
                      border: 1,
                      borderColor: "#E9D5FF",
                      borderRadius: 2,
                      maxHeight: 192,
                      overflowY: "auto",
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        color: "#6B21A8",
                        fontSize: "0.8rem",
                        lineHeight: 1.7,
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {result.reasoning}
                    </Typography>
                  </Box>
                </Collapse>
              </Paper>
            )}

            {/* Official TKDL references */}
            <Paper
              variant="outlined"
              sx={{
                p: { xs: 2.5, sm: 3 },
                borderRadius: 3,
                bgcolor: "#FFFBEB",
                borderColor: "#FDE68A",
              }}
            >
              <Stack
                direction="row"
                sx={{ alignItems: "center", gap: 1, mb: 1.5 }}
              >
                <Security sx={{ color: "#D88A16" }} />
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  Official TKDL Resources
                </Typography>
              </Stack>

              <Typography
                variant="body2"
                sx={{ color: "text.secondary", lineHeight: 1.7, mb: 2 }}
              >
                For authoritative TKDL verification, the Indian Patent Office
                has formal access agreements with TKDL. These resources may
                help:
              </Typography>

              <Stack spacing={1.5}>
                <Link
                  href="https://tkdl.res.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  underline="hover"
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 1,
                    color: "#9A5B00",
                    fontSize: "0.875rem",
                    fontWeight: 700,
                  }}
                >
                  <OpenInNew sx={{ fontSize: 17 }} />
                  TKDL Official Portal (tkdl.res.in)
                </Link>

                <Link
                  href="https://ipindia.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  underline="hover"
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 1,
                    color: "#9A5B00",
                    fontSize: "0.875rem",
                    fontWeight: 700,
                  }}
                >
                  <OpenInNew sx={{ fontSize: 17 }} />
                  IP India Portal (ipindia.gov.in)
                </Link>

                <Link
                  href="https://www.ayush.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  underline="hover"
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 1,
                    color: "#9A5B00",
                    fontSize: "0.875rem",
                    fontWeight: 700,
                  }}
                >
                  <OpenInNew sx={{ fontSize: 17 }} />
                  Ministry of AYUSH (ayush.gov.in)
                </Link>
              </Stack>
            </Paper>

            <Stack sx={{ alignItems: "center" }}>
              <Button
                component={RouterLink}
                to="/chat"
                variant="contained"
                endIcon={<ArrowForward />}
                sx={{
                  px: 3,
                  py: 1.25,
                  borderRadius: 2.5,
                  bgcolor: "#D88A16",
                  fontWeight: 700,
                  textTransform: "none",
                  "&:hover": { bgcolor: "#B7791F" },
                }}
              >
                Ask IP Assistant for More Details
              </Button>
            </Stack>
          </Stack>
        )}

        <Typography
          variant="caption"
          sx={{
            display: "block",
            mt: 1,
            color: "text.secondary",
            textAlign: "center",
            lineHeight: 1.7,
          }}
        >
          ⚠️ This analysis is informational only. It does not replace formal
          TKDL search by the Patent Office.
        </Typography>
      </Stack>
    </Container>
  );
}
