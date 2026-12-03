import { useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Container,
  LinearProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import {
  ArrowBack,
  ArrowForward,
  CheckCircle,
  ExpandLess,
  ExpandMore,
  InfoOutlined,
  LocalFlorist,
  Gavel,
  Public,
  DescriptionOutlined,
  Psychology,
  WarningAmber,
} from "@mui/icons-material";
import { Link as RouterLink } from "react-router-dom";
import { useLanguage } from "./LanguageContext";
import { useTranslation } from "../lib/translation";

interface ABSResult {
  required: boolean;
  level: "high" | "medium" | "low" | "exempt";
  summary: string;
  steps: string[];
  applicableLaws: string[];
  forms: string[];
  exemptions: string[];
  internationalObligations: string[];
}

const absQuestions = [
  {
    id: "bio_resource",
    question:
      "Does your product or research use biological resources (plants, animals, microorganisms)?",
    options: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
    ],
  },
  {
    id: "source_country",
    question: "Are these biological resources sourced from India?",
    options: [
      { value: "india", label: "Yes, from India" },
      { value: "foreign", label: "No, from outside India" },
      { value: "both", label: "Both Indian and foreign sources" },
    ],
  },
  {
    id: "resource_type",
    question: "How are the biological resources obtained?",
    options: [
      { value: "wild", label: "Wild-harvested from natural habitats" },
      { value: "cultivated", label: "Cultivated / farmed" },
      { value: "both", label: "Both wild-harvested and cultivated" },
      { value: "purchased", label: "Purchased from market/supplier" },
    ],
  },
  {
    id: "tk_usage",
    question: "Does your product use or rely on traditional knowledge (TK)?",
    options: [
      { value: "codified", label: "Yes, codified TK from authoritative texts" },
      { value: "community", label: "Yes, community-held/oral TK" },
      { value: "no", label: "No traditional knowledge involved" },
    ],
  },
  {
    id: "purpose",
    question: "What is the purpose of using these biological resources?",
    options: [
      { value: "commercial", label: "Commercial manufacturing/sale" },
      { value: "research", label: "Research / academic study" },
      { value: "ip_filing", label: "Filing for IP rights (patent, etc.)" },
      { value: "personal", label: "Personal / domestic use" },
    ],
  },
  {
    id: "entity_type",
    question: "What type of entity are you?",
    options: [
      { value: "indian_practitioner", label: "Registered AYUSH practitioner" },
      { value: "indian_company", label: "Indian company / startup" },
      { value: "foreign", label: "Foreign entity" },
      { value: "individual", label: "Indian individual" },
    ],
  },
];

function computeABSResult(answers: Record<string, string>): ABSResult {
  const bioResource = answers.bio_resource;
  const sourceCountry = answers.source_country;
  const resourceType = answers.resource_type;
  const tkUsage = answers.tk_usage;
  const purpose = answers.purpose;
  const entityType = answers.entity_type;

  if (bioResource === "no") {
    return {
      required: false,
      level: "exempt",
      summary:
        "ABS compliance is NOT required as your product does not use biological resources.",
      steps: [],
      applicableLaws: [],
      forms: [],
      exemptions: [
        "No biological resources used — ABS framework does not apply.",
      ],
      internationalObligations: [],
    };
  }

  if (sourceCountry === "foreign") {
    return {
      required: false,
      level: "low",
      summary:
        "Indian ABS compliance is likely NOT required for resources sourced entirely outside India. However, you must comply with the ABS laws of the source country.",
      steps: [
        "Check ABS laws of the country from which biological resources are sourced",
        "Obtain Prior Informed Consent (PIC) from the source country if required",
        "Establish Mutually Agreed Terms (MAT) for benefit sharing",
        "Maintain documentation of resource provenance",
      ],
      applicableLaws: [
        "Convention on Biological Diversity, Article 15",
        "Nagoya Protocol, Articles 5-7",
        "Source country's national ABS legislation",
      ],
      forms: [],
      exemptions: [
        "Indian BD Act does not apply to resources sourced outside India",
      ],
      internationalObligations: [
        "Comply with Nagoya Protocol requirements of source country",
        "EU Regulation 511/2014 if exporting to EU",
        "Check user-country compliance obligations",
      ],
    };
  }

  if (
    entityType === "indian_practitioner" &&
    tkUsage === "codified" &&
    purpose !== "ip_filing"
  ) {
    return {
      required: false,
      level: "exempt",
      summary:
        "As a registered AYUSH practitioner using codified traditional knowledge, you are likely EXEMPT from ABS requirements under the 2023 BD Amendment.",
      steps: [
        "Ensure your AYUSH registration is current",
        "Verify your use is limited to codified TK from authoritative texts",
        "Maintain records of your practice and formulations",
      ],
      applicableLaws: [
        "Biological Diversity (Amendment) Act, 2023",
        "Biological Diversity Rules, 2024",
      ],
      forms: [],
      exemptions: [
        "Registered AYUSH practitioners using codified TK are exempted under 2023 Amendment",
        "Exemption applies for practice-related use, not for commercial manufacturing at industrial scale",
      ],
      internationalObligations: [],
    };
  }

  if (purpose === "personal") {
    return {
      required: false,
      level: "exempt",
      summary:
        "Personal/domestic use of biological resources is generally exempt from ABS requirements.",
      steps: ["Ensure use is genuinely for personal/domestic purposes"],
      applicableLaws: [
        "Biological Diversity Act, 2002, Section 7 read with exemptions",
      ],
      forms: [],
      exemptions: ["Personal/domestic use exemption under the BD Act"],
      internationalObligations: [],
    };
  }

  if (entityType === "foreign") {
    return {
      required: true,
      level: "high",
      summary:
        "As a foreign entity accessing Indian biological resources, you need PRIOR APPROVAL from the National Biodiversity Authority (NBA) before any access or use.",
      steps: [
        "Apply to the National Biodiversity Authority (NBA) for prior approval under Section 3",
        "Submit Form I with complete details of biological resources to be accessed",
        "Specify purpose of access and expected outcomes",
        "Propose benefit-sharing terms (monetary and/or non-monetary)",
        "Wait for NBA approval before commencing any access or use",
        "If filing for IP rights, obtain separate approval under Section 6(1)",
        "Execute Benefit Sharing Agreement with NBA",
        "Maintain detailed records and submit periodic reports",
      ],
      applicableLaws: [
        "Biological Diversity Act, 2002, Section 3",
        "Biological Diversity Act, 2002, Section 6(1)",
        "Biological Diversity (Amendment) Act, 2023",
        "Biological Diversity Rules, 2024, Rules 14-17",
      ],
      forms: [
        "Form I — Application for access to biological resources",
        "Form III — Application for IP right based on biological resources",
      ],
      exemptions: [],
      internationalObligations: [
        "CBD Article 15 — Prior Informed Consent",
        "Nagoya Protocol Articles 5-7 — ABS obligations",
        "WIPO GRATK Treaty (2024) — Disclosure requirements in patent applications",
      ],
    };
  }

  if (purpose === "ip_filing") {
    return {
      required: true,
      level: "high",
      summary:
        "Filing for IP rights based on Indian biological resources REQUIRES prior approval from the National Biodiversity Authority (NBA) under Section 6(1) of the BD Act.",
      steps: [
        "Apply to NBA for approval under Section 6(1) BEFORE filing any IP application",
        "Submit Form III with details of the biological resource and the IP right sought",
        "Provide details of how the biological resource was used in the invention",
        "Declare any associated traditional knowledge used",
        "Obtain NBA approval certificate",
        "Attach NBA approval to your IP application (patent, GI, etc.)",
        "Negotiate benefit-sharing terms as per BD Rules 2024",
      ],
      applicableLaws: [
        "Biological Diversity Act, 2002, Section 6(1)",
        "Biological Diversity (Amendment) Act, 2023",
        "Biological Diversity Rules, 2024",
        "Patents Act, 1970 (disclosure requirements)",
      ],
      forms: [
        "Form III — Application for prior approval for IP right",
        "Form I — If separate access approval is also needed",
      ],
      exemptions: [],
      internationalObligations: [
        "WIPO GRATK Treaty (2024) — Mandatory disclosure of genetic resource origin in patent applications",
        "Nagoya Protocol — Compliance requirements",
      ],
    };
  }

  if (resourceType === "cultivated" && tkUsage !== "community") {
    return {
      required: true,
      level: "medium",
      summary:
        "As an Indian entity using cultivated biological resources commercially, you need to file PRIOR INTIMATION with the State Biodiversity Board (SBB). The 2023 Amendment provides simplified procedures for cultivated resources.",
      steps: [
        "File prior intimation with the concerned State Biodiversity Board (SBB)",
        "Use the NBA/SBB digital portal for filing",
        "Submit self-declaration form for cultivated resources (simplified under 2024 Rules)",
        "Maintain records of resource sourcing (cultivation certificates, supplier details)",
        "Pay applicable benefit-sharing fees as per BD Rules 2024",
        "Renew intimation periodically as required",
      ],
      applicableLaws: [
        "Biological Diversity Act, 2002, Section 7",
        "Biological Diversity (Amendment) Act, 2023",
        "Biological Diversity Rules, 2024",
      ],
      forms: [
        "Prior Intimation Form to SBB",
        "Self-declaration for cultivated resources",
      ],
      exemptions: [
        "Simplified procedure for cultivated resources under 2023 Amendment",
        "Codified TK users may have reduced obligations",
      ],
      internationalObligations: [],
    };
  }

  return {
    required: true,
    level: "high",
    summary:
      "As an Indian entity using wild-harvested biological resources commercially, you must comply with ABS requirements including prior intimation to the State Biodiversity Board and benefit-sharing obligations.",
    steps: [
      "File prior intimation with the State Biodiversity Board (SBB) under Section 7",
      "Obtain any required collection permits for wild-harvested resources",
      "Document the exact biological resources and quantities accessed",
      "Declare any associated traditional knowledge used",
      "Establish benefit-sharing arrangement as per BD Rules 2024",
      "If community-held TK is involved, ensure Prior Informed Consent from the community",
      "If filing for IP rights, additionally obtain NBA approval under Section 6(1)",
      "Maintain detailed records for audit and compliance verification",
    ],
    applicableLaws: [
      "Biological Diversity Act, 2002, Sections 6, 7",
      "Biological Diversity (Amendment) Act, 2023",
      "Biological Diversity Rules, 2024, Rules 14-17",
      "Wildlife Protection Act, 1972 (if protected species involved)",
    ],
    forms: [
      "Prior Intimation Form to SBB",
      "Form I — Application for access (if applicable)",
      "Form III — If seeking IP rights",
    ],
    exemptions: [],
    internationalObligations: [
      "Nagoya Protocol compliance if exporting or collaborating internationally",
      "WIPO GRATK Treaty disclosure requirements for patent applications",
    ],
  };
}

const levelConfig = {
  high: { label: "High", color: "error" as const },
  medium: { label: "Medium", color: "warning" as const },
  low: { label: "Low", color: "info" as const },
  exempt: { label: "Exempt", color: "success" as const },
};

function ResultList({
  title,
  items,
  icon,
}: {
  title: string;
  items: string[];
  icon: React.ReactNode;
}) {
  if (!items.length) return null;

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
      <Stack direction="row" sx={{ spacing: 1, alignItems: "center", mb: 2 }}>
        {icon}
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {title}
        </Typography>
      </Stack>
      <Stack spacing={1.25}>
        {items.map((item, index) => (
          <Stack
            key={`${title}-${index}`}
            direction="row"
            sx={{ spacing: 1.5, alignItems: "flex-start" }}
          >
            <Chip
              size="small"
              label={index + 1}
              sx={{ minWidth: 28, fontWeight: 700 }}
              color="default"
            />
            <Typography variant="body2" sx={{ lineHeight: 1.7, pt: 0.25 }}>
              {item}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
}

export default function ABSComplianceChecker() {
  const { language: lang } = useLanguage();
  const translate = useTranslation();
  const t = (key: string) => translate(key, lang);

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ABSResult | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [aiReasoning, setAiReasoning] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [showReasoning, setShowReasoning] = useState(false);

  const currentQuestion = absQuestions[step];
  const isComplete = step >= absQuestions.length;

  const fetchAIAnalysis = async (
    ans: Record<string, string>,
    res: ABSResult,
  ) => {
    setAiLoading(true);
    try {
      const response = await fetch("/api/abs-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: ans,
          preliminaryResult: res,
          language: lang,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.analysis) setAiAnalysis(data.analysis);
        if (data.reasoning) setAiReasoning(data.reasoning);
      }
    } catch (error) {
      console.error("ABS AI analysis error:", error);
    } finally {
      setAiLoading(false);
    }
  };

  const handleAnswer = (value: string) => {
    if (!currentQuestion) return;

    const newAnswers = { ...answers, [currentQuestion.id]: value };
    setAnswers(newAnswers);

    if (currentQuestion.id === "bio_resource" && value === "no") {
      const nextResult = computeABSResult(newAnswers);
      setResult(nextResult);
      setStep(absQuestions.length);
      void fetchAIAnalysis(newAnswers, nextResult);
      return;
    }

    if (step < absQuestions.length - 1) {
      setStep((previous) => previous + 1);
    } else {
      const nextResult = computeABSResult(newAnswers);
      setResult(nextResult);
      setStep(absQuestions.length);
      void fetchAIAnalysis(newAnswers, nextResult);
    }
  };

  const startOver = () => {
    setStep(0);
    setAnswers({});
    setResult(null);
    setAiAnalysis(null);
    setAiReasoning(null);
    setAiLoading(false);
    setShowReasoning(false);
  };

  const level = result ? levelConfig[result.level] : null;

  if (isComplete && result) {
    return (
      <Container maxWidth="md" sx={{ py: { xs: 3, md: 5 } }}>
        <Stack spacing={3}>
          <Box sx={{ textAlign: "center" }}>
            <Avatar
              sx={{
                width: 68,
                height: 68,
                mx: "auto",
                mb: 2,
                bgcolor: result.required ? "error.main" : "success.main",
              }}
            >
              {result.required ? (
                <WarningAmber fontSize="large" />
              ) : (
                <CheckCircle fontSize="large" />
              )}
            </Avatar>
            <Typography variant="h4" sx={{ fontWeight: 800 }} gutterBottom>
              {t("absAssessment")}
            </Typography>
            <Chip
              color={level?.color ?? "default"}
              label={`${result.required ? "Compliance Required" : "Likely Exempt"} — ${level?.label} Priority`}
              sx={{ fontWeight: 700 }}
            />
          </Box>

          <Alert
            severity={result.required ? "warning" : "success"}
            sx={{ borderRadius: 3 }}
          >
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              {result.summary}
            </Typography>
          </Alert>

          <ResultList
            title="Steps to Follow"
            items={result.steps}
            icon={<ArrowForward color="primary" />}
          />
          <ResultList
            title="Applicable Laws & Rules"
            items={result.applicableLaws}
            icon={<Gavel color="primary" />}
          />
          <ResultList
            title="Required Forms"
            items={result.forms}
            icon={<DescriptionOutlined color="primary" />}
          />
          <ResultList
            title="Applicable Exemptions"
            items={result.exemptions}
            icon={<CheckCircle color="success" />}
          />
          <ResultList
            title="International Obligations"
            items={result.internationalObligations}
            icon={<Public color="info" />}
          />

          {(aiAnalysis || aiLoading) && (
            <Paper
              variant="outlined"
              sx={{
                p: { xs: 2, sm: 3 },
                borderRadius: 3,
                borderColor: "secondary.light",
                bgcolor: "action.hover",
              }}
            >
              <Stack
                direction="row"
                sx={{ alignItems: "center", spacing: 1, mb: 2 }}
              >
                <Psychology color="secondary" />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  AI Expert ABS Analysis
                </Typography>
                <Chip size="small" color="secondary" label="Nemotron 3 Ultra" />
              </Stack>
              {aiLoading && !aiAnalysis ? (
                <Stack
                  direction="row"
                  sx={{ spacing: 1.5, alignItems: "center" }}
                >
                  <CircularProgress size={18} />
                  <Typography variant="body2">
                    Generating expert ABS analysis...
                  </Typography>
                </Stack>
              ) : (
                <Typography
                  variant="body2"
                  sx={{ whiteSpace: "pre-line", lineHeight: 1.8 }}
                >
                  {aiAnalysis}
                </Typography>
              )}

              {aiReasoning && (
                <Box sx={{ mt: 2 }}>
                  <Button
                    size="small"
                    color="secondary"
                    endIcon={showReasoning ? <ExpandLess /> : <ExpandMore />}
                    onClick={() => setShowReasoning((previous) => !previous)}
                  >
                    {showReasoning ? "Hide" : "Show"} AI Reasoning
                  </Button>
                  <Collapse in={showReasoning}>
                    <Paper
                      variant="outlined"
                      sx={{ p: 2, mt: 1, maxHeight: 220, overflow: "auto" }}
                    >
                      <Typography
                        variant="body2"
                        sx={{ whiteSpace: "pre-wrap" }}
                      >
                        {aiReasoning}
                      </Typography>
                    </Paper>
                  </Collapse>
                </Box>
              )}
            </Paper>
          )}

          <Stack
            direction={{ xs: "column", sm: "row" }}
            sx={{ spacing: 2, justifyContent: "center" }}
          >
            <Button
              variant="outlined"
              onClick={startOver}
              startIcon={<ArrowBack />}
            >
              Start Over
            </Button>
            <Button
              component={RouterLink}
              to="/chat"
              variant="contained"
              endIcon={<ArrowForward />}
            >
              Ask IP Assistant
            </Button>
          </Stack>

          <Alert
            severity="info"
            icon={<InfoOutlined />}
            sx={{ borderRadius: 2 }}
          >
            This assessment is for informational purposes only. Consult a
            qualified legal professional for specific ABS compliance advice.
          </Alert>
        </Stack>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: { xs: 3, md: 5 } }}>
      <Stack spacing={3}>
        <Box sx={{ textAlign: "center" }}>
          <Avatar
            sx={{
              width: 68,
              height: 68,
              mx: "auto",
              mb: 2,
              bgcolor: "success.main",
            }}
          >
            <LocalFlorist fontSize="large" />
          </Avatar>
          <Typography variant="h4" sx={{ fontWeight: 800 }} gutterBottom>
            {t("absChecker")}
          </Typography>
          <Typography color="text.secondary">{t("absSubtitle")}</Typography>
        </Box>

        <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
          <Stack
            direction="row"
            sx={{ justifyContent: "space-between", mb: 1 }}
          >
            <Typography variant="caption" color="text.secondary">
              Question {step + 1} of {absQuestions.length}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {Math.round(((step + 1) / absQuestions.length) * 100)}%
            </Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={((step + 1) / absQuestions.length) * 100}
            sx={{ height: 8, borderRadius: 5 }}
          />
        </Paper>

        {currentQuestion && (
          <Paper
            variant="outlined"
            sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}
          >
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2.5 }}>
              {currentQuestion.question}
            </Typography>
            <Stack spacing={1.5}>
              {currentQuestion.options.map((option) => {
                const selected = answers[currentQuestion.id] === option.value;
                return (
                  <Button
                    key={option.value}
                    fullWidth
                    variant={selected ? "contained" : "outlined"}
                    color="primary"
                    onClick={() => handleAnswer(option.value)}
                    sx={{
                      justifyContent: "flex-start",
                      textAlign: "left",
                      py: 1.6,
                      px: 2,
                      borderWidth: selected ? 0 : 1.5,
                      whiteSpace: "normal",
                    }}
                    startIcon={selected ? <CheckCircle /> : <ArrowForward />}
                  >
                    {option.label}
                  </Button>
                );
              })}
            </Stack>
          </Paper>
        )}

        {step > 0 && (
          <Button
            variant="text"
            color="inherit"
            startIcon={<ArrowBack />}
            onClick={() => setStep((previous) => Math.max(0, previous - 1))}
            sx={{ alignSelf: "flex-start" }}
          >
            Go back
          </Button>
        )}

        <Alert severity="info" icon={<InfoOutlined />} sx={{ borderRadius: 2 }}>
          Based on the Biological Diversity Act, 2002 (as amended 2023) and the
          Biological Diversity Rules, 2024.
        </Alert>
      </Stack>
    </Container>
  );
}
