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
  MenuItem,
  Rating,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  Paper,
} from "@mui/material";
import {
  PeopleRounded,
  ChatRounded,
  ForumRounded,
  RateReviewRounded,
  SupportAgentRounded,
  LogoutRounded,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { authFetch, clearSession } from "../lib/auth";

type AdminData = {
  stats: {
    users: number;
    conversations: number;
    messages: number;
    feedback: number;
    escalations: number;
  };
  recentUsers: { id: number; name: string; email: string; createdAt: string }[];
  feedback: {
    id: number;
    userId: number;
    name: string | null;
    email: string | null;
    rating: number;
    comment: string | null;
    page?: string | null;
    status: string;
    createdAt: string;
  }[];
  recentConversations: {
    id: number;
    sessionId: string;
    name: string | null;
    email: string | null;
    updatedAt: string;
  }[];
  escalations: {
    id: number;
    reason: string;
    userQuery: string;
    status: string;
    contactEmail: string | null;
    createdAt: string;
  }[];
};

export default function AdminDashboard() {
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const navigate = useNavigate();

  const loadData = () => {
    authFetch("/api/auth/admin/overview")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Failed to load admin overview");
        setData(d);
      })
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    loadData();
  }, []);

  async function updateFeedback(id: number, status: string) {
    try {
      const r = await authFetch(`/api/auth/admin/feedback/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      if (!r.ok) {
        const d = await r.json();
        setError(d.error || "Update failed");
        return;
      }
      setSuccessMsg(`Feedback #${id} marked as ${status}`);
      setTimeout(() => setSuccessMsg(""), 3000);
      setData((old) =>
        old
          ? {
              ...old,
              feedback: old.feedback.map((f) => (f.id === id ? { ...f, status } : f)),
            }
          : old
      );
    } catch (e: any) {
      setError(e.message || "Failed to update feedback");
    }
  }

  async function updateEscalation(id: number, status: string) {
    try {
      const r = await authFetch(`/api/auth/admin/escalations/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      if (!r.ok) {
        const d = await r.json();
        setError(d.error || "Update failed");
        return;
      }
      setSuccessMsg(`Escalation #${id} status changed to ${status}`);
      setTimeout(() => setSuccessMsg(""), 3000);
      setData((old) =>
        old
          ? {
              ...old,
              escalations: old.escalations.map((e) => (e.id === id ? { ...e, status } : e)),
            }
          : old
      );
    } catch (e: any) {
      setError(e.message || "Failed to update escalation");
    }
  }

  const statIcons: Record<string, React.ReactNode> = {
    users: <PeopleRounded sx={{ color: "#2563eb", fontSize: 28 }} />,
    conversations: <ChatRounded sx={{ color: "#354b40", fontSize: 28 }} />,
    messages: <ForumRounded sx={{ color: "#7c3aed", fontSize: 28 }} />,
    feedback: <RateReviewRounded sx={{ color: "#16a34a", fontSize: 28 }} />,
    escalations: <SupportAgentRounded sx={{ color: "#ea580c", fontSize: 28 }} />,
  };

  return (
    <Container maxWidth="xl" sx={{ py: 5 }}>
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
            Administrator Control Center
          </Typography>
          <Typography sx={{ color: "text.secondary" }}>
            Real-time platform activity, user queries, escalations, and feedback management.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          color="inherit"
          startIcon={<LogoutRounded />}
          onClick={() => {
            clearSession();
            navigate("/admin-login");
          }}
        >
          Admin Sign out
        </Button>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      {successMsg && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccessMsg("")}>
          {successMsg}
        </Alert>
      )}

      {/* Metric Cards */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {Object.entries(data?.stats || {}).map(([label, value]) => (
          <Grid key={label} size={{ xs: 6, sm: 4, md: 2.4 }}>
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 3,
                border: "1px solid #e2e8f0",
                bgcolor: "#ffffff",
                boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
              }}
            >
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 1 }}>
                {statIcons[label] || null}
                <Typography variant="caption" sx={{ color: "text.secondary", textTransform: "uppercase", fontWeight: 700 }}>
                  {label}
                </Typography>
              </Stack>
              <Typography variant="h4" sx={{ fontWeight: 800, color: "#1e293b" }}>
                {value}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Main Sections */}
      <Grid container spacing={3}>
        {/* User Feedback Table */}
        <Grid size={{ xs: 12 }}>
          <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    User Feedback for Platform Improvement
                  </Typography>
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    Reviews and suggestions submitted by users to enhance knowledge accuracy and system features.
                  </Typography>
                </Box>
                <Chip label={`${data?.feedback.length || 0} Submissions`} color="success" size="small" />
              </Stack>

              {data?.feedback.length ? (
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#f8fafc" }}>
                      <TableCell sx={{ fontWeight: 700 }}>User</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Rating</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Section / Feature</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Comment / Suggestion</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Review Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.feedback.map((f) => (
                      <TableRow key={f.id} hover>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {f.name || `User #${f.userId}`}
                          </Typography>
                          <Typography variant="caption" sx={{ color: "text.secondary" }}>
                            {f.email || "No email"}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Rating value={f.rating} readOnly size="small" />
                        </TableCell>
                        <TableCell>
                          <Chip label={f.page || "general"} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell sx={{ maxWidth: 350 }}>
                          <Typography variant="body2">
                            {f.comment || <em style={{ color: "#94a3b8" }}>No text provided</em>}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption" sx={{ color: "text.secondary" }}>
                            {new Date(f.createdAt).toLocaleDateString()}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Select
                            size="small"
                            value={f.status}
                            onChange={(e) => updateFeedback(f.id, e.target.value)}
                            sx={{ minWidth: 120, fontSize: "0.85rem" }}
                          >
                            <MenuItem value="new">New</MenuItem>
                            <MenuItem value="reviewed">Reviewed</MenuItem>
                            <MenuItem value="resolved">Resolved</MenuItem>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <Typography sx={{ color: "text.secondary", py: 3, textAlign: "center" }}>
                  No feedback received yet.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Conversations */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderRadius: 3, height: "100%" }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                User Queries & Conversations
              </Typography>
              <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
                Recent multi-agent IP consultation sessions performed across the system.
              </Typography>

              {data?.recentConversations.length ? (
                <Stack spacing={1.5}>
                  {data.recentConversations.map((c) => (
                    <Paper
                      key={c.id}
                      elevation={0}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        border: "1px solid #f1f5f9",
                        bgcolor: "#f8fafc",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          Conversation #{c.id}
                        </Typography>
                        <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                          User: {c.name || "Anonymous / Unlinked"} ({c.email || c.sessionId})
                        </Typography>
                        <Typography variant="caption" sx={{ color: "text.disabled" }}>
                          {new Date(c.updatedAt).toLocaleString()}
                        </Typography>
                      </Box>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => navigate(`/admin/conversations/${c.id}`)}
                      >
                        Inspect
                      </Button>
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <Typography sx={{ color: "text.secondary", py: 2 }}>
                  No conversations logged yet.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Registered Users */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderRadius: 3, height: "100%" }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                Registered Platform Users
              </Typography>
              <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
                Active user accounts registered via Email and Google OAuth.
              </Typography>

              {data?.recentUsers.length ? (
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#f8fafc" }}>
                      <TableCell sx={{ fontWeight: 700 }}>User Name</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Email Address</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Registered</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.recentUsers.map((u) => (
                      <TableRow key={u.id} hover>
                        <TableCell sx={{ fontWeight: 600 }}>{u.name}</TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>{new Date(u.createdAt).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <Typography sx={{ color: "text.secondary", py: 2 }}>
                  No registered users yet.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Escalations & Consultations */}
        <Grid size={{ xs: 12 }}>
          <Card elevation={0} sx={{ border: "1px solid #e2e8f0", borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                Consultation & Legal Escalation Requests
              </Typography>
              <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
                Queries flagged as high uncertainty or submitted by users requesting direct IP facilitator intervention.
              </Typography>

              {data?.escalations.length ? (
                <Stack spacing={2}>
                  {data.escalations.map((e) => (
                    <Paper
                      key={e.id}
                      elevation={0}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        border: "1px solid #e2e8f0",
                        bgcolor: "#ffffff",
                      }}
                    >
                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        sx={{ justifyContent: "space-between", alignItems: { xs: "flex-start", sm: "center" }, gap: 1, mb: 1 }}
                      >
                        <Typography sx={{ fontWeight: 700, color: "#1e293b" }}>
                          Request #{e.id}: {e.reason}
                        </Typography>
                        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                          <Typography variant="caption" sx={{ color: "text.secondary" }}>
                            Status:
                          </Typography>
                          <Select
                            size="small"
                            value={e.status}
                            onChange={(ev) => updateEscalation(e.id, ev.target.value)}
                            sx={{ minWidth: 130, fontSize: "0.85rem" }}
                          >
                            <MenuItem value="pending">Pending</MenuItem>
                            <MenuItem value="in_review">In Review</MenuItem>
                            <MenuItem value="contacted">Contacted</MenuItem>
                            <MenuItem value="resolved">Resolved</MenuItem>
                          </Select>
                        </Stack>
                      </Stack>
                      <Typography variant="body2" sx={{ color: "#334155", mb: 1 }}>
                        <strong>User Query:</strong> {e.userQuery}
                      </Typography>
                      <Typography variant="caption" sx={{ color: "text.secondary" }}>
                        Contact: <strong>{e.contactEmail || "No email provided"}</strong> • Date:{" "}
                        {new Date(e.createdAt).toLocaleString()}
                      </Typography>
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <Typography sx={{ color: "text.secondary", py: 2 }}>
                  No escalation requests submitted.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}
