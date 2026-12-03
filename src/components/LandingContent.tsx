import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Paper,
  Typography,
} from "@mui/material";
import { Stack } from "@mui/material";
import {
  Shield,
  Search,
  MenuBook,
  Public,
  Spa,
  Gavel,
  Description,
  Groups,
  ArrowForward,
  CheckCircle,
  Layers,
  Translate,
  Psychology,
  Memory,
  VerifiedUser,
} from "@mui/icons-material";
import { ChatBubbleOutlineOutlined } from "@mui/icons-material";
const features = [
  {
    icon: Psychology,
    title: "Nemotron 3 Ultra AI Engine",
    desc: "Powered by NVIDIA Nemotron 3 Ultra 550B for deep reasoning over retrieved legal documents.",
    color: "#7e57c2",
  },
  {
    icon: Search,
    title: "Source-Cited RAG Answers",
    desc: "Citation-grounded answers with hallucination-resistant retrieval and safe abstention.",
    color: "#d88921",
  },
  {
    icon: Layers,
    title: "Product Classification",
    desc: "Determine if your product is classical, proprietary, new drug, phytopharmaceutical, nutraceutical, or cosmetic.",
    color: "#4c8063",
  },
  {
    icon: Public,
    title: "Jurisdiction Toggle",
    desc: "Separate guidance for Indian law and international regimes. Never conflated.",
    color: "#2876b8",
  },
  {
    icon: Spa,
    title: "ABS Compliance",
    desc: "Access & Benefit Sharing compliance checker under the Biological Diversity Act and Nagoya Protocol.",
    color: "#39845a",
  },
  {
    icon: Translate,
    title: "Multilingual Support",
    desc: "Access guidance in Hindi, Tamil, Telugu, Bengali, Marathi, and English.",
    color: "#7e57c2",
  },
];

const workflow = [
  {
    step: "1",
    title: "What is my product?",
    desc: "Classify your Ayurvedic product",
  },
  {
    step: "2",
    title: "What regulations apply?",
    desc: "Identify applicable regulations",
  },
  {
    step: "3",
    title: "What IP protection?",
    desc: "Explore IP options",
  },
  {
    step: "4",
    title: "What compliance?",
    desc: "ABS, advertising, labelling",
  },
  {
    step: "5",
    title: "Which source proves it?",
    desc: "Get exact citations",
  },
];

const ipTypes = [
  {
    icon: Description,
    title: "Patents",
    desc: "Section 3(p), 3(d)",
  },
  {
    icon: Public,
    title: "GI",
    desc: "Geographical Indications",
  },
  {
    icon: Shield,
    title: "Trademarks",
    desc: "Brand Protection",
  },
  {
    icon: MenuBook,
    title: "Copyright",
    desc: "Original Works",
  },
  {
    icon: Layers,
    title: "Designs",
    desc: "Packaging & Product",
  },
  {
    icon: Spa,
    title: "Plant Variety",
    desc: "PPVFRA",
  },
  {
    icon: Gavel,
    title: "Trade Secrets",
    desc: "Confidential Formulations",
  },
  {
    icon: Groups,
    title: "ABS",
    desc: "Benefit Sharing",
  },
];

const indiaLaws = [
  "Patents Act (+ 2024 Rules)",
  "GI Act, Trade Marks Act, Designs Act",
  "Copyright Act",
  "Plant Variety Protection (PPVFRA)",
  "Biological Diversity Act (2023 Amendment)",
  "Drugs & Cosmetics Act",
  "DMRA (Advertising)",
  "FSSAI Ayurveda-Aahar",
];

const internationalLaws = [
  "TRIPS Agreement",
  "Convention on Biological Diversity",
  "Nagoya Protocol",
  "WIPO GRATK Treaty (2024)",
  "PCT (Patent Cooperation Treaty)",
  "Madrid System (Trademarks)",
  "Hague System (Designs)",
  "Budapest Treaty",
];

const headingSx = {
  color: "#263b32",
  fontWeight: 800,
  textAlign: "center" as const,
  mb: 5,
  fontSize: { xs: "1.8rem", md: "2.5rem" },
};

const sectionSx = {
  py: { xs: 7, md: 10 },
};

export default function LandingContent() {
  return (
    <Box sx={{ bgcolor: "#faf8f1", overflow: "hidden" }}>
      {/* HERO SECTION */}

      <Box
        component="section"
        sx={{
          position: "relative",
          overflow: "hidden",
          color: "white",
          background: "linear-gradient(135deg, #354b40, #1d3028, #14241e)",
          py: { xs: 10, md: 14 },
        }}
      >
        <Box
          sx={{
            position: "absolute",
            width: 330,
            height: 330,
            borderRadius: "50%",
            bgcolor: "#d88921",
            opacity: 0.12,
            filter: "blur(75px)",
            top: -100,
            left: -90,
          }}
        />

        <Box
          sx={{
            position: "absolute",
            width: 420,
            height: 420,
            borderRadius: "50%",
            bgcolor: "#4c8063",
            opacity: 0.2,
            filter: "blur(90px)",
            bottom: -180,
            right: -100,
          }}
        />

        <Container maxWidth="xl" sx={{ position: "relative", zIndex: 1 }}>
          <Stack
            spacing={3}
            sx={{
              alignItems: "center",
              textAlign: "center",
              maxWidth: 900,
              mx: "auto",
            }}
          >
            <Typography
              component="h1"
              sx={{
                fontSize: {
                  xs: "2.5rem",
                  sm: "3.4rem",
                  md: "4.4rem",
                },
                lineHeight: 1.12,
                letterSpacing: "-.035em",
                fontWeight: 800,
                maxWidth: 850,
              }}
            >
              Navigate Ayurveda IP with Confidence
            </Typography>

            <Typography
              sx={{
                color: "#d5dfd8",
                fontSize: {
                  xs: "1.05rem",
                  md: "1.25rem",
                },
                lineHeight: 1.8,
                maxWidth: 760,
              }}
            >
              Source-cited guidance across patents, trademarks, geographical
              indications, ABS compliance, and regulatory frameworks — for India
              and international regimes.
            </Typography>

            <Chip
              icon={<Memory sx={{ color: "inherit !important" }} />}
              label="Powered by NVIDIA Nemotron 3 Ultra 550B"
              sx={{
                color: "#e4d5ff",
                bgcolor: "rgba(126,87,194,.2)",
                border: "1px solid rgba(179,151,235,.35)",
                fontWeight: 600,
                px: 1,
                py: 2.4,
              }}
            />

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              sx={{
                pt: 2,
                width: { xs: "100%", sm: "auto" },
                justifyContent: "center",
              }}
            >
              <Button
                component="a"
                href="/chat"
                variant="contained"
                size="large"
                startIcon={<ChatBubbleOutlineOutlined />}
                endIcon={<ArrowForward />}
                sx={{
                  px: 3.5,
                  py: 1.7,
                  borderRadius: 3,
                  fontWeight: 700,
                  textTransform: "none",
                  bgcolor: "#d88921",
                  "&:hover": {
                    bgcolor: "#bd7418",
                  },
                }}
              >
                Ask IP Assistant
              </Button>

              <Button
                component="a"
                href="/classify"
                variant="outlined"
                size="large"
                startIcon={<Layers />}
                sx={{
                  px: 3.5,
                  py: 1.7,
                  borderRadius: 3,
                  borderColor: "rgba(255,255,255,.45)",
                  color: "white",
                  fontWeight: 700,
                  textTransform: "none",
                  bgcolor: "rgba(255,255,255,.07)",
                  "&:hover": {
                    borderColor: "white",
                    bgcolor: "rgba(255,255,255,.14)",
                  },
                }}
              >
                Classify Your Product
              </Button>
            </Stack>
          </Stack>
        </Container>
      </Box>

      {/* DISCLAIMER */}

      <Container maxWidth="xl" sx={{ py: 2 }}>
        <Alert
          severity="warning"
          sx={{
            borderRadius: 2,
            bgcolor: "#fff4df",
            color: "#75470e",
            border: "1px solid #f0d5a6",
          }}
        >
          <Box component="span" sx={{ fontWeight: 800 }}>
            Important:{" "}
          </Box>
          This tool provides informational guidance only, NOT legal advice.
          Always consult a qualified IP attorney for specific legal advice.
        </Alert>
      </Container>

      {/* WORKFLOW SECTION */}

      <Box component="section" sx={{ ...sectionSx, bgcolor: "#f2f1e9" }}>
        <Container maxWidth="xl">
          <Typography component="h2" sx={headingSx}>
            Your IP Journey, Step by Step
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "repeat(5, minmax(0, 1fr))",
              },
              gap: 3,
            }}
          >
            {workflow.map((item) => (
              <Stack
                key={item.step}
                direction={{ xs: "row", md: "column" }}
                spacing={2}
                sx={{
                  alignItems: "center",
                  textAlign: { xs: "left", md: "center" },
                }}
              >
                <Box
                  sx={{
                    width: 58,
                    height: 58,
                    flexShrink: 0,
                    borderRadius: "50%",
                    display: "grid",
                    placeItems: "center",
                    color: "white",
                    fontSize: "1.25rem",
                    fontWeight: 800,
                    background: "linear-gradient(135deg, #e6a13c, #c87919)",
                    boxShadow: "0 7px 18px rgba(185,117,24,.25)",
                  }}
                >
                  {item.step}
                </Box>

                <Box>
                  <Typography
                    sx={{
                      color: "#263b32",
                      fontWeight: 750,
                    }}
                  >
                    {item.title}
                  </Typography>

                  <Typography
                    sx={{
                      color: "#69766f",
                      fontSize: ".88rem",
                      mt: 0.6,
                      lineHeight: 1.6,
                    }}
                  >
                    {item.desc}
                  </Typography>
                </Box>
              </Stack>
            ))}
          </Box>
        </Container>
      </Box>

      {/* FEATURES SECTION */}

      <Box component="section" sx={{ ...sectionSx, bgcolor: "white" }}>
        <Container maxWidth="xl">
          <Typography component="h2" sx={headingSx}>
            Comprehensive IP Intelligence
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                lg: "repeat(3, 1fr)",
              },
              gap: 3,
            }}
          >
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <Card
                  key={index}
                  elevation={0}
                  sx={{
                    height: "100%",
                    border: "1px solid #e4e8e3",
                    borderRadius: 4,
                    transition: "all .25s ease",
                    "&:hover": {
                      transform: "translateY(-5px)",
                      boxShadow: "0 14px 34px rgba(35,55,44,.1)",
                      borderColor: "#e6bd7d",
                    },
                  }}
                >
                  <CardContent sx={{ p: 3.2 }}>
                    <Box
                      sx={{
                        width: 54,
                        height: 54,
                        borderRadius: 3,
                        display: "grid",
                        placeItems: "center",
                        color: "white",
                        bgcolor: feature.color,
                      }}
                    >
                      <Icon sx={{ fontSize: 29 }} />
                    </Box>

                    <Typography
                      sx={{
                        mt: 2.2,
                        color: "#263b32",
                        fontSize: "1.12rem",
                        fontWeight: 750,
                      }}
                    >
                      {feature.title}
                    </Typography>

                    <Typography
                      sx={{
                        mt: 1,
                        color: "#69766f",
                        lineHeight: 1.75,
                        fontSize: ".94rem",
                      }}
                    >
                      {feature.desc}
                    </Typography>
                  </CardContent>
                </Card>
              );
            })}
          </Box>
        </Container>
      </Box>

      {/* IP TYPES SECTION */}

      <Box
        component="section"
        sx={{
          ...sectionSx,
          background: "linear-gradient(135deg, #f1f0e8, #faf8f1)",
        }}
      >
        <Container maxWidth="xl">
          <Typography component="h2" sx={headingSx}>
            All IP Types Covered
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, minmax(0, 1fr))",
                sm: "repeat(4, 1fr)",
              },
              gap: 2,
            }}
          >
            {ipTypes.map((ip) => {
              const Icon = ip.icon;

              return (
                <Card
                  key={ip.title}
                  elevation={0}
                  sx={{
                    textAlign: "center",
                    border: "1px solid #e3e5dc",
                    borderRadius: 3,
                    transition: "all .2s ease",
                    "&:hover": {
                      borderColor: "#dca24d",
                      transform: "translateY(-3px)",
                      boxShadow: "0 9px 24px rgba(35,55,44,.08)",
                    },
                  }}
                >
                  <CardContent sx={{ p: { xs: 2, md: 2.7 } }}>
                    <Icon
                      sx={{
                        color: "#bd791e",
                        fontSize: 34,
                      }}
                    />

                    <Typography
                      sx={{
                        mt: 1,
                        color: "#263b32",
                        fontWeight: 750,
                      }}
                    >
                      {ip.title}
                    </Typography>

                    <Typography
                      sx={{
                        mt: 0.5,
                        color: "#758078",
                        fontSize: ".78rem",
                      }}
                    >
                      {ip.desc}
                    </Typography>
                  </CardContent>
                </Card>
              );
            })}
          </Box>
        </Container>
      </Box>

      {/* JURISDICTION SECTION */}

      <Box component="section" sx={{ ...sectionSx, bgcolor: "white" }}>
        <Container maxWidth="xl">
          <Typography component="h2" sx={headingSx}>
            Two Jurisdictions, Clearly Separated
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "repeat(2, minmax(0, 1fr))",
              },
              gap: 3,
            }}
          >
            {/* INDIA */}

            <Paper
              elevation={0}
              sx={{
                p: { xs: 3, md: 4 },
                borderRadius: 4,
                border: "1px solid #efd9b6",
                background: "linear-gradient(135deg, #fff8ec, #fff0d7)",
              }}
            >
              <Typography sx={{ fontSize: "2.5rem", mb: 1 }}>🇮🇳</Typography>

              <Typography
                component="h3"
                sx={{
                  color: "#263b32",
                  fontSize: "1.7rem",
                  fontWeight: 800,
                  mb: 2,
                }}
              >
                India
              </Typography>

              <Stack spacing={1.35}>
                {indiaLaws.map((law) => (
                  <Stack
                    key={law}
                    direction="row"
                    spacing={1.2}
                    sx={{ alignItems: "flex-start" }}
                  >
                    <CheckCircle
                      sx={{
                        color: "#bd791e",
                        fontSize: 19,
                        mt: "2px",
                      }}
                    />

                    <Typography
                      sx={{
                        color: "#48574e",
                        fontSize: ".92rem",
                        lineHeight: 1.55,
                      }}
                    >
                      {law}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Paper>

            {/* INTERNATIONAL */}

            <Paper
              elevation={0}
              sx={{
                p: { xs: 3, md: 4 },
                borderRadius: 4,
                border: "1px solid #cbdced",
                background: "linear-gradient(135deg, #f1f7fd, #e6f0fa)",
              }}
            >
              <Typography sx={{ fontSize: "2.5rem", mb: 1 }}>🌎</Typography>

              <Typography
                component="h3"
                sx={{
                  color: "#263b32",
                  fontSize: "1.7rem",
                  fontWeight: 800,
                  mb: 2,
                }}
              >
                International
              </Typography>

              <Stack spacing={1.35}>
                {internationalLaws.map((law) => (
                  <Stack
                    key={law}
                    direction="row"
                    spacing={1.2}
                    sx={{ alignItems: "flex-start" }}
                  >
                    <CheckCircle
                      sx={{
                        color: "#2876b8",
                        fontSize: 19,
                        mt: "2px",
                      }}
                    />

                    <Typography
                      sx={{
                        color: "#485b6d",
                        fontSize: ".92rem",
                        lineHeight: 1.55,
                      }}
                    >
                      {law}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Paper>
          </Box>
        </Container>
      </Box>

      {/* FINAL CTA SECTION */}

      <Box
        component="section"
        sx={{
          py: { xs: 8, md: 11 },
          px: 2,
          color: "white",
          textAlign: "center",
          background: "linear-gradient(135deg, #354b40, #1d3028)",
        }}
      >
        <Container maxWidth="md">
          <VerifiedUser
            sx={{
              fontSize: 42,
              color: "#e5a342",
              mb: 2,
            }}
          />

          <Typography
            component="h2"
            sx={{
              fontSize: {
                xs: "1.9rem",
                md: "2.7rem",
              },
              fontWeight: 800,
              lineHeight: 1.2,
            }}
          >
            Ready to protect your Ayurvedic innovation?
          </Typography>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{
              mt: 4,
              justifyContent: "center",
            }}
          >
            <Button
              component="a"
              href="/classify"
              variant="contained"
              startIcon={<Layers />}
              sx={{
                px: 3.5,
                py: 1.6,
                borderRadius: 3,
                bgcolor: "#d88921",
                color: "white",
                fontWeight: 700,
                textTransform: "none",
                "&:hover": {
                  bgcolor: "#bd7418",
                },
              }}
            >
              Classify Your Product
            </Button>

            <Button
              component="a"
              href="/chat"
              variant="outlined"
              startIcon={<ChatBubbleOutlineOutlined />}
              sx={{
                px: 3.5,
                py: 1.6,
                borderRadius: 3,
                borderColor: "rgba(255,255,255,.5)",
                color: "white",
                fontWeight: 700,
                textTransform: "none",
                "&:hover": {
                  borderColor: "white",
                  bgcolor: "rgba(255,255,255,.1)",
                },
              }}
            >
              Ask IP Assistant
            </Button>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
