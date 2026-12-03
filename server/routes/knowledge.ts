import { Router, type Request, type Response } from "express";
import { db } from "../../src/db";
import { knowledgeDocuments } from "../../src/db/schema";
import { ilike, eq, or, and, sql } from "drizzle-orm";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  try {
    const search = String(req.query.search || "");
    const jurisdiction = String(req.query.jurisdiction || "");
    const ipType = String(req.query.ipType || "");
    const category = String(req.query.category || "");

    const conditions = [];

    if (search) {
      conditions.push(
        or(
          ilike(knowledgeDocuments.title, `%${search}%`),
          ilike(knowledgeDocuments.content, `%${search}%`),
          ilike(knowledgeDocuments.tags, `%${search}%`),
          ilike(knowledgeDocuments.citation, `%${search}%`)
        )
      );
    }

    if (jurisdiction) {
      conditions.push(eq(knowledgeDocuments.jurisdiction, jurisdiction));
    }

    if (ipType) {
      conditions.push(eq(knowledgeDocuments.ipType, ipType));
    }

    if (category) {
      conditions.push(eq(knowledgeDocuments.category, category));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const results = await db
      .select()
      .from(knowledgeDocuments)
      .where(whereClause)
      .limit(100);

    // Grouping stats
    const stats = await db
      .select({
        jurisdiction: knowledgeDocuments.jurisdiction,
        ipType: knowledgeDocuments.ipType,
        count: sql<number>`count(*)`,
      })
      .from(knowledgeDocuments)
      .groupBy(knowledgeDocuments.jurisdiction, knowledgeDocuments.ipType);

    return res.json({ documents: results, stats });
  } catch (error) {
    console.error("Knowledge route error:", error);
    return res.status(500).json({ error: "Failed to fetch knowledge base" });
  }
});

export default router;
