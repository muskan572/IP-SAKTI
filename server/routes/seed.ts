import { Router, type Request, type Response } from "express";
import { runSeed } from "../seed";

const router = Router();

router.post("/", async (_req: Request, res: Response) => {
  try {
    await runSeed();
    return res.json({ message: "Knowledge base seeded successfully" });
  } catch (error) {
    console.error("Seed route error:", error);
    return res.status(500).json({ error: "Failed to seed knowledge base" });
  }
});

export default router;
