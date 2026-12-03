import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Grid,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Paper,
  Rating,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
} from "@mui/material";
import {
  ChatRounded,
  CategoryRounded,
  ContactSupportRounded,
  FeedbackRounded,
  OpenInNew,
  LogoutRounded,
  CheckCircleRounded,
  RateReviewRounded,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { authFetch, clearSession, getUser } from "../lib/auth";

interface UserHistoryData {
  conversations: {
    id: number;
    sessionId: string;
    jurisdiction: string;
    language: string;
    updatedAt: string;
  }[];
  classifications: {
    id: number;
    productName: string | null;
    category: string | null;
    isFromAuthoritativeText?: boolean;
    hasNovelModification?: boolean;
    absRequired?: boolean;
    createdAt: string;
  }[];
  requests: {
    id: number;
    reason: string;
    userQuery: string;
    status: string;
    createdAt: string;
  }[];
  feedback: {
    id: number;
    rating: number;
    comment: string | null;
    page: string | null;
    status: string;
    createdAt: string;
  }[];
}

interface MessageItem {
  id: number;
  role: string;
  content: string;
  createdAt: string;
}

export default function UserDashboard() {
  const [data, setData] = useState<UserHistoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState(0);

  // Feedback form state
  const [rating, setRating] = useState<number | null>(5);
  const [feedbackPage, setFeedbackPage] = useState("general");
  const [comment, setComment] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackError, setFeedbackError] = useState("");

  // Conversation preview modal
  const [selectedConvId, setSelectedConvId] = useState<number | null>(null);
  const [previewMessages, setPreviewMessages] = useState<MessageItem[]>([]);
  const [loadingPreview, setLoadingPreview] = useState(false);

  const navigate = useNavigate();
  const user = getUser();

  const loadHistory = async () => {
    try {
      setLoading(true);
      const res = await authFetch("/api/auth/history");
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Could not load history");
      setData(d);
    } catch (e: any) {
      setError(e.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const openConversationPreview = async (id: number) => {
    setSelectedConvId(id);
    setLoadingPreview(true);
    try {
      const res = await authFetch(`/api/auth/conversations/${id}`);
      const d = await res.json();
      if (res.ok && Array.isArray(d.messages)) {
        setPreviewMessages(d.messages);
      } else {
        setPreviewMessages([]);
      }
    } catch (err) {
      console.error(err);
      setPreviewMessages([]);
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleSendFeedback = async () => {
    if (!rating) {
      setFeedbackError("Please select a rating.");
      return;
    }
    setSubmittingFeedback(true);
    setFeedbackMessage("");
    setFeedbackError("");

    try {
      const res = await authFetch("/api/auth/feedback", {
        method: "POST",
        body: JSON.stringify({
          rating,
          comment: comment.trim(),
          page: feedbackPage,
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Submission failed");
      setComment("");
      setFeedbackMessage("Thank you! Your feedback has been sent to our administration team for continuous improvement.");
      loadHistory();
    } catch (e: any) {
      setFeedbackError(e.message || "Could not submit feedback");
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "resolved":
        return "success";
      case "reviewed":
      case "contacted":
      case "in_review":
        return "info";
      default:
        return "warning";
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      {/* Top Header */}
      <Stack
        sx={{
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          gap: 2,
          mb: 4,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: "#354b40" }}>
            User Activity & History
          </Typography>
          <Typography sx={{ color: "text.secondary" }}>
            Welcome back, <strong>{user?.name || "User"}</strong> ({user?.email}).
            Your queries and activities are securely saved.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1.5}>
          <Button
            variant="contained"
            onClick={() => navigate("/chat")}
            sx={{ bgcolor: "#354b40", "&:hover": { bgcolor: "#24352d" } }}
          >
            Start New Query
          </Button>
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<LogoutRounded />}
            onClick={() => {
              clearSession();
              navigate("/login");
            }}
          >
            Sign out
          </Button>
        </Stack>
      </Stack>

      {error && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Stats Cards */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 3,
              border: "1px solid #e2e8f0",
              bgcolor: "#f8fafc",
            }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
              <ChatRounded sx={{ color: "#354b40", fontSize: 30 }} />
              <Box>
                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 600 }}>
                  CONVERSATIONS
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: "#354b40" }}>
                  {data?.conversations.length || 0}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 3,
              border: "1px solid #e2e8f0",
              bgcolor: "#f8fafc",
            }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
              <CategoryRounded sx={{ color: "#0284c7", fontSize: 30 }} />
              <Box>
                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 600 }}>
                  CLASSIFICATIONS
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: "#0284c7" }}>
                  {data?.classifications.length || 0}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 3,
              border: "1px solid #e2e8f0",
              bgcolor: "#f8fafc",
            }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
              <ContactSupportRounded sx={{ color: "#d97706", fontSize: 30 }} />
              <Box>
                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 600 }}>
                  CONSULTATIONS
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: "#d97706" }}>
                  {data?.requests.length || 0}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 3,
              border: "1px solid #e2e8f0",
              bgcolor: "#f8fafc",
            }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
              <FeedbackRounded sx={{ color: "#16a34a", fontSize: 30 }} />
              <Box>
                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 600 }}>
                  FEEDBACK SENT
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: "#16a34a" }}>
                  {data?.feedback?.length || 0}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(_e, v) => setActiveTab(v)}
          textColor="primary"
          indicatorColor="primary"
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab icon={<ChatRounded />} iconPosition="start" label={`Chat History (${data?.conversations.length || 0})`} />
          <Tab icon={<CategoryRounded />} iconPosition="start" label={`Classifications (${data?.classifications.length || 0})`} />
          <Tab icon={<ContactSupportRounded />} iconPosition="start" label={`Consultations (${data?.requests.length || 0})`} />
          <Tab icon={<RateReviewRounded />} iconPosition="start" label={`Feedback & Improvement (${data?.feedback?.length || 0})`} />
        </Tabs>
      </Box>

      {loading ? (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <CircularProgress sx={{ color: "#354b40" }} />
          <Typography sx={{ mt: 2, color: "text.secondary" }}>Loading your activity records...</Typography>
        </Box>
      ) : (
        <>
          {/* TAB 0: CHAT HISTORY */}
          {activeTab === 0 && (
            <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderRadius: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                  Your Saved Queries & Conversations
                </Typography>
                {data?.conversations.length ? (
                  <List disablePadding>
                    {data.conversations.map((c) => (
                      <ListItem
                        key={c.id}
                        divider
                        sx={{
                          py: 2,
                          flexDirection: { xs: "column", sm: "row" },
                          alignItems: { xs: "flex-start", sm: "center" },
                          justifyContent: "space-between",
                          gap: 1.5,
                        }}
                      >
                        <ListItemText
                          primary={
                            <Typography sx={{ fontWeight: 600, color: "#1e293b" }}>
                              Conversation #{c.id}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
                              Jurisdiction: <strong>{c.jurisdiction.toUpperCase()}</strong> • Language:{" "}
                              <strong>{c.language.toUpperCase()}</strong> • Last updated:{" "}
                              {new Date(c.updatedAt).toLocaleString()}
                            </Typography>
                          }
                        />
                        <Stack direction="row" spacing={1}>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => openConversationPreview(c.id)}
                          >
                            View Messages
                          </Button>
                          <Button
                            size="small"
                            variant="contained"
                            endIcon={<OpenInNew />}
                            onClick={() => navigate(`/chat?conversationId=${c.id}`)}
                            sx={{ bgcolor: "#354b40", "&:hover": { bgcolor: "#24352d" } }}
                          >
                            Continue in Chat
                          </Button>
                        </Stack>
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Box sx={{ textAlign: "center", py: 5 }}>
                    <Typography sx={{ color: "text.secondary", mb: 2 }}>
                      No saved chat conversations yet.
                    </Typography>
                    <Button
                      variant="contained"
                      onClick={() => navigate("/chat")}
                      sx={{ bgcolor: "#354b40" }}
                    >
                      Ask your first IP query
                    </Button>
                  </Box>
                )}
              </CardContent>
            </Card>
          )}

          {/* TAB 1: CLASSIFICATIONS */}
          {activeTab === 1 && (
            <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderRadius: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                  Your Product Classification History
                </Typography>
                {data?.classifications.length ? (
                  <List disablePadding>
                    {data.classifications.map((item) => (
                      <ListItem
                        key={item.id}
                        divider
                        sx={{
                          py: 2,
                          flexDirection: { xs: "column", sm: "row" },
                          alignItems: { xs: "flex-start", sm: "center" },
                          justifyContent: "space-between",
                          gap: 1.5,
                        }}
                      >
                        <ListItemText
                          primary={
                            <Typography sx={{ fontWeight: 600, color: "#1e293b" }}>
                              {item.productName || `Classification #${item.id}`}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
                              Category: <strong>{item.category || "General"}</strong> •{" "}
                              {item.absRequired ? "⚠️ ABS Clearance Required" : "✓ Standard Compliance"} •{" "}
                              Date: {new Date(item.createdAt).toLocaleDateString()}
                            </Typography>
                          }
                        />
                        <Chip
                          label={item.category || "Uncategorized"}
                          color="primary"
                          variant="outlined"
                          size="small"
                        />
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Box sx={{ textAlign: "center", py: 5 }}>
                    <Typography sx={{ color: "text.secondary", mb: 2 }}>
                      No product classifications performed yet.
                    </Typography>
                    <Button
                      variant="contained"
                      onClick={() => navigate("/classify")}
                      sx={{ bgcolor: "#354b40" }}
                    >
                      Classify an Ayurvedic Product
                    </Button>
                  </Box>
                )}
              </CardContent>
            </Card>
          )}

          {/* TAB 2: CONSULTATIONS */}
          {activeTab === 2 && (
            <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderRadius: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                  Your Consultation & Escalation Requests
                </Typography>
                {data?.requests.length ? (
                  <List disablePadding>
                    {data.requests.map((req) => (
                      <ListItem
                        key={req.id}
                        divider
                        sx={{
                          py: 2,
                          flexDirection: { xs: "column", sm: "row" },
                          alignItems: { xs: "flex-start", sm: "center" },
                          justifyContent: "space-between",
                          gap: 1.5,
                        }}
                      >
                        <ListItemText
                          primary={
                            <Typography sx={{ fontWeight: 600, color: "#1e293b" }}>
                              Request #{req.id}: {req.reason}
                            </Typography>
                          }
                          secondary={
                            <Box sx={{ mt: 0.5 }}>
                              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                                Query: {req.userQuery.length > 150 ? `${req.userQuery.substring(0, 150)}...` : req.userQuery}
                              </Typography>
                              <Typography variant="caption" sx={{ color: "text.disabled", display: "block", mt: 0.5 }}>
                                Submitted on {new Date(req.createdAt).toLocaleString()}
                              </Typography>
                            </Box>
                          }
                        />
                        <Chip
                          label={req.status.toUpperCase()}
                          color={getStatusColor(req.status)}
                          size="small"
                          sx={{ fontWeight: 600 }}
                        />
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Box sx={{ textAlign: "center", py: 5 }}>
                    <Typography sx={{ color: "text.secondary", mb: 2 }}>
                      No consultation requests submitted.
                    </Typography>
                    <Button
                      variant="contained"
                      onClick={() => navigate("/escalate")}
                      sx={{ bgcolor: "#354b40" }}
                    >
                      Request Expert Consultation
                    </Button>
                  </Box>
                )}
              </CardContent>
            </Card>
          )}

          {/* TAB 3: FEEDBACK & IMPROVEMENT */}
          {activeTab === 3 && (
            <Grid container spacing={3}>
              {/* Feedback Submission Form */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderRadius: 3, height: "100%" }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                      Submit Feedback to Administration
                    </Typography>
                    <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
                      Your feedback goes directly to our administrators to help improve the platform, legal knowledge base, and AI accuracy.
                    </Typography>

                    {feedbackMessage && (
                      <Alert severity="success" sx={{ mb: 2 }} icon={<CheckCircleRounded />}>
                        {feedbackMessage}
                      </Alert>
                    )}
                    {feedbackError && (
                      <Alert severity="error" sx={{ mb: 2 }}>
                        {feedbackError}
                      </Alert>
                    )}

                    <Stack spacing={2.5}>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: "#354b40" }}>
                          Overall Experience Rating:
                        </Typography>
                        <Rating
                          name="feedback-rating"
                          value={rating}
                          onChange={(_event, newValue) => setRating(newValue)}
                          size="large"
                        />
                      </Box>

                      <TextField
                        select
                        label="Platform Section / Feature"
                        value={feedbackPage}
                        onChange={(e) => setFeedbackPage(e.target.value)}
                        fullWidth
                        size="small"
                      >
                        <MenuItem value="general">General Platform Experience</MenuItem>
                        <MenuItem value="chat">IP Assistant (Chat)</MenuItem>
                        <MenuItem value="classify">Product Classification</MenuItem>
                        <MenuItem value="abs">ABS Compliance Checker</MenuItem>
                        <MenuItem value="tkdl">TKDL & Prior Art Search</MenuItem>
                        <MenuItem value="workspace">Client Workspace</MenuItem>
                      </TextField>

                      <TextField
                        label="Detailed Comments & Suggestions"
                        multiline
                        minRows={4}
                        placeholder="Tell us what worked well, what was unclear, or what features/legal updates you would like to see..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        fullWidth
                      />

                      <Button
                        variant="contained"
                        onClick={handleSendFeedback}
                        disabled={submittingFeedback}
                        sx={{
                          bgcolor: "#354b40",
                          "&:hover": { bgcolor: "#24352d" },
                          py: 1.2,
                          fontWeight: 600,
                        }}
                      >
                        {submittingFeedback ? "Submitting..." : "Send Feedback to Admin"}
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>

              {/* Submitted Feedback History */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderRadius: 3, height: "100%" }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                      My Previous Feedback
                    </Typography>
                    <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
                      Track the review status of the suggestions and feedback you provided.
                    </Typography>

                    {data?.feedback?.length ? (
                      <List disablePadding>
                        {data.feedback.map((fb) => (
                          <Paper
                            key={fb.id}
                            elevation={0}
                            sx={{
                              p: 2,
                              mb: 1.5,
                              borderRadius: 2,
                              border: "1px solid #f1f5f9",
                              bgcolor: "#f8fafc",
                            }}
                          >
                            <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                              <Rating value={fb.rating} readOnly size="small" />
                              <Chip
                                label={
                                  fb.status === "new"
                                    ? "Submitted"
                                    : fb.status === "reviewed"
                                    ? "Under Review"
                                    : "Resolved / Implemented"
                                }
                                color={getStatusColor(fb.status)}
                                size="small"
                                sx={{ fontWeight: 600, fontSize: "0.75rem" }}
                              />
                            </Stack>
                            <Typography variant="body2" sx={{ color: "#334155", mb: 1 }}>
                              {fb.comment || "No detailed comments provided."}
                            </Typography>
                            <Typography variant="caption" sx={{ color: "text.disabled" }}>
                              Feature: <strong>{fb.page || "General"}</strong> •{" "}
                              {new Date(fb.createdAt).toLocaleDateString()}
                            </Typography>
                          </Paper>
                        ))}
                      </List>
                    ) : (
                      <Box sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                        <Typography variant="body2">
                          You haven't submitted any feedback yet. Use the form to share your thoughts!
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </>
      )}

      {/* Conversation Preview Dialog */}
      <Dialog
        open={Boolean(selectedConvId)}
        onClose={() => setSelectedConvId(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700, color: "#354b40" }}>
          Conversation #{selectedConvId} - Query History
        </DialogTitle>
        <DialogContent dividers>
          {loadingPreview ? (
            <Box sx={{ textAlign: "center", py: 4 }}>
              <CircularProgress size={30} />
            </Box>
          ) : previewMessages.length ? (
            <Stack spacing={2}>
              {previewMessages.map((m, idx) => (
                <Paper
                  key={idx}
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    bgcolor: m.role === "user" ? "#eff6ff" : "#f8fafc",
                    border: "1px solid",
                    borderColor: m.role === "user" ? "#bfdbfe" : "#e2e8f0",
                    alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                    maxWidth: "85%",
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 700, color: "text.secondary", display: "block", mb: 0.5 }}>
                    {m.role === "user" ? "You (User)" : "IP-SAKTI Assistant"}
                  </Typography>
                  <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", color: "#1e293b" }}>
                    {m.content}
                  </Typography>
                </Paper>
              ))}
            </Stack>
          ) : (
            <Typography sx={{ color: "text.secondary", py: 2 }}>
              No messages found for this conversation.
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setSelectedConvId(null)}>Close</Button>
          <Button
            variant="contained"
            endIcon={<OpenInNew />}
            onClick={() => {
              const id = selectedConvId;
              setSelectedConvId(null);
              navigate(`/chat?conversationId=${id}`);
            }}
            sx={{ bgcolor: "#354b40" }}
          >
            Continue this chat
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
