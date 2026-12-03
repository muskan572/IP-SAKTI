import { useCallback, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  Add,
  ArrowForward,
  Business,
  Description,
  Inventory2,
  Psychology,
  Send,
  ShieldOutlined,
  SmartToy,
  UploadFile,
  WarningAmber,
} from "@mui/icons-material";
import { useLanguage } from "./LanguageContext";
import dict from "../lib/translation";

interface Organization {
  id: number;
  name: string;
  slug: string;
  orgType: string;
  description: string | null;
  contactEmail: string | null;
  targetMarkets: string[] | null;
}
interface IPAsset {
  id: number;
  ipType: string;
  status: string;
  title: string;
  applicationNumber: string | null;
  jurisdiction: string | null;
}
interface ComplianceItem {
  id: number;
  requirementType: string;
  description: string;
  status: string;
  dueDate: string | null;
}
interface Product {
  id: number;
  name: string;
  category: string | null;
  description: string | null;
  ipAssets: IPAsset[];
  compliance: ComplianceItem[];
}
interface ClientDoc {
  id: number;
  title: string;
  docType: string;
  tags: string | null;
}
type View = "setup" | "dashboard" | "chat";

const orgTypes = [
  {
    value: "msme",
    label: "🏭 AYUSH MSME / Startup",
    desc: "Small/medium enterprise or startup in AYUSH sector",
  },
  {
    value: "cultivator",
    label: "🌿 Cultivator / TK Stakeholder",
    desc: "Medicinal plant cultivator or traditional knowledge holder",
  },
  {
    value: "researcher",
    label: "🧪 Researcher",
    desc: "Academic or industry researcher in Ayurveda/herbal science",
  },
  {
    value: "practitioner",
    label: "👨‍⚕️ AYUSH Practitioner",
    desc: "Registered Ayurveda/AYUSH practitioner",
  },
  {
    value: "facilitator",
    label: "🏛️ IP Facilitator",
    desc: "Patent agent, IP attorney, or IP facilitation centre",
  },
  {
    value: "institution",
    label: "🎓 Institution",
    desc: "University, research institute, or government body",
  },
];

const initialSetupForm = {
  name: "",
  orgType: "",
  description: "",
  ownerName: "",
  ownerEmail: "",
  contactEmail: "",
  targetMarkets: ["india"],
};

export default function WorkspaceHub() {
  const { language: lang } = useLanguage();
  const t = (key: string) => dict[key]?.[lang] || dict[key]?.en || key;
  const [view, setView] = useState<View>("setup");
  const [org, setOrg] = useState<Organization | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [ipAssets, setIpAssets] = useState<IPAsset[]>([]);
  const [docs, setDocs] = useState<ClientDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [setupForm, setSetupForm] = useState(initialSetupForm);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    category: "",
    therapeuticClaims: "",
  });
  const [showAddIP, setShowAddIP] = useState(false);
  const [ipForm, setIpForm] = useState({
    ipType: "trademark",
    status: "planned",
    title: "",
    jurisdiction: "india",
  });
  const [showUploadDoc, setShowUploadDoc] = useState(false);
  const [docForm, setDocForm] = useState({
    title: "",
    docType: "product_spec",
    content: "",
    tags: "",
  });
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<
    { role: string; content: string }[]
  >([]);
  const [chatLoading, setChatLoading] = useState(false);

  const loadData = useCallback(async (orgId: number) => {
    try {
      const [prodRes, ipRes, docRes] = await Promise.all([
        fetch(`/api/client/products?orgId=${orgId}`).then((r) => r.json()),
        fetch(`/api/client/ip-assets?orgId=${orgId}`).then((r) => r.json()),
        fetch(`/api/client/documents?orgId=${orgId}`).then((r) => r.json()),
      ]);
      setProducts(prodRes.products || []);
      setIpAssets(ipRes.ipAssets || []);
      setDocs(docRes.documents || []);
    } catch (err) {
      console.error(err);
      setError("Unable to load workspace data.");
    }
  }, []);

  const createOrg = async () => {
    if (
      !setupForm.name ||
      !setupForm.orgType ||
      !setupForm.ownerName ||
      !setupForm.ownerEmail
    )
      return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/client/org", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(setupForm),
      });
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      const data = await response.json();
      if (data.organization) {
        setOrg(data.organization);
        setView("dashboard");
        await loadData(data.organization.id);
      } else setError(data.error || "Workspace could not be created.");
    } catch (err) {
      console.error(err);
      setError("Unable to create workspace. Please check the backend API.");
    } finally {
      setLoading(false);
    }
  };

  const addProduct = async () => {
    if (!org || !productForm.name.trim()) return;
    try {
      const response = await fetch("/api/client/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orgId: org.id, ...productForm }),
      });
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      setShowAddProduct(false);
      setProductForm({
        name: "",
        description: "",
        category: "",
        therapeuticClaims: "",
      });
      await loadData(org.id);
    } catch (err) {
      console.error(err);
      setError("Unable to add product.");
    }
  };

  const addIPAsset = async () => {
    if (!org || !ipForm.title.trim()) return;
    try {
      const response = await fetch("/api/client/ip-assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orgId: org.id, ...ipForm }),
      });
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      setShowAddIP(false);
      setIpForm({
        ipType: "trademark",
        status: "planned",
        title: "",
        jurisdiction: "india",
      });
      await loadData(org.id);
    } catch (err) {
      console.error(err);
      setError("Unable to add IP asset.");
    }
  };

  const uploadDoc = async () => {
    if (!org || !docForm.title.trim() || !docForm.content.trim()) return;
    try {
      const response = await fetch("/api/client/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orgId: org.id, ...docForm }),
      });
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      setShowUploadDoc(false);
      setDocForm({ title: "", docType: "product_spec", content: "", tags: "" });
      await loadData(org.id);
    } catch (err) {
      console.error(err);
      setError("Unable to upload document.");
    }
  };

  const sendClientChat = async () => {
    if (!org || !chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setChatInput("");
    setChatLoading(true);
    try {
      const response = await fetch("/api/client/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: userMsg,
          orgId: org.id,
          jurisdiction: "india",
        }),
      });
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      const data = await response.json();
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer || data.error || "Error" },
      ]);
    } catch (err) {
      console.error(err);
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Error occurred." },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const statusColor = (
    status: string,
  ): "success" | "warning" | "error" | "default" =>
    status === "completed" || status === "granted"
      ? "success"
      : status === "pending" || status === "planned"
        ? "warning"
        : status === "overdue" || status === "expired"
          ? "error"
          : "default";

  if (view === "setup") {
    return (
      <Container maxWidth="md" sx={{ py: { xs: 3, md: 5 } }}>
        <Stack spacing={3}>
          <Stack sx={{ spacing: 1, textAlign: "center", alignItems: "center" }}>
            <Avatar sx={{ width: 64, height: 64, bgcolor: "warning.main" }}>
              <Business sx={{ fontSize: 34 }} />
            </Avatar>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
              {t("createWorkspace")}
            </Typography>
            <Typography color="text.secondary">
              Set up your organization for personalized IP &amp; regulatory
              guidance
            </Typography>
          </Stack>
          <Paper
            variant="outlined"
            sx={{ p: { xs: 2, md: 3 }, borderRadius: 3 }}
          >
            <Stack spacing={2.5}>
              <TextField
                fullWidth
                required
                label="Organization Name"
                value={setupForm.name}
                onChange={(e) =>
                  setSetupForm({ ...setupForm, name: e.target.value })
                }
                placeholder="e.g., AyurHerb Pvt. Ltd."
              />
              <Box>
                <Typography sx={{ mb: 1.5, fontWeight: 700 }}>
                  Organization Type *
                </Typography>
                <Grid container spacing={1.5}>
                  {orgTypes.map((type) => {
                    const selected = setupForm.orgType === type.value;
                    return (
                      <Grid size={{ xs: 12, sm: 6 }} key={type.value}>
                        <Paper
                          variant="outlined"
                          onClick={() =>
                            setSetupForm({ ...setupForm, orgType: type.value })
                          }
                          sx={{
                            p: 2,
                            height: "100%",
                            cursor: "pointer",
                            borderWidth: selected ? 2 : 1,
                            borderColor: selected ? "warning.main" : "divider",
                            bgcolor: selected
                              ? "warning.50"
                              : "background.paper",
                            "&:hover": { borderColor: "warning.main" },
                          }}
                        >
                          <Typography sx={{ fontWeight: 700 }} variant="body2">
                            {type.label}
                          </Typography>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: "block", mt: 0.5 }}
                          >
                            {type.desc}
                          </Typography>
                        </Paper>
                      </Grid>
                    );
                  })}
                </Grid>
              </Box>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    required
                    label="Your Name"
                    value={setupForm.ownerName}
                    onChange={(e) =>
                      setSetupForm({ ...setupForm, ownerName: e.target.value })
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    required
                    type="email"
                    label="Email"
                    value={setupForm.ownerEmail}
                    onChange={(e) =>
                      setSetupForm({ ...setupForm, ownerEmail: e.target.value })
                    }
                  />
                </Grid>
              </Grid>
              {error && <Alert severity="error">{error}</Alert>}
              <Button
                fullWidth
                variant="contained"
                size="large"
                disabled={
                  loading ||
                  !setupForm.name ||
                  !setupForm.orgType ||
                  !setupForm.ownerName ||
                  !setupForm.ownerEmail
                }
                onClick={createOrg}
                endIcon={
                  loading ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    <ArrowForward />
                  )
                }
              >
                Create Workspace
              </Button>
            </Stack>
          </Paper>
        </Stack>
      </Container>
    );
  }

  if (view === "dashboard" && org) {
    const pendingCount = products
      .flatMap((p) => p.compliance || [])
      .filter((c) => c.status === "pending").length;
    const stats = [
      {
        label: "Products",
        count: products.length,
        icon: <Inventory2 />,
        color: "warning.main",
      },
      {
        label: "IP Assets",
        count: ipAssets.length,
        icon: <ShieldOutlined />,
        color: "info.main",
      },
      {
        label: "Documents",
        count: docs.length,
        icon: <Description />,
        color: "text.secondary",
      },
      {
        label: "Pending",
        count: pendingCount,
        icon: <WarningAmber />,
        color: "warning.dark",
      },
    ];
    return (
      <Container maxWidth="xl" sx={{ py: { xs: 3, md: 4 } }}>
        <Stack spacing={3}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            sx={{
              justifyContent: "space-between",
              alignItems: { xs: "stretch", sm: "center" },
            }}
            spacing={2}
          >
            <Box>
              <Stack direction="row" sx={{ spacing: 1, alignItems: "center" }}>
                <Business color="warning" />
                <Typography variant="h4" sx={{ fontWeight: 800 }}>
                  {org.name}
                </Typography>
              </Stack>
              <Typography
                color="text.secondary"
                variant="body2"
                sx={{ mt: 0.5 }}
              >
                {orgTypes.find((type) => type.value === org.orgType)?.label ||
                  org.orgType}{" "}
                Workspace
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<SmartToy />}
              onClick={() => setView("chat")}
            >
              Ask AI (Personalized)
            </Button>
          </Stack>
          {error && (
            <Alert severity="error" onClose={() => setError("")}>
              {error}
            </Alert>
          )}
          <Grid container spacing={2}>
            {stats.map((stat) => (
              <Grid size={{ xs: 6, md: 3 }} key={stat.label}>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Box sx={{ color: stat.color, mb: 1 }}>{stat.icon}</Box>
                  <Typography variant="h4" sx={{ fontWeight: 800 }}>
                    {stat.count}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {stat.label}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>

          <Paper
            variant="outlined"
            sx={{ p: { xs: 2, md: 3 }, borderRadius: 3 }}
          >
            <Stack
              direction="row"
              sx={{
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Stack direction="row" sx={{ spacing: 1, alignItems: "center" }}>
                <Inventory2 color="warning" />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Products
                </Typography>
              </Stack>
              <Button
                size="small"
                startIcon={<Add />}
                onClick={() => setShowAddProduct((v) => !v)}
              >
                Add Product
              </Button>
            </Stack>
            {products.length === 0 ? (
              <Typography color="text.secondary" variant="body2">
                No products yet. Add your first product.
              </Typography>
            ) : (
              <Stack spacing={1}>
                {products.map((p) => {
                  const pending = (p.compliance || []).filter(
                    (c) => c.status === "pending",
                  ).length;
                  return (
                    <Box
                      key={p.id}
                      sx={{ p: 2, bgcolor: "action.hover", borderRadius: 2 }}
                    >
                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        sx={{ justifyContent: "space-between", spacing: 1 }}
                      >
                        <Box>
                          <Typography sx={{ fontWeight: 700 }}>
                            {p.name}
                          </Typography>
                          {p.category && (
                            <Chip
                              size="small"
                              color="warning"
                              variant="outlined"
                              label={p.category}
                              sx={{ mt: 0.5 }}
                            />
                          )}
                        </Box>
                        <Stack direction="row" spacing={1}>
                          {(p.ipAssets || []).length > 0 && (
                            <Chip
                              size="small"
                              color="info"
                              label={`${p.ipAssets.length} IP`}
                            />
                          )}
                          {pending > 0 && (
                            <Chip
                              size="small"
                              color="warning"
                              label={`${pending} pending`}
                            />
                          )}
                        </Stack>
                      </Stack>
                    </Box>
                  );
                })}
              </Stack>
            )}
            {showAddProduct && (
              <Paper
                variant="outlined"
                sx={{ mt: 2, p: 2, bgcolor: "warning.50" }}
              >
                <Stack spacing={2}>
                  <TextField
                    size="small"
                    fullWidth
                    label="Product name"
                    value={productForm.name}
                    onChange={(e) =>
                      setProductForm({ ...productForm, name: e.target.value })
                    }
                  />
                  <TextField
                    select
                    size="small"
                    fullWidth
                    label="Category"
                    value={productForm.category}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        category: e.target.value,
                      })
                    }
                  >
                    <MenuItem value="">Select category</MenuItem>
                    <MenuItem value="classical">
                      Classical Ayurvedic Medicine
                    </MenuItem>
                    <MenuItem value="proprietary">
                      Proprietary Medicine
                    </MenuItem>
                    <MenuItem value="new_drug">New Drug</MenuItem>
                    <MenuItem value="phytopharma">Phytopharmaceutical</MenuItem>
                    <MenuItem value="nutraceutical">
                      Nutraceutical / Ayurveda-Aahar
                    </MenuItem>
                    <MenuItem value="cosmetic">Cosmetic</MenuItem>
                  </TextField>
                  <TextField
                    size="small"
                    fullWidth
                    multiline
                    minRows={2}
                    label="Description"
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        description: e.target.value,
                      })
                    }
                  />
                  <Stack direction="row" spacing={1}>
                    <Button variant="contained" onClick={addProduct}>
                      Add
                    </Button>
                    <Button
                      color="inherit"
                      onClick={() => setShowAddProduct(false)}
                    >
                      Cancel
                    </Button>
                  </Stack>
                </Stack>
              </Paper>
            )}
          </Paper>

          <Paper
            variant="outlined"
            sx={{ p: { xs: 2, md: 3 }, borderRadius: 3 }}
          >
            <Stack
              direction="row"
              sx={{
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Stack direction="row" sx={{ spacing: 1, alignItems: "center" }}>
                <ShieldOutlined color="info" />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  IP Portfolio
                </Typography>
              </Stack>
              <Button
                size="small"
                startIcon={<Add />}
                onClick={() => setShowAddIP((v) => !v)}
              >
                Add IP Asset
              </Button>
            </Stack>
            {ipAssets.length === 0 ? (
              <Typography color="text.secondary" variant="body2">
                No IP assets tracked yet.
              </Typography>
            ) : (
              <Stack spacing={1}>
                {ipAssets.map((a) => (
                  <Stack
                    key={a.id}
                    direction={{ xs: "column", sm: "row" }}
                    sx={{
                      justifyContent: "space-between",
                      alignItems: { xs: "flex-start", sm: "center" },
                      spacing: 1,
                      p: 2,
                      bgcolor: "action.hover",
                      borderRadius: 2,
                    }}
                  >
                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>
                        {a.title}
                      </Typography>
                      <Chip
                        size="small"
                        color="info"
                        variant="outlined"
                        label={a.ipType}
                        sx={{ mt: 0.5 }}
                      />
                    </Box>
                    <Chip
                      size="small"
                      color={statusColor(a.status)}
                      label={a.status}
                    />
                  </Stack>
                ))}
              </Stack>
            )}
            {showAddIP && (
              <Paper
                variant="outlined"
                sx={{ mt: 2, p: 2, bgcolor: "info.50" }}
              >
                <Stack spacing={2}>
                  <TextField
                    size="small"
                    fullWidth
                    label="IP Asset title"
                    value={ipForm.title}
                    onChange={(e) =>
                      setIpForm({ ...ipForm, title: e.target.value })
                    }
                  />
                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        select
                        size="small"
                        fullWidth
                        label="IP type"
                        value={ipForm.ipType}
                        onChange={(e) =>
                          setIpForm({ ...ipForm, ipType: e.target.value })
                        }
                      >
                        <MenuItem value="patent">Patent</MenuItem>
                        <MenuItem value="trademark">Trademark</MenuItem>
                        <MenuItem value="design">Design</MenuItem>
                        <MenuItem value="gi">GI</MenuItem>
                        <MenuItem value="copyright">Copyright</MenuItem>
                        <MenuItem value="trade_secret">Trade Secret</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        select
                        size="small"
                        fullWidth
                        label="Status"
                        value={ipForm.status}
                        onChange={(e) =>
                          setIpForm({ ...ipForm, status: e.target.value })
                        }
                      >
                        <MenuItem value="planned">Planned</MenuItem>
                        <MenuItem value="filed">Filed</MenuItem>
                        <MenuItem value="pending">Pending</MenuItem>
                        <MenuItem value="granted">Granted</MenuItem>
                      </TextField>
                    </Grid>
                  </Grid>
                  <Stack direction="row" spacing={1}>
                    <Button variant="contained" onClick={addIPAsset}>
                      Add
                    </Button>
                    <Button color="inherit" onClick={() => setShowAddIP(false)}>
                      Cancel
                    </Button>
                  </Stack>
                </Stack>
              </Paper>
            )}
          </Paper>

          <Paper
            variant="outlined"
            sx={{ p: { xs: 2, md: 3 }, borderRadius: 3 }}
          >
            <Stack
              direction="row"
              sx={{
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Stack direction="row" sx={{ spacing: 1, alignItems: "center" }}>
                <Description color="action" />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Documents
                </Typography>
              </Stack>
              <Button
                size="small"
                startIcon={<UploadFile />}
                onClick={() => setShowUploadDoc((v) => !v)}
              >
                Upload Document
              </Button>
            </Stack>
            {docs.length === 0 ? (
              <Typography color="text.secondary" variant="body2">
                No documents uploaded. Upload product specs, certificates, or
                research documents.
              </Typography>
            ) : (
              <Stack spacing={1}>
                {docs.map((d) => (
                  <Stack
                    key={d.id}
                    direction="row"
                    sx={{
                      justifyContent: "space-between",
                      alignItems: "center",
                      spacing: 1,
                      p: 2,
                      bgcolor: "action.hover",
                      borderRadius: 2,
                    }}
                  >
                    <Typography sx={{ fontWeight: 600 }}>{d.title}</Typography>
                    <Chip size="small" label={d.docType} />
                  </Stack>
                ))}
              </Stack>
            )}
            {showUploadDoc && (
              <Paper variant="outlined" sx={{ mt: 2, p: 2 }}>
                <Stack spacing={2}>
                  <TextField
                    size="small"
                    fullWidth
                    label="Document title"
                    value={docForm.title}
                    onChange={(e) =>
                      setDocForm({ ...docForm, title: e.target.value })
                    }
                  />
                  <TextField
                    select
                    size="small"
                    fullWidth
                    label="Document type"
                    value={docForm.docType}
                    onChange={(e) =>
                      setDocForm({ ...docForm, docType: e.target.value })
                    }
                  >
                    <MenuItem value="product_spec">
                      Product Specification
                    </MenuItem>
                    <MenuItem value="formulation">Formulation Details</MenuItem>
                    <MenuItem value="certificate">Certificate/License</MenuItem>
                    <MenuItem value="research">Research Paper</MenuItem>
                    <MenuItem value="patent_doc">Patent Document</MenuItem>
                    <MenuItem value="regulatory">Regulatory Filing</MenuItem>
                  </TextField>
                  <TextField
                    size="small"
                    fullWidth
                    multiline
                    minRows={4}
                    label="Paste document content..."
                    value={docForm.content}
                    onChange={(e) =>
                      setDocForm({ ...docForm, content: e.target.value })
                    }
                  />
                  <Stack direction="row" spacing={1}>
                    <Button variant="contained" onClick={uploadDoc}>
                      Upload
                    </Button>
                    <Button
                      color="inherit"
                      onClick={() => setShowUploadDoc(false)}
                    >
                      Cancel
                    </Button>
                  </Stack>
                </Stack>
              </Paper>
            )}
          </Paper>
        </Stack>
      </Container>
    );
  }

  if (view === "chat" && org) {
    return (
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
        <Stack spacing={2}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            sx={{
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
              spacing: 1,
            }}
          >
            <Box>
              <Stack direction="row" sx={{ spacing: 1, alignItems: "center" }}>
                <Psychology color="secondary" />
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  Personalized IP Assistant
                </Typography>
              </Stack>
              <Typography variant="caption" color="text.secondary">
                Context: {org.name} ({org.orgType}) • {products.length} products
                • {ipAssets.length} IP assets
              </Typography>
            </Box>
            <Button
              color="inherit"
              onClick={() => setView("dashboard")}
              startIcon={<ArrowForward sx={{ transform: "rotate(180deg)" }} />}
            >
              Dashboard
            </Button>
          </Stack>
          <Alert severity="info">
            <strong>Client-Aware Mode:</strong> AI has access to your
            organization profile, products, IP portfolio, and uploaded documents
            for personalized guidance.
          </Alert>
          <Paper
            variant="outlined"
            sx={{
              minHeight: 350,
              maxHeight: 500,
              overflowY: "auto",
              p: 2,
              borderRadius: 3,
            }}
          >
            {chatMessages.length === 0 ? (
              <Stack
                sx={{
                  justifyContent: "center",
                  spacing: 2,
                  minHeight: 300,
                  textAlign: "center",
                  alignItems: "center",
                }}
              >
                <SmartToy sx={{ fontSize: 48, color: "text.disabled" }} />
                <Typography color="text.secondary" variant="body2">
                  Ask a question — the AI knows your organization context.
                </Typography>
              </Stack>
            ) : (
              <Stack spacing={2}>
                {chatMessages.map((m, i) => (
                  <Stack
                    key={i}
                    direction="row"
                    sx={{
                      justifyContent:
                        m.role === "user" ? "flex-end" : "flex-start",
                    }}
                    spacing={1}
                  >
                    {m.role === "assistant" && (
                      <Avatar sx={{ width: 30, height: 30 }}>
                        <SmartToy fontSize="small" />
                      </Avatar>
                    )}
                    <Paper
                      elevation={0}
                      sx={{
                        maxWidth: "80%",
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor:
                          m.role === "user" ? "warning.main" : "action.hover",
                        color:
                          m.role === "user"
                            ? "warning.contrastText"
                            : "text.primary",
                      }}
                    >
                      {m.content.split("\n").map((line, j) => (
                        <Typography
                          key={j}
                          variant="body2"
                          sx={{ whiteSpace: "pre-wrap", mb: 0.5 }}
                        >
                          {line}
                        </Typography>
                      ))}
                    </Paper>
                  </Stack>
                ))}
                {chatLoading && (
                  <Stack
                    direction="row"
                    sx={{ spacing: 1, alignItems: "center" }}
                  >
                    <CircularProgress size={16} />
                    <Typography variant="body2" color="text.secondary">
                      Analyzing with your organization context...
                    </Typography>
                  </Stack>
                )}
              </Stack>
            )}
          </Paper>
          <Stack direction="row" sx={{ spacing: 1 }}>
            <TextField
              fullWidth
              value={chatInput}
              disabled={chatLoading}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void sendClientChat();
                }
              }}
              placeholder="Ask about your products, IP strategy, compliance..."
            />
            <IconButton
              color="primary"
              onClick={() => void sendClientChat()}
              disabled={chatLoading || !chatInput.trim()}
              sx={{
                px: 2,
                borderRadius: 2,
                bgcolor: "primary.main",
                color: "primary.contrastText",
                "&:hover": { bgcolor: "primary.dark" },
                "&.Mui-disabled": { bgcolor: "action.disabledBackground" },
              }}
            >
              <Send />
            </IconButton>
          </Stack>
        </Stack>
      </Container>
    );
  }

  return null;
}
