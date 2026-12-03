import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import {
  Public,
  ArrowForward,
  CheckCircle,
  WarningAmber,
  DescriptionOutlined,
  ShieldOutlined,
  OpenInNew,
} from "@mui/icons-material";
import { Link as RouterLink } from "react-router-dom";

import { useLanguage } from "./LanguageContext";
import dict from "../lib/translation";

interface MarketInfo {
  country: string;
  flag: string;
  regulator: string;
  category: string;
  pathway: string;
  requirements: string[];
  ipStrategy: string[];
  challenges: string[];
  timeline: string;
  cost: string;
  officialUrl: string;
  absCompliance: string;
}

const markets: Record<string, MarketInfo> = {
  usa: {
    country: "United States",
    flag: "🇺🇸",
    regulator: "FDA",
    category: "Dietary Supplement (DSHEA)",
    pathway: "No pre-market approval; NDI notification if new ingredient",
    requirements: [
      "DSHEA 1994 compliance — classify as dietary supplement",
      "New Dietary Ingredient (NDI) notification if ingredient not marketed before Oct 15, 1994",
      "cGMP compliance (21 CFR Part 111)",
      "Structure/function claims only — NO disease treatment claims",
      "Supplement Facts label panel required",
      "FDA facility registration (FSMA requirement)",
      "Prior notice for imported food/supplements",
    ],
    ipStrategy: [
      "US patent filing via PCT national phase — no Section 3(p) equivalent, but TKDL agreement with USPTO",
      "Trademark via Madrid designation or direct USPTO filing",
      "Trade dress protection for distinctive packaging",
    ],
    challenges: [
      "NDI requirements for novel herbs",
      "Strict heavy metal/pesticide limits",
      "FTC advertising enforcement",
    ],
    timeline: "3-6 months for market entry (no NDI); 6-12 months with NDI",
    cost: "$10,000-50,000 initial compliance",
    officialUrl: "https://www.fda.gov/food/dietary-supplements",
    absCompliance:
      "US does not have Nagoya Protocol ratification, but good practice to maintain provenance documentation",
  },
  eu: {
    country: "European Union",
    flag: "🇪🇺",
    regulator: "EMA / National Authorities",
    category: "Traditional Herbal Medicinal Product or Food Supplement",
    pathway: "Traditional Use Registration (TUR) or Food Supplement Directive",
    requirements: [
      "Traditional Use Registration: 30 years traditional use (15 in EU) — simplified registration",
      "Alternative: Food Supplement Directive 2002/46/EC — no therapeutic claims",
      "Full Marketing Authorization if neither pathway applies — very expensive",
      "EU GMP (Directive 2003/94/EC) mandatory",
      "European Pharmacopoeia monographs where available",
      "Heavy metals: Cd <1 ppm, Pb <5 ppm, Hg <0.1 ppm (very strict)",
      "EU ABS Regulation 511/2014 — due diligence for genetic resources",
    ],
    ipStrategy: [
      "European Patent via PCT-EP or direct EPO filing",
      "EU Trademark via Madrid or direct EUIPO filing",
      "Regulatory data exclusivity for clinical submissions",
    ],
    challenges: [
      "15-year EU use evidence difficult",
      "Multi-ingredient formulations face complex requirements",
      "Rasa Shastra preparations restricted",
    ],
    timeline: "12-24 months for TUR; 3-6 months for food supplement",
    cost: "€50,000-200,000 for TUR; €10,000-30,000 for food supplement",
    officialUrl: "https://www.ema.europa.eu",
    absCompliance:
      "EU Regulation 511/2014 — mandatory due diligence declarations for users of genetic resources",
  },
  japan: {
    country: "Japan",
    flag: "🇯🇵",
    regulator: "MHLW / PMDA",
    category: "Foods with Function Claims or Health Food",
    pathway:
      "Notification-based (Foods with Function Claims) or FOSHU approval",
    requirements: [
      "Foods with Function Claims — notification to Consumer Affairs Agency; systematic review evidence sufficient",
      "FOSHU — full clinical evidence required but enables strong health claims",
      "Japanese Pharmacopoeia compliance where monographs exist",
      "Japanese GMP standards compliance",
      "Japanese-language labeling mandatory",
      "Import notification to MHLW quarantine",
    ],
    ipStrategy: [
      "Japanese patent via PCT-JP — JPO receptive to herbal composition patents",
      "Trademark via Madrid designation to JPO",
      "PPH agreement between Indian PO and JPO for faster examination",
    ],
    challenges: [
      "Language barrier",
      "Different quality standards",
      "Limited recognition of Ayurvedic system",
    ],
    timeline: "6-12 months for Foods with Function Claims; 2-3 years for FOSHU",
    cost: "¥5-20 million for Foods with Function Claims",
    officialUrl: "https://www.mhlw.go.jp",
    absCompliance:
      "Japan has ABS guidelines implementing Nagoya Protocol — compliance documentation required",
  },
  australia: {
    country: "Australia",
    flag: "🇦🇺",
    regulator: "TGA",
    category: "Listed (AUST L) or Registered (AUST R) Medicine",
    pathway: "AUST L for low-risk complementary medicines",
    requirements: [
      "AUST L (Listed): self-assessed, permitted ingredients only, TGO 102 compliance",
      "AUST R (Registered): full evaluation with clinical evidence",
      "PIC/S GMP required — Schedule T may not be sufficient",
      "Heavy metals: As <5 ppm, Cd <0.3 ppm, Pb <10 ppm, Hg <0.5 ppm",
      "Australian sponsor entity required",
      "Batch testing and stability data",
    ],
    ipStrategy: [
      "Australian patent via PCT-AU — IP Australia examination",
      "Trademark via Madrid or direct IP Australia filing",
    ],
    challenges: [
      "PIC/S GMP compliance gap",
      "Limited permitted ingredient list",
      "Sponsor requirement",
    ],
    timeline: "3-6 months for AUST L; 12-18 months for AUST R",
    cost: "AUD 20,000-100,000",
    officialUrl: "https://www.tga.gov.au",
    absCompliance:
      "Australia is Nagoya Protocol party — compliance required for biological resources",
  },
  canada: {
    country: "Canada",
    flag: "🇨🇦",
    regulator: "Health Canada",
    category: "Natural Health Product (NHP)",
    pathway: "Product License via NNHPD",
    requirements: [
      "Product License Application (PLA) to NNHPD",
      "Safety and efficacy evidence — traditional use evidence accepted for 50+ years of use",
      "Site license for manufacturing facility",
      "NHP GMP compliance (Part 3 of NHP Regulations)",
      "Bilingual labeling (English/French) mandatory",
      "NPN (Natural Product Number) must be displayed",
    ],
    ipStrategy: [
      "Canadian patent via PCT-CA — CIPO examination",
      "Trademark via Madrid or direct CIPO filing",
    ],
    challenges: [
      "Bilingual labeling",
      "Specific monograph requirements",
      "Product license processing time",
    ],
    timeline: "6-18 months for NHP license",
    cost: "CAD 15,000-50,000",
    officialUrl: "https://www.canada.ca/en/health-canada",
    absCompliance: "Canada has implemented Nagoya Protocol provisions",
  },
  asean: {
    country: "ASEAN (Singapore, Thailand, Malaysia)",
    flag: "🌏",
    regulator: "HSA / Thai FDA / NPRA",
    category: "Traditional Medicine / Health Supplement",
    pathway: "Country-specific registration",
    requirements: [
      "Singapore HSA: Health supplement or traditional medicine registration",
      "Thailand FDA: Traditional medicine product registration, herbal supplement",
      "Malaysia NPRA: Traditional product registration with safety/quality data",
      "Common: GMP compliance, safety data, proper labeling in local language",
      "ASEAN TMHS harmonization ongoing but not yet fully implemented",
    ],
    ipStrategy: [
      "Trademarks via Madrid in key ASEAN countries",
      "Patents via PCT national phase in individual countries",
      "India-ASEAN FTA tariff advantages",
    ],
    challenges: [
      "Country-by-country registration",
      "Different quality standards",
      "Local language requirements",
    ],
    timeline: "6-12 months per country",
    cost: "$5,000-30,000 per country",
    officialUrl: "https://asean.org",
    absCompliance:
      "Check individual country Nagoya Protocol implementation status",
  },
};

export default function ExportWorkflow() {
  const { language: lang } = useLanguage();

  const t = (key: string): string => {
    const translations = dict as Record<
      string,
      Partial<Record<string, string>>
    >;
    return translations[key]?.[lang] ?? translations[key]?.en ?? key;
  };

  const [selectedMarket, setSelectedMarket] = useState<string | null>(null);
  const market = selectedMarket ? markets[selectedMarket] : null;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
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
              background: "linear-gradient(135deg, #3985D8 0%, #245CA8 100%)",
              boxShadow: 3,
            }}
          >
            <Public sx={{ fontSize: 34, color: "#fff" }} />
          </Box>

          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: "text.primary",
              fontSize: { xs: "1.8rem", sm: "2.125rem" },
            }}
          >
            {t("exportTitle")}
          </Typography>

          <Typography variant="body1" sx={{ color: "text.secondary" }}>
            {t("exportSubtitle")}
          </Typography>
        </Stack>

        {/* Market selector */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, minmax(0, 1fr))",
              sm: "repeat(3, minmax(0, 1fr))",
            },
            gap: 1.5,
          }}
        >
          {Object.entries(markets).map(([key, item]) => {
            const selected = selectedMarket === key;

            return (
              <Button
                key={key}
                type="button"
                onClick={() => setSelectedMarket(key)}
                variant="outlined"
                sx={{
                  minWidth: 0,
                  minHeight: 112,
                  p: 2,
                  borderRadius: 3,
                  borderWidth: selected ? 2 : 1,
                  borderColor: selected ? "#3985D8" : "divider",
                  bgcolor: selected ? "#EFF6FF" : "background.paper",
                  color: "text.primary",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  justifyContent: "center",
                  textAlign: "left",
                  textTransform: "none",
                  boxShadow: selected ? 2 : 0,
                  "&:hover": {
                    borderWidth: 2,
                    borderColor: "#3985D8",
                    bgcolor: "#F4F8FE",
                  },
                }}
              >
                <Typography
                  component="span"
                  sx={{ fontSize: "1.7rem", lineHeight: 1.3 }}
                >
                  {item.flag}
                </Typography>
                <Typography
                  component="span"
                  sx={{ mt: 0.5, fontSize: "0.9rem", fontWeight: 700 }}
                >
                  {item.country}
                </Typography>
                <Typography
                  component="span"
                  sx={{
                    mt: 0.25,
                    color: "text.secondary",
                    fontSize: "0.75rem",
                  }}
                >
                  {item.regulator}
                </Typography>
              </Button>
            );
          })}
        </Box>

        {/* Selected market details */}
        {market && (
          <Stack spacing={2.5}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2.5, sm: 3 },
                borderRadius: 3,
                border: 1,
                borderColor: "#B8D5F5",
                background: "linear-gradient(135deg, #EFF6FF 0%, #F8FAFC 100%)",
              }}
            >
              <Typography
                variant="h5"
                sx={{ fontWeight: 800, color: "text.primary", mb: 1.5 }}
              >
                {market.flag} {market.country}
              </Typography>

              <Stack spacing={0.75}>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  Regulator:{" "}
                  <Box component="strong" sx={{ color: "text.primary" }}>
                    {market.regulator}
                  </Box>
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  Category:{" "}
                  <Box component="strong" sx={{ color: "text.primary" }}>
                    {market.category}
                  </Box>
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  Pathway: {market.pathway}
                </Typography>
              </Stack>

              <Stack direction="row" sx={{ gap: 1, mt: 2, flexWrap: "wrap" }}>
                <Chip
                  label={`⏱ ${market.timeline}`}
                  sx={{ bgcolor: "#DBEAFE", color: "#1D4ED8", fontWeight: 600 }}
                />
                <Chip
                  label={`💰 ${market.cost}`}
                  sx={{ bgcolor: "#E7E5E4", color: "#44403C", fontWeight: 600 }}
                />
              </Stack>
            </Paper>

            <Paper
              variant="outlined"
              sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 3 }}
            >
              <Stack
                direction="row"
                sx={{ alignItems: "center", gap: 1, mb: 2 }}
              >
                <DescriptionOutlined color="primary" />
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  Regulatory Requirements
                </Typography>
              </Stack>
              <Stack spacing={1.25}>
                {market.requirements.map((item, index) => (
                  <Stack
                    key={`requirement-${index}`}
                    direction="row"
                    sx={{ alignItems: "flex-start", gap: 1.25 }}
                  >
                    <CheckCircle
                      sx={{ color: "primary.main", fontSize: 19, mt: "2px" }}
                    />
                    <Typography
                      variant="body2"
                      sx={{ color: "text.secondary", lineHeight: 1.7 }}
                    >
                      {item}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Paper>

            <Paper
              variant="outlined"
              sx={{ p: { xs: 2.5, sm: 3 }, borderRadius: 3 }}
            >
              <Stack
                direction="row"
                sx={{ alignItems: "center", gap: 1, mb: 2 }}
              >
                <ShieldOutlined sx={{ color: "#D88A16" }} />
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  IP Strategy
                </Typography>
              </Stack>
              <Stack spacing={1.25}>
                {market.ipStrategy.map((item, index) => (
                  <Stack
                    key={`strategy-${index}`}
                    direction="row"
                    sx={{ alignItems: "flex-start", gap: 1.25 }}
                  >
                    <ArrowForward
                      sx={{ color: "#D88A16", fontSize: 19, mt: "2px" }}
                    />
                    <Typography
                      variant="body2"
                      sx={{ color: "text.secondary", lineHeight: 1.7 }}
                    >
                      {item}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Paper>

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
                sx={{ alignItems: "center", gap: 1, mb: 2 }}
              >
                <WarningAmber sx={{ color: "#D97706" }} />
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 800, color: "#78350F" }}
                >
                  Key Challenges
                </Typography>
              </Stack>
              <Stack spacing={1}>
                {market.challenges.map((item, index) => (
                  <Typography
                    key={`challenge-${index}`}
                    variant="body2"
                    sx={{ color: "#92400E", lineHeight: 1.7 }}
                  >
                    ⚠️ {item}
                  </Typography>
                ))}
              </Stack>
            </Paper>

            <Paper
              variant="outlined"
              sx={{
                p: { xs: 2.5, sm: 3 },
                borderRadius: 3,
                bgcolor: "#F0FDF4",
                borderColor: "#BBF7D0",
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
                ABS Compliance for Export
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: "text.secondary", lineHeight: 1.8 }}
              >
                {market.absCompliance}
              </Typography>
            </Paper>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              sx={{ justifyContent: "center", alignItems: "stretch", gap: 1.5 }}
            >
              <Button
                component="a"
                href={market.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="contained"
                endIcon={<OpenInNew />}
                sx={{
                  px: 2.5,
                  py: 1.25,
                  borderRadius: 2.5,
                  bgcolor: "#2563EB",
                  "&:hover": { bgcolor: "#1D4ED8" },
                  textTransform: "none",
                  fontWeight: 700,
                }}
              >
                Official Regulator Website
              </Button>

              <Button
                component={RouterLink}
                to="/chat"
                variant="contained"
                endIcon={<ArrowForward />}
                sx={{
                  px: 2.5,
                  py: 1.25,
                  borderRadius: 2.5,
                  bgcolor: "#D88A16",
                  "&:hover": { bgcolor: "#B96F0C" },
                  textTransform: "none",
                  fontWeight: 700,
                }}
              >
                Ask IP Assistant
              </Button>
            </Stack>
          </Stack>
        )}

        <Divider />

        <Alert severity="warning" sx={{ borderRadius: 2 }}>
          Export regulations change frequently. Verify current requirements with
          official sources before export.
        </Alert>
      </Stack>
    </Container>
  );
}
