import { Router, type Request, type Response } from "express";
import { callNemotron } from "../../src/lib/nemotron";
import { semanticSearch } from "../../src/lib/semantic-search";
import { db } from "../../src/db";
import { auditLog } from "../../src/db/schema";

const router = Router();

router.post("/", async (req: Request, res: Response) => {
  try {
    const { formulation, ingredients, therapeuticUse, language = "en" } = req.body;

    if (!formulation && !ingredients) {
      return res.status(400).json({ error: "Formulation or ingredients required" });
    }

    // Log for audit
    try {
      await db.insert(auditLog).values({
        action: "tkdl_search",
        details: { formulation, ingredients, therapeuticUse },
      });
    } catch {
      // Non-critical
    }

    // Search knowledge base for related traditional knowledge
    const searchQuery = `traditional knowledge prior art ${formulation || ""} ${ingredients || ""} ${therapeuticUse || ""} ayurvedic formulation classical text charaka sushruta`;
    const docs = await semanticSearch(searchQuery, "india", 8);

    const context = docs
      .map((d) => `[${d.citation}] ${d.title}\n${d.content.substring(0, 500)}`)
      .join("\n\n---\n\n");

    try {
      const response = await callNemotron(
        [
          {
            role: "system",
            content: `You are a TKDL/Prior-Art Analyzer for Ayurvedic innovations. Given a formulation description, analyze it against known traditional knowledge.

OUTPUT ONLY VALID JSON with this structure:
{
  "analysis": "Detailed analysis text explaining the prior-art assessment",
  "priorArtRisk": "high|medium|low|unknown",
  "recommendations": ["action1", "action2", ...],
  "relevantSources": ["source1", "source2", ...]
}

RULES:
- "high" risk = formulation appears to be well-documented traditional knowledge in classical texts
- "medium" risk = formulation shares significant overlap with known TK but has some novel aspects
- "low" risk = formulation appears to have genuine novelty beyond documented TK
- "unknown" = insufficient information to assess
- Never claim to have searched the actual TKDL database (restricted access)
- Cite specific classical texts (Charaka Samhita, Sushruta Samhita, etc.) where relevant
- Be honest about limitations of this analysis
${language !== "en" ? `- IMPORTANT: Write the "analysis" and "recommendations" text in ${language === "hi" ? "Hindi (हिन्दी)" : language === "ta" ? "Tamil (தமிழ்)" : language === "te" ? "Telugu (తెలుగు)" : language === "bn" ? "Bengali (বাংলা)" : language === "mr" ? "Marathi (मराठी)" : "English"}. Keep JSON keys and legal references in English.` : ""}`,
          },
          {
            role: "user",
            content: `FORMULATION: ${formulation || "N/A"}
INGREDIENTS: ${ingredients || "N/A"}
THERAPEUTIC USE: ${therapeuticUse || "N/A"}

KNOWLEDGE BASE CONTEXT:
${context || "No specific matching documents found."}

Analyze the prior-art risk for this formulation.`,
          },
        ],
        { temperature: 0.2, maxTokens: 1500, reasoning: true }
      );

      const cleaned = response.content.replace(/```json\n?|\n?```/g, "").trim();
      const parsed = JSON.parse(cleaned);

      return res.json({
        ...parsed,
        reasoning: response.reasoning || undefined,
      });
    } catch {
      // Fallback: document-based analysis
      const hasClassicalRef = docs.some(
        (d) =>
          d.tags?.includes("classical") ||
          d.tags?.includes("charaka") ||
          d.tags?.includes("sushruta") ||
          d.tags?.includes("first_schedule")
      );
      const hasTKDLRef = docs.some(
        (d) => d.tags?.includes("tkdl") || d.tags?.includes("traditional_knowledge")
      );

      return res.json({
        analysis: `Based on available knowledge base documents:\n\n${
          docs.length > 0
            ? docs
                .map(
                  (d) =>
                    `• **${d.title}**: ${d.content.substring(0, 200)}...\n  📎 ${d.citation}`
                )
                .join("\n\n")
            : "No directly relevant documents found. Manual verification recommended."
        }\n\n⚠️ Showing retrieved source documents from database for review.`,
        priorArtRisk: hasClassicalRef ? "high" : hasTKDLRef ? "medium" : "unknown",
        recommendations: [
          "Consult a patent attorney experienced in Ayurvedic/pharmaceutical patents",
          "Request formal TKDL search through the Indian Patent Office during examination",
          "Search published prior art databases (Google Patents, Espacenet, PubMed)",
          "Check Ayurvedic Pharmacopoeia of India for monographs on your ingredients",
          "Review First Schedule texts for similar formulations",
        ],
        relevantSources: docs.map((d) => d.citation),
      });
    }
  } catch (error) {
    console.error("TKDL search route error:", error);
    return res.status(500).json({ error: "TKDL search failed" });
  }
});

export default router;
