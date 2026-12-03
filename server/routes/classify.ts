import { Router, type Response } from "express";
import { classifyProduct } from "../../src/lib/classification";
import { generateClassificationAnalysis } from "../../src/lib/nemotron";
import { db } from "../../src/db";
import { productClassifications, auditLog } from "../../src/db/schema";
import { optionalAuth, type AuthRequest } from "../auth";

const router = Router();

router.post("/", optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { answers, productName, productDescription, sessionId, language = "en" } = req.body;

    if (!answers || typeof answers !== "object") {
      return res.status(400).json({ error: "Answers are required" });
    }

    const userId = req.auth?.sub || null;
    const sid = sessionId || `classify_${Date.now()}`;
    const result = classifyProduct(answers);

    // Save classification to database
    const [saved] = await db
      .insert(productClassifications)
      .values({
        userId,
        sessionId: sid,
        productName: productName || null,
        productDescription: productDescription || null,
        category: result.category,
        isFromAuthoritativeText: answers.source === "yes_classical",
        hasNovelModification: answers.novelty !== "no_novelty",
        containsBiologicalResource:
          answers.biological_resource !== "no" && answers.biological_resource !== "synthetic",
        intendedUse: answers.intended_use || null,
        classificationResult: result,
        ipRecommendations: result.ipOptions,
        absRequired: result.absRequired,
      })
      .returning();

    // Audit log
    try {
      await db.insert(auditLog).values({
        sessionId: sid,
        action: "product_classification",
        details: {
          userId,
          productName,
          category: result.category,
          absRequired: result.absRequired,
        },
      });
    } catch {
      // Non-critical
    }

    // Try AI analysis
    let aiAnalysis: string | undefined;
    let aiReasoning: string | undefined;
    try {
      const nemotronResult = await generateClassificationAnalysis(
        productName || "Unnamed Ayurvedic Product",
        productDescription || "No description provided",
        JSON.stringify(result),
        JSON.stringify(answers),
        language
      );
      aiAnalysis = nemotronResult.content;
      aiReasoning = nemotronResult.reasoning || undefined;
    } catch {
      // Graceful fallback if AI key not configured
    }

    return res.json({
      ...result,
      id: saved.id,
      aiAnalysis,
      aiReasoning,
    });
  } catch (error) {
    console.error("Classification route error:", error);
    return res.status(500).json({ error: "An error occurred during classification" });
  }
});

export default router;
