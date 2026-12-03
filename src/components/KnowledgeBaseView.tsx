import { useState, useEffect, useCallback } from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Chip,
  CircularProgress,
  Container,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
  Link,
} from "@mui/material";
import {
  Search,
  MenuBook,
  FilterList,
  OpenInNew,
  Description,
  Public,
  ExpandMore,
} from "@mui/icons-material";

import { useLanguage } from "./LanguageContext";

interface KnowledgeDoc {
  id: number;
  title: string;
  category: string;
  jurisdiction: string;
  ipType: string;
  content: string;
  citation: string;
  sourceUrl: string | null;
  version: string | null;
  effectiveDate: string | null;
  tags: string | null;
}

const ipTypeLabels: Record<string, string> = {
  patent: "📋 Patent",
  trademark: "™️ Trademark",
  gi: "🌍 GI",
  copyright: "©️ Copyright",
  design: "🎨 Design",
  trade_secret: "🔒 Trade Secret",
  plant_variety: "🌿 Plant Variety",
  abs: "🧬 ABS",
  regulatory: "⚖️ Regulatory",
};

const categoryLabels: Record<string, string> = {
  statute: "📜 Statute",
  rule: "📑 Rule",
  treaty: "🤝 Treaty",
  case_law: "⚖️ Case Law",
  guidance: "📖 Guidance",
  pharmacopoeia: "💊 Pharmacopoeia",
};

const translations: Record<string, Record<string, string>> = {
  knowledgeBase: {
    en: "Knowledge Base",
    hi: "ज्ञान आधार",
    ta: "அறிவு தளம்",
    te: "జ్ఞాన భాండాగారం",
    bn: "জ্ঞান ভাণ্ডার",
    mr: "ज्ञान भांडार",
  },
  knowledgeSubtitle: {
    en: "Browse curated statutes, rules, treaties, and guidance for Ayurvedic IP",
    hi: "आयुर्वेदिक IP के लिए कानून, नियम, संधियाँ और मार्गदर्शन ब्राउज़ करें",
    ta: "சட்டங்கள், விதிகள், ஒப்பந்தங்கள் உலாவுங்கள்",
    te: "చట్టాలు, నిబంధనలు, ఒప్పందాలు బ్రౌజ్ చేయండి",
    bn: "আইন, নিয়ম, চুক্তি ব্রাউজ করুন",
    mr: "कायदे, नियम, करार ब्राउज करा",
  },
  searchKB: {
    en: "Search knowledge base...",
    hi: "ज्ञान आधार खोजें...",
    ta: "அறிவு தளத்தில் தேடுங்கள்...",
    te: "జ్ఞాన భాండాగారంలో వెతకండి...",
    bn: "জ্ঞান ভাণ্ডারে অনুসন্ধান...",
    mr: "ज्ञान भांडारात शोधा...",
  },
  noDocsFound: {
    en: "No documents found. Try different filters.",
    hi: "कोई दस्तावेज़ नहीं मिला। अलग फ़िल्टर आज़माएं।",
    ta: "ஆவணங்கள் கிடைக்கவில்லை.",
    te: "డాక్యుమెంట్లు కనుగొనబడలేదు.",
    bn: "নথি পাওয়া যায়নি।",
    mr: "कागदपत्रे सापडली नाहीत.",
  },
  viewSource: {
    en: "View Source",
    hi: "स्रोत देखें",
    ta: "மூலத்தைக் காண்",
    te: "మూలం చూడండి",
    bn: "উৎস দেখুন",
    mr: "स्रोत पहा",
  },
};

export default function KnowledgeBaseView() {
  const { language: lang } = useLanguage();

  const t = (key: string): string =>
    translations[key]?.[lang] ?? translations[key]?.en ?? key;

  const [documents, setDocuments] = useState<KnowledgeDoc[]>([]);
  const [search, setSearch] = useState("");
  const [jurisdiction, setJurisdiction] = useState("");
  const [ipType, setIpType] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();

      if (search.trim()) params.set("search", search.trim());
      if (jurisdiction) params.set("jurisdiction", jurisdiction);
      if (ipType) params.set("ipType", ipType);

      const response = await fetch(`/api/knowledge?${params.toString()}`);

      if (!response.ok) {
        throw new Error(`Knowledge API request failed: ${response.status}`);
      }

      const data: { documents?: KnowledgeDoc[] } = await response.json();
      setDocuments(Array.isArray(data.documents) ? data.documents : []);
    } catch (fetchError) {
      console.error("Knowledge base fetch error:", fetchError);
      setDocuments([]);
      setError("Unable to load the knowledge base. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [search, jurisdiction, ipType]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchDocuments();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [fetchDocuments]);

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Stack spacing={3}>
        {/* Page heading */}
        <Stack spacing={1} sx={{ alignItems: "center", textAlign: "center" }}>
          <MenuBook sx={{ color: "#D88A16", fontSize: 38 }} />
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: "text.primary",
              fontSize: { xs: "1.8rem", sm: "2.125rem" },
            }}
          >
            {t("knowledgeBase")}
          </Typography>
          <Typography
            variant="body1"
            sx={{ color: "text.secondary", maxWidth: 700 }}
          >
            {t("knowledgeSubtitle")}
          </Typography>
        </Stack>

        {/* Filters */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 2.5 },
            border: 1,
            borderColor: "divider",
            borderRadius: 3,
            bgcolor: "background.paper",
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            sx={{ gap: 1.5, alignItems: "stretch" }}
          >
            <TextField
              fullWidth
              size="small"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("searchKB")}
              aria-label={t("searchKB")}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ flex: 1 }}
            />

            <Stack
              direction={{ xs: "column", sm: "row" }}
              sx={{ gap: 1, minWidth: { sm: 330 } }}
            >
              <TextField
                select
                fullWidth
                size="small"
                label="Jurisdiction"
                value={jurisdiction}
                onChange={(event) => setJurisdiction(event.target.value)}
              >
                <MenuItem value="">All Jurisdictions</MenuItem>
                <MenuItem value="india">🇮🇳 India</MenuItem>
                <MenuItem value="international">🌎 International</MenuItem>
              </TextField>

              <TextField
                select
                fullWidth
                size="small"
                label="IP Type"
                value={ipType}
                onChange={(event) => setIpType(event.target.value)}
              >
                <MenuItem value="">All IP Types</MenuItem>
                <MenuItem value="patent">Patent</MenuItem>
                <MenuItem value="trademark">Trademark</MenuItem>
                <MenuItem value="gi">GI</MenuItem>
                <MenuItem value="copyright">Copyright</MenuItem>
                <MenuItem value="design">Design</MenuItem>
                <MenuItem value="trade_secret">Trade Secret</MenuItem>
                <MenuItem value="plant_variety">Plant Variety</MenuItem>
                <MenuItem value="abs">ABS</MenuItem>
                <MenuItem value="regulatory">Regulatory</MenuItem>
              </TextField>
            </Stack>
          </Stack>
        </Paper>

        {/* Results */}
        {loading ? (
          <Stack spacing={1.5} sx={{ alignItems: "center", py: 7 }}>
            <CircularProgress sx={{ color: "#D88A16" }} />
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Loading knowledge base...
            </Typography>
          </Stack>
        ) : error ? (
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            {error}
          </Alert>
        ) : documents.length === 0 ? (
          <Paper
            variant="outlined"
            sx={{
              py: 7,
              px: 2,
              borderRadius: 3,
              textAlign: "center",
            }}
          >
            <FilterList sx={{ color: "text.disabled", fontSize: 42, mb: 1 }} />
            <Typography variant="body1" sx={{ color: "text.secondary" }}>
              {t("noDocsFound")}
            </Typography>
          </Paper>
        ) : (
          <Stack spacing={2}>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {documents.length} documents found
            </Typography>

            {documents.map((doc) => (
              <Accordion
                key={doc.id}
                disableGutters
                elevation={0}
                sx={{
                  border: 1,
                  borderColor: "divider",
                  borderRadius: "16px !important",
                  overflow: "hidden",
                  "&:before": { display: "none" },
                  "&:hover": { borderColor: "#E4B65C" },
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMore />}
                  sx={{
                    px: { xs: 2, sm: 2.5 },
                    py: 1,
                    "& .MuiAccordionSummary-content": { my: 1.5 },
                  }}
                >
                  <Stack
                    direction="row"
                    sx={{
                      width: "100%",
                      minWidth: 0,
                      alignItems: "flex-start",
                      gap: 1.5,
                    }}
                  >
                    <Description
                      sx={{ color: "text.secondary", flexShrink: 0, mt: 0.25 }}
                    />
                    <Stack spacing={1} sx={{ minWidth: 0, flex: 1 }}>
                      <Typography
                        variant="subtitle1"
                        sx={{
                          color: "text.primary",
                          fontWeight: 700,
                          lineHeight: 1.5,
                        }}
                      >
                        {doc.title}
                      </Typography>

                      <Stack
                        direction="row"
                        sx={{
                          gap: 0.75,
                          alignItems: "center",
                          flexWrap: "wrap",
                        }}
                      >
                        <Chip
                          size="small"
                          label={
                            doc.jurisdiction === "india"
                              ? "🇮🇳 India"
                              : "🌎 International"
                          }
                          color={
                            doc.jurisdiction === "india" ? "warning" : "info"
                          }
                          variant="outlined"
                        />
                        <Chip
                          size="small"
                          label={ipTypeLabels[doc.ipType] || doc.ipType}
                          variant="outlined"
                        />
                        <Chip
                          size="small"
                          label={categoryLabels[doc.category] || doc.category}
                          variant="outlined"
                        />
                        {doc.version && (
                          <Chip size="small" label={`v${doc.version}`} />
                        )}
                      </Stack>

                      <Typography
                        variant="caption"
                        sx={{ color: "text.secondary", lineHeight: 1.5 }}
                      >
                        📎 {doc.citation}
                      </Typography>
                    </Stack>
                  </Stack>
                </AccordionSummary>

                <AccordionDetails
                  sx={{
                    px: { xs: 2, sm: 2.5 },
                    pt: 0,
                    pb: 2.5,
                    borderTop: 1,
                    borderColor: "divider",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      mt: 2,
                      color: "text.secondary",
                      lineHeight: 1.8,
                      whiteSpace: "pre-line",
                    }}
                  >
                    {doc.content}
                  </Typography>

                  {doc.effectiveDate && (
                    <Typography
                      variant="caption"
                      sx={{
                        display: "block",
                        mt: 1.5,
                        color: "text.secondary",
                      }}
                    >
                      Effective date: {doc.effectiveDate}
                    </Typography>
                  )}

                  {doc.tags && (
                    <Stack
                      direction="row"
                      sx={{ gap: 0.75, mt: 2, flexWrap: "wrap" }}
                    >
                      {doc.tags.split(",").map((tag, index) => (
                        <Chip
                          key={`${doc.id}-tag-${index}`}
                          size="small"
                          label={`#${tag.trim()}`}
                          sx={{
                            bgcolor: "#FFF7E8",
                            color: "#A16207",
                          }}
                        />
                      ))}
                    </Stack>
                  )}

                  {doc.sourceUrl && (
                    <Link
                      href={doc.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      underline="hover"
                      sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 0.75,
                        mt: 2,
                        color: "#B7791F",
                        fontSize: "0.8rem",
                        fontWeight: 700,
                      }}
                    >
                      <Public sx={{ fontSize: 16 }} />
                      {t("viewSource")}
                      <OpenInNew sx={{ fontSize: 14 }} />
                    </Link>
                  )}
                </AccordionDetails>
              </Accordion>
            ))}
          </Stack>
        )}
      </Stack>
    </Container>
  );
}
