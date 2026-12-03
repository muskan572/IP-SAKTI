import { Router } from "express";
import type { Request, Response } from "express";
import { generateABSAnalysis } from "../../src/lib/nemotron";

const router = Router();

interface ABSAnalysisRequest {
  answers: Record<string, unknown>;
  preliminaryResult: Record<string, unknown>;
  language?: string;
}

router.post(
  "/",
  async (req: Request<{}, {}, ABSAnalysisRequest>, res: Response) => {
    try {
      const { answers, preliminaryResult, language = "en" } = req.body;

      if (!answers || !preliminaryResult) {
        return res.status(400).json({
          error: "Answers and preliminaryResult are required",
        });
      }

      const result = await generateABSAnalysis(
        JSON.stringify(answers),
        JSON.stringify(preliminaryResult),
        language,
      );

      return res.json({
        analysis: result.content,
        reasoning: result.reasoning || undefined,
        model: result.model,
      });
    } catch (error) {
      console.error("ABS analysis error:", error);

      return res.status(500).json({
        error: "ABS analysis failed",
      });
    }
  },
);

export default router;
