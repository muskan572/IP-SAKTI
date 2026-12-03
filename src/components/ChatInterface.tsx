import { useState, useRef, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { getToken, authFetch } from "../lib/auth";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Container,
  Divider,
  FormControl,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import {
  SendRounded,
  SmartToy,
  AccountCircle,
  AutoAwesome,
  NorthEast,
  Psychology,
  ExpandMore,
  ExpandLess,
  Storage,
  Public,
  Translate,
  Layers,
  ShieldOutlined,
} from "@mui/icons-material";

import JurisdictionToggle from "./JurisdictionToggle";

import ConfidenceIndicator from "./ConfidenceIndicator";

import CitationCard from "./CitationCard";

import VoiceInput, { SpeakButton } from "./VoiceInput";

import { useLanguage } from "./LanguageContext";
import { useTranslation } from "../lib/translation";
import type { Language } from "../lib/i18n";

interface Citation {
  citation: string;

  title: string;

  sourceUrl: string | null;

  relevance: string;
}

interface AgentTrace {
  name: string;

  confidence: number;

  uncertainties: string[];
}

interface ConfidenceBreakdown {
  retrievalRelevance: number;

  sourceAuthority: number;

  citationCoverage: number;

  currentVersionStatus: number;

  evidenceAgreement: number;

  jurisdictionMatch: number;
}

interface Message {
  role: "user" | "assistant";

  content: string;

  citations?: Citation[];

  confidence?: number;

  confidenceBreakdown?: ConfidenceBreakdown;

  jurisdiction?: string;

  suggestEscalation?: boolean;

  escalationReason?: string;

  contradictions?: string[];

  reasoning?: string;

  model?: string;

  retrievedDocs?: number;

  agentTrace?: AgentTrace[];

  uncertainties?: string[];
}

const languageOptions: { code: Language; name: string }[] = [
  { code: "en", name: "English" },

  { code: "hi", name: "हिन्दी" },

  { code: "ta", name: "தமிழ்" },

  { code: "te", name: "తెలుగు" },

  { code: "bn", name: "বাংলা" },

  { code: "mr", name: "मराठी" },
];

const suggestedQuestions = [
  "Can I patent a classical Ayurvedic formulation like Triphala?",

  "What are the ABS requirements for using Ashwagandha commercially?",

  "How do I register a trademark for my Ayurvedic brand?",

  "What is the TKDL and how does it prevent bio-piracy?",

  "What is the difference between Section 3(p) and Section 3(d)?",

  "How can I file a patent internationally through PCT?",

  "What are FSSAI Ayurveda-Aahar regulations?",

  "What does the 2024 WIPO GRATK Treaty mean for Ayurveda?",

  "How do I export Ayurvedic products to the EU?",

  "What GI protection is available for medicinal plants?",
];

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);

  const [input, setInput] = useState("");

  const [loading, setLoading] = useState(false);

  const [jurisdiction, setJurisdiction] = useState("india");

  const [expandedSection, setExpandedSection] = useState<
    Record<string, boolean>
  >({});

  const [searchParams] = useSearchParams();
  const urlConvId = searchParams.get("conversationId");
  const [sessionId, setSessionId] = useState(() => `chat_${Date.now()}`);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { language, setLanguage } = useLanguage();
  const translate = useTranslation();
  const t = (key: string) => translate(key, language);

  useEffect(() => {
    if (urlConvId) {
      authFetch(`/api/auth/conversations/${urlConvId}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.conversation && Array.isArray(data.messages)) {
            if (data.conversation.sessionId) {
              setSessionId(data.conversation.sessionId);
            }
            if (data.conversation.jurisdiction) {
              setJurisdiction(data.conversation.jurisdiction);
            }
            setMessages(
              data.messages.map((m: any) => ({
                role: m.role,
                content: m.content,
                citations: m.citations,
                confidence: m.confidence,
                agentTrace: m.agentTrace,
              }))
            );
          }
        })
        .catch((err) => console.error("Failed to load conversation:", err));
    }
  }, [urlConvId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const toggleSection = (key: string) => {
    setExpandedSection((previous) => ({
      ...previous,

      [key]: !previous[key],
    }));
  };

  // Send user query to the existing chat API

  const sendMessage = async (query: string) => {
    if (!query.trim() || loading) return;

    const userMessage: Message = {
      role: "user",

      content: query.trim(),
    };

    setMessages((previous) => [...previous, userMessage]);

    setInput("");

    setLoading(true);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      const token = getToken();
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await fetch("/api/chat", {
        method: "POST",
        headers,
        body: JSON.stringify({
          query: query.trim(),
          jurisdiction,
          sessionId,
          language,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to process your query.");
      }

      let content =
        data.answer || data.error || "Unable to process your query.";

      if (data.error && data.hint) {
        content = `⚠️ \*\*Error:\*\* ${data.error}\n\n\*\*Hint:\*\* ${data.hint}${
          data.details ? `\n\n\*\*Details:\*\* ${data.details}` : ""
        }`;
      }

      const assistantMessage: Message = {
        role: "assistant",

        content,

        citations: data.citations,

        confidence: data.confidence,

        confidenceBreakdown: data.confidenceBreakdown,

        jurisdiction: data.jurisdiction,

        suggestEscalation: data.suggestEscalation,

        escalationReason: data.escalationReason,

        reasoning: data.reasoning,

        model: data.model,

        retrievedDocs: data.retrievedDocs,

        agentTrace: data.agentTrace,

        uncertainties: data.uncertainties,

        contradictions: data.contradictions,
      };

      setMessages((previous) => [...previous, assistantMessage]);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown connection error.";

      setMessages((previous) => [
        ...previous,

        {
          role: "assistant",

          content: `⚠️ \*\*Connection Error\*\*\n\n${errorMessage}\n\nPlease check that your backend server and API endpoint are running.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Render bold text inside a response line

  const inlineFormat = (text: string) => {
    return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
      part.startsWith("**") && part.endsWith("**") ? (
        <Box
          key={index}
          component="strong"
          sx={{ color: "#bd791e", fontWeight: 700 }}
        >
          {part.slice(2, -2)}
        </Box>
      ) : (
        <Box component="span" key={index}>
          {part}
        </Box>
      ),
    );
  };

  // Render formatted AI response

  const renderContent = (content: string) => {
    return content.split("\n").map((line, index) => {
      const trimmedLine = line.trim();

      if (!trimmedLine) {
        return <Box key={index} sx={{ height: 8 }} />;
      }

      if (trimmedLine.startsWith("### ")) {
        return (
          <Typography
            key={index}
            variant="subtitle1"
            sx={{ fontWeight: 800, color: "#263b32", mt: 2, mb: 0.5 }}
          >
            {trimmedLine.slice(4)}
          </Typography>
        );
      }

      if (trimmedLine.startsWith("## ")) {
        return (
          <Typography
            key={index}
            variant="h6"
            sx={{ fontWeight: 800, color: "#263b32", mt: 2, mb: 0.5 }}
          >
            {trimmedLine.slice(3)}
          </Typography>
        );
      }

      if (trimmedLine.startsWith("# ")) {
        return (
          <Typography
            key={index}
            variant="h5"
            sx={{ fontWeight: 800, color: "#263b32", mt: 2, mb: 0.5 }}
          >
            {trimmedLine.slice(2)}
          </Typography>
        );
      }

      if (trimmedLine.startsWith("⚠️")) {
        return (
          <Alert
            key={index}
            severity="warning"
            sx={{ my: 1, fontSize: "0.8rem", borderRadius: 2 }}
          >
            {trimmedLine}
          </Alert>
        );
      }

      if (trimmedLine.startsWith("- ") || trimmedLine.startsWith("• ")) {
        return (
          <Box
            key={index}
            component="li"
            sx={{
              ml: 2.5,

              mb: 0.5,

              fontSize: "0.875rem",

              lineHeight: 1.7,

              color: "#48574e",
            }}
          >
            {inlineFormat(trimmedLine.slice(2))}
          </Box>
        );
      }

      if (/^\d+\.\s/.test(trimmedLine)) {
        return (
          <Box
            key={index}
            component="li"
            sx={{
              ml: 2.5,

              mb: 0.5,

              fontSize: "0.875rem",

              lineHeight: 1.7,

              color: "#48574e",

              listStyleType: "decimal",
            }}
          >
            {inlineFormat(trimmedLine.replace(/^\d+\.\s/, ""))}
          </Box>
        );
      }

      if (trimmedLine.startsWith("📎")) {
        return (
          <Typography
            key={index}
            variant="caption"
            sx={{ display: "block", color: "#78847c", fontStyle: "italic" }}
          >
            {trimmedLine}
          </Typography>
        );
      }

      return (
        <Typography
          key={index}
          variant="body2"
          sx={{ lineHeight: 1.75, color: "#48574e", mb: 0.5 }}
        >
          {inlineFormat(trimmedLine)}
        </Typography>
      );
    });
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      {/* Chat Header */}

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{
          justifyContent: "space-between",

          alignItems: { xs: "flex-start", sm: "center" },

          mb: 3,
        }}
      >
        <Box>
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: "center", flexWrap: "wrap" }}
          >
            <AutoAwesome sx={{ color: "#d88921", fontSize: 27 }} />

            <Typography variant="h5" sx={{ fontWeight: 800, color: "#263b32" }}>
              IP Assistant
            </Typography>

            <Chip
              label="Multi-Agent RAG"
              size="small"
              sx={{
                color: "#6941a5",

                bgcolor: "#f1eafe",

                fontWeight: 700,
              }}
            />
          </Stack>

          <Typography
            variant="caption"
            sx={{ color: "#78847c", display: "block", mt: 0.5 }}
          >
            {t("chatSubtitle")}
          </Typography>
        </Box>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          sx={{
            alignItems: { xs: "flex-start", sm: "center" },

            width: { xs: "100%", sm: "auto" },
          }}
        >
          <JurisdictionToggle value={jurisdiction} onChange={setJurisdiction} />

          <FormControl size="small" sx={{ minWidth: 145 }}>
            <Select
              value={language}
              onChange={(event) => setLanguage(event.target.value as Language)}
              startAdornment={<Translate sx={{ color: "#78847c", mr: 1 }} />}
              sx={{
                bgcolor: "white",

                borderRadius: 2,

                fontSize: "0.85rem",
              }}
            >
              {languageOptions.map((item) => (
                <MenuItem key={item.code} value={item.code}>
                  {item.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </Stack>

      {/* Legal Disclaimer */}

      <Alert
        severity="warning"
        icon={<ShieldOutlined />}
        sx={{
          mb: 2,

          borderRadius: 3,

          bgcolor: "#fff4df",

          color: "#75470e",

          border: "1px solid #f0d5a6",

          fontSize: "0.8rem",

          alignItems: "center",
        }}
      >
        <strong>Legal Disclaimer:</strong> This tool provides informational
        guidance only, NOT legal advice. Answers are grounded in retrieved
        sources but may contain errors. Always consult a qualified IP attorney.
        Compliant with DPDPA 2023.
      </Alert>

      {/* Jurisdiction and Architecture Indicators */}

      <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", mb: 2 }}>
        <Chip
          size="small"
          icon={<Public />}
          label={
            jurisdiction === "india" ? "Indian Law" : "International Regimes"
          }
          sx={{
            bgcolor: jurisdiction === "india" ? "#fff0d7" : "#e8f2fc",

            color: jurisdiction === "india" ? "#a76513" : "#2876b8",

            fontWeight: 600,
          }}
        />

        <Chip
          size="small"
          icon={<Layers />}
          label={t("multiAgentPipeline")}
          sx={{
            bgcolor: "#f1eafe",

            color: "#7850a8",

            fontWeight: 600,
          }}
        />
      </Stack>

      {/* Chat Messages Area */}

      <Paper
        elevation={0}
        sx={{
          border: "1px solid #e4e8e3",

          borderRadius: 4,

          minHeight: 400,

          maxHeight: 600,

          overflowY: "auto",

          bgcolor: "white",

          mb: 2,
        }}
      >
        {messages.length === 0 ? (
          <Box sx={{ p: { xs: 3, md: 5 }, textAlign: "center" }}>
            <Avatar
              sx={{
                width: 68,

                height: 68,

                mx: "auto",

                mb: 2,

                background: "linear-gradient(135deg, #d88921, #354b40)",
              }}
            >
              <SmartToy sx={{ fontSize: 36 }} />
            </Avatar>

            <Typography
              variant="h6"
              sx={{ fontWeight: 800, color: "#354b40", mb: 1 }}
            >
              IP-SAKTI Sahayak
            </Typography>

            <Typography
              variant="caption"
              sx={{
                display: "block",

                color: "#78847c",

                maxWidth: 620,

                mx: "auto",

                mb: 1,
              }}
            >
              Multi-agent RAG pipeline: Query Analyzer → IP Agent + Regulatory
              Agent + ABS Agent → Evidence Merger → Citation Validator →
              Grounded Answer
            </Typography>

            <Typography
              variant="caption"
              sx={{
                display: "block",

                color: "#78847c",

                maxWidth: 620,

                mx: "auto",

                mb: 3,
              }}
            >
              Hybrid search (trigram + keyword) over version-tracked legal
              corpus. Safe abstention on insufficient evidence.
            </Typography>

            <Box
              sx={{
                display: "grid",

                gridTemplateColumns: {
                  xs: "1fr",

                  sm: "repeat(2, minmax(0, 1fr))",
                },

                gap: 1.2,

                maxWidth: 750,

                mx: "auto",
              }}
            >
              {suggestedQuestions.slice(0, 8).map((question, index) => (
                <Button
                  key={index}
                  variant="outlined"
                  onClick={() => sendMessage(question)}
                  disabled={loading}
                  startIcon={<NorthEast />}
                  sx={{
                    justifyContent: "flex-start",

                    textAlign: "left",

                    textTransform: "none",

                    fontSize: "0.75rem",

                    lineHeight: 1.5,

                    color: "#59685f",

                    borderColor: "#e4e8e3",

                    bgcolor: "#faf8f1",

                    borderRadius: 2,

                    p: 1.5,

                    "&:hover": {
                      bgcolor: "#fff4e5",

                      color: "#a76513",

                      borderColor: "#d88921",
                    },
                  }}
                >
                  {question}
                </Button>
              ))}
            </Box>
          </Box>
        ) : (
          <Stack spacing={3} sx={{ p: { xs: 2, md: 3 } }}>
            {messages.map((msg, index) => (
              <Stack
                key={index}
                direction="row"
                spacing={1.5}
                sx={{
                  justifyContent:
                    msg.role === "user" ? "flex-end" : "flex-start",

                  alignItems: "flex-start",
                }}
              >
                {msg.role === "assistant" && (
                  <Avatar
                    sx={{
                      width: 34,

                      height: 34,

                      flexShrink: 0,

                      bgcolor: "#354b40",
                    }}
                  >
                    <SmartToy fontSize="small" />
                  </Avatar>
                )}

                <Box
                  sx={{
                    maxWidth: "85%",

                    minWidth: 0,

                    p: 2,

                    borderRadius: 3,

                    bgcolor: msg.role === "user" ? "#d88921" : "#f5f5ef",

                    color: msg.role === "user" ? "white" : "#48574e",

                    borderBottomRightRadius: msg.role === "user" ? 0.5 : 3,

                    borderBottomLeftRadius: msg.role === "assistant" ? 0.5 : 3,
                  }}
                >
                  {msg.role === "user" ? (
                    <Typography
                      variant="body2"
                      sx={{ color: "white", whiteSpace: "pre-wrap" }}
                    >
                      {msg.content}
                    </Typography>
                  ) : (
                    <Box>
                      {renderContent(msg.content)}

                      {/* Response Metadata */}

                      <Divider sx={{ my: 1.5, borderColor: "#e1e4dc" }} />

                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{ flexWrap: "wrap", alignItems: "center" }}
                      >
                        {msg.confidence !== undefined && (
                          <ConfidenceIndicator
                            score={msg.confidence}
                            breakdown={msg.confidenceBreakdown}
                          />
                        )}

                        <SpeakButton text={msg.content} language={language} />

                        {msg.model && (
                          <Chip
                            size="small"
                            icon={<Psychology />}
                            label={
                              msg.model.includes("multi-agent")
                                ? "Multi-Agent"
                                : msg.model.includes("nemotron")
                                  ? "Nemotron"
                                  : msg.model
                            }
                            sx={{
                              bgcolor: "#f1eafe",

                              color: "#7850a8",

                              fontSize: "0.7rem",
                            }}
                          />
                        )}

                        {msg.retrievedDocs !== undefined && (
                          <Chip
                            size="small"
                            icon={<Storage />}
                            label={`${msg.retrievedDocs} sources`}
                            sx={{
                              bgcolor: "#e9eee9",

                              color: "#59685f",

                              fontSize: "0.7rem",
                            }}
                          />
                        )}

                        {msg.jurisdiction && (
                          <Chip
                            size="small"
                            icon={<Public />}
                            label={
                              msg.jurisdiction === "india"
                                ? "Indian Law"
                                : "International"
                            }
                            sx={{
                              bgcolor:
                                msg.jurisdiction === "india"
                                  ? "#fff0d7"
                                  : "#e8f2fc",

                              color:
                                msg.jurisdiction === "india"
                                  ? "#a76513"
                                  : "#2876b8",

                              fontSize: "0.7rem",
                            }}
                          />
                        )}
                      </Stack>

                      {/* Contradictions */}

                      {msg.contradictions && msg.contradictions.length > 0 && (
                        <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
                          <Typography
                            variant="caption"
                            sx={{ fontWeight: 700 }}
                          >
                            {t("contradictions")}
                          </Typography>

                          {msg.contradictions.map((item, i) => (
                            <Typography
                              key={i}
                              variant="caption"
                              sx={{ display: "block" }}
                            >
                              ⚠️ {item}
                            </Typography>
                          ))}
                        </Alert>
                      )}

                      {/* Uncertainties */}

                      {msg.uncertainties && msg.uncertainties.length > 0 && (
                        <Alert
                          severity="warning"
                          sx={{ mt: 2, borderRadius: 2 }}
                        >
                          <Typography
                            variant="caption"
                            sx={{ fontWeight: 700 }}
                          >
                            {t("uncertainties")}
                          </Typography>

                          {msg.uncertainties.map((item) => (
                            <Typography
                              variant="caption"
                              sx={{ display: "block" }}
                            >
                              {item}
                            </Typography>
                          ))}
                        </Alert>
                      )}

                      {/* Agent Trace */}

                      {msg.agentTrace && msg.agentTrace.length > 0 && (
                        <Box sx={{ mt: 2 }}>
                          <Button
                            size="small"
                            startIcon={<Layers />}
                            endIcon={
                              expandedSection[`agents-${index}`] ? (
                                <ExpandLess />
                              ) : (
                                <ExpandMore />
                              )
                            }
                            onClick={() => toggleSection(`agents-${index}`)}
                            sx={{
                              textTransform: "none",

                              color: "#7850a8",

                              fontSize: "0.75rem",
                            }}
                          >
                            {expandedSection[`agents-${index}`]
                              ? "Hide"
                              : "Show"}{" "}
                            Agent Details ({msg.agentTrace.length} agents)
                          </Button>

                          <Collapse
                            in={Boolean(expandedSection[`agents-${index}`])}
                          >
                            <Stack spacing={1} sx={{ mt: 1 }}>
                              {msg.agentTrace.map((agent, agentIndex) => (
                                <Paper
                                  key={agentIndex}
                                  elevation={0}
                                  sx={{
                                    p: 1.5,

                                    bgcolor: "#f5efff",

                                    border: "1px solid #dfd0f3",

                                    borderRadius: 2,
                                  }}
                                >
                                  <Stack
                                    direction="row"
                                    spacing={1}
                                    sx={{
                                      justifyContent: "space-between",

                                      alignItems: "center",
                                    }}
                                  >
                                    <Typography
                                      variant="caption"
                                      sx={{
                                        fontWeight: 700,

                                        color: "#6941a5",
                                      }}
                                    >
                                      {agent.name}
                                    </Typography>

                                    <Chip
                                      size="small"
                                      label={`${agent.confidence}% confidence`}
                                      color={
                                        agent.confidence >= 70
                                          ? "success"
                                          : agent.confidence >= 40
                                            ? "warning"
                                            : "error"
                                      }
                                    />
                                  </Stack>

                                  {agent.uncertainties.map((item, i) => (
                                    <Typography
                                      key={i}
                                      variant="caption"
                                      sx={{
                                        display: "block",
                                        color: "#7850a8",
                                        mt: 0.5,
                                      }}
                                    >
                                      ⚠️ {item}
                                    </Typography>
                                  ))}
                                </Paper>
                              ))}
                            </Stack>
                          </Collapse>
                        </Box>
                      )}

                      {/* AI Reasoning */}

                      {msg.reasoning && (
                        <Box sx={{ mt: 1 }}>
                          <Button
                            size="small"
                            startIcon={<Psychology />}
                            endIcon={
                              expandedSection[`reasoning-${index}`] ? (
                                <ExpandLess />
                              ) : (
                                <ExpandMore />
                              )
                            }
                            onClick={() => toggleSection(`reasoning-${index}`)}
                            sx={{
                              textTransform: "none",

                              color: "#7850a8",

                              fontSize: "0.75rem",
                            }}
                          >
                            {expandedSection[`reasoning-${index}`]
                              ? "Hide"
                              : "Show"}{" "}
                            AI Reasoning
                          </Button>

                          <Collapse
                            in={Boolean(expandedSection[`reasoning-${index}`])}
                          >
                            <Paper
                              elevation={0}
                              sx={{
                                mt: 1,

                                p: 2,

                                bgcolor: "#f5efff",

                                border: "1px solid #dfd0f3",

                                borderRadius: 2,

                                maxHeight: 190,

                                overflowY: "auto",
                              }}
                            >
                              <Typography
                                variant="caption"
                                sx={{
                                  color: "#6941a5",

                                  whiteSpace: "pre-wrap",
                                }}
                              >
                                {msg.reasoning}
                              </Typography>
                            </Paper>
                          </Collapse>
                        </Box>
                      )}

                      {/* Citations */}

                      {msg.citations && msg.citations.length > 0 && (
                        <Box sx={{ mt: 2 }}>
                          <CitationCard citations={msg.citations} />
                        </Box>
                      )}

                      {/* Expert Escalation */}

                      {msg.suggestEscalation && (
                        <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
                          <Typography
                            variant="caption"
                            sx={{ display: "block" }}
                          >
                            {msg.escalationReason ||
                              "Consider consulting an expert."}
                          </Typography>

                          <Button
                            component="a"
                            href="/escalate"
                            size="small"
                            endIcon={<NorthEast />}
                            sx={{
                              mt: 1,

                              textTransform: "none",

                              color: "#b42318",
                            }}
                          >
                            {t("consultExpert")}
                          </Button>
                        </Alert>
                      )}
                    </Box>
                  )}
                </Box>

                {msg.role === "user" && (
                  <Avatar
                    sx={{
                      width: 34,

                      height: 34,

                      flexShrink: 0,

                      bgcolor: "#e5e8e2",

                      color: "#59685f",
                    }}
                  >
                    <AccountCircle />
                  </Avatar>
                )}
              </Stack>
            ))}

            {/* Loading Indicator */}

            {loading && (
              <Stack
                direction="row"
                spacing={1.5}
                sx={{ alignItems: "flex-start" }}
              >
                <Avatar sx={{ bgcolor: "#354b40", width: 34, height: 34 }}>
                  <SmartToy fontSize="small" />
                </Avatar>

                <Paper
                  elevation={0}
                  sx={{
                    p: 2,

                    bgcolor: "#f5f5ef",

                    borderRadius: 3,

                    borderBottomLeftRadius: 0.5,
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: "center" }}
                  >
                    <CircularProgress size={16} sx={{ color: "#d88921" }} />

                    <Typography variant="body2" color="text.secondary">
                      {t("searchingKB")}
                    </Typography>
                  </Stack>

                  <Typography
                    variant="caption"
                    sx={{ display: "block", color: "#78847c", mt: 1 }}
                  >
                    Query Analyzer → Hybrid Search → Specialized Agents →
                    Evidence Merger
                  </Typography>
                </Paper>
              </Stack>
            )}

            <Box ref={messagesEndRef} />
          </Stack>
        )}
      </Paper>

      {/* Message Input */}

      <Paper
        elevation={0}
        sx={{
          p: 1,

          border: "1px solid #e4e8e3",

          borderRadius: 3,

          bgcolor: "white",
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <VoiceInput
            onTranscript={(transcript) => {
              setInput(transcript);

              sendMessage(transcript);
            }}
            disabled={loading}
            language={language}
          />

          <TextField
            fullWidth
            size="medium"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();

                sendMessage(input);
              }
            }}
            placeholder={t("chatPlaceholder")}
            disabled={loading}
            slotProps={{ htmlInput: { "aria-label": "Ask IP Assistant" } }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 2.5,

                bgcolor: "#faf8f1",

                "& fieldset": {
                  borderColor: "#e4e8e3",
                },

                "&:hover fieldset": {
                  borderColor: "#d88921",
                },

                "&.Mui-focused fieldset": {
                  borderColor: "#d88921",
                },
              },
            }}
          />

          <Tooltip title="Send message">
            <span>
              <IconButton
                onClick={() => sendMessage(input)}
                disabled={loading || !input.trim()}
                sx={{
                  width: 48,

                  height: 48,

                  borderRadius: 2.5,

                  bgcolor: "#d88921",

                  color: "white",

                  "&:hover": {
                    bgcolor: "#bd7418",
                  },

                  "&.Mui-disabled": {
                    bgcolor: "#e9e9e4",

                    color: "#a5aaa4",
                  },
                }}
              >
                <SendRounded />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      </Paper>
    </Container>
  );
}
