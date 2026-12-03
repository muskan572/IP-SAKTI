import "dotenv/config";
import express from "express";
import cors from "cors";

import absAnalysisRouter from "./routes/abs-analysis";
import verifySourcesRouter from "./routes/verify-sources";
import authRouter, { bootstrapAdmin } from "./auth";
import chatRouter from "./routes/chat";
import classifyRouter from "./routes/classify";
import escalateRouter from "./routes/escalate";
import tkdlRouter from "./routes/tkdl";
import knowledgeRouter from "./routes/knowledge";
import seedRouter from "./routes/seed";
import clientRouter from "./routes/client";

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.send("IP-SAKTI Sahayak Backend Running");
});

// API Routes
app.use("/api/auth", authRouter);
app.use("/api/chat", chatRouter);
app.use("/api/classify", classifyRouter);
app.use("/api/escalate", escalateRouter);
app.use("/api/tkdl-search", tkdlRouter);
app.use("/api/knowledge", knowledgeRouter);
app.use("/api/seed", seedRouter);
app.use("/api/client", clientRouter);
app.use("/api/abs-analyze", absAnalysisRouter);
app.use("/api/verify-sources", verifySourcesRouter);

app.listen(PORT, async () => {
  console.log(`Server running on http://localhost:${PORT}`);
  try {
    await bootstrapAdmin();
    console.log("Admin account verified/bootstrapped successfully.");
  } catch (error) {
    console.error("Admin bootstrap failed:", error);
  }
});
