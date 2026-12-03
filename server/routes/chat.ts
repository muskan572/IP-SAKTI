import { Router, type Response } from "express";
import { eq, desc } from "drizzle-orm";
import { db } from "../../src/db";
import { conversations, messages, auditLog } from "../../src/db/schema";
import { orchestrateQuery } from "../../src/lib/agents";
import { optionalAuth, type AuthRequest } from "../auth";

const router = Router();

router.post("/", optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { query, jurisdiction = "india", sessionId, language = "en" } = req.body;

    if (!query || typeof query !== "string" || query.trim().length === 0) {
      return res.status(400).json({ error: "Query is required" });
    }

    const userId = req.auth?.sub || null;
    const sid = sessionId || `chat_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    let conversationId: number | null = null;

    if (sessionId) {
      const existing = await db
        .select()
        .from(conversations)
        .where(eq(conversations.sessionId, sessionId))
        .limit(1);

      if (existing.length > 0) {
        conversationId = existing[0].id;
        // If conversation has no owner and user is now logged in, claim it
        if (userId && !existing[0].userId) {
          await db
            .update(conversations)
            .set({ userId, updatedAt: new Date() })
            .where(eq(conversations.id, conversationId));
        }
      }
    }

    if (!conversationId) {
      const [newConv] = await db
        .insert(conversations)
        .values({
          userId,
          sessionId: sid,
          jurisdiction,
          language,
        })
        .returning({ id: conversations.id });
      conversationId = newConv.id;
    }

    // Save user message to database
    await db.insert(messages).values({
      conversationId,
      role: "user",
      content: query.trim(),
    });

    // Run AI multi-agent orchestration
    const result = await orchestrateQuery(query.trim(), jurisdiction, language);

    const uniqueCitations = [
      ...new Set(result.agentResults.flatMap((a) => a.citations)),
    ].map((c) => ({
      citation: c,
      title: c.split(";")[0].trim(),
      sourceUrl: null as string | null,
      relevance: "High",
      authorityLevel: "primary",
    }));

    // Save assistant response to database
    await db.insert(messages).values({
      conversationId,
      role: "assistant",
      content: result.answer,
      citations: uniqueCitations,
      confidence: result.overallConfidence,
      agentTrace: result.agentResults.map((a) => ({
        name: a.agentName,
        confidence: a.confidence,
        uncertainties: a.uncertainties,
      })),
    });

    // Update conversation timestamp
    await db
      .update(conversations)
      .set({ updatedAt: new Date() })
      .where(eq(conversations.id, conversationId));

    // Audit log
    try {
      await db.insert(auditLog).values({
        sessionId: sid,
        action: "chat_query",
        details: {
          userId,
          conversationId,
          query: query.trim().substring(0, 200),
          jurisdiction,
          language,
        },
      });
    } catch {
      // Non-critical
    }

    return res.json({
      conversationId,
      sessionId: sid,
      answer: result.answer,
      citations: uniqueCitations,
      confidence: result.overallConfidence,
      confidenceBreakdown: result.confidenceBreakdown,
      jurisdiction,
      disclaimer: "⚠️ This is informational guidance only, NOT legal advice.",
      suggestEscalation: result.suggestEscalation,
      escalationReason: result.escalationReason,
      reasoning: result.reasoning,
      model: "nemotron-3-ultra-multi-agent",
      retrievedDocs: result.docsRetrieved,
      agentTrace: result.agentResults.map((a) => ({
        name: a.agentName,
        confidence: a.confidence,
        uncertainties: a.uncertainties,
      })),
      uncertainties: result.uncertainties,
      contradictions: result.contradictions,
    });
  } catch (error) {
    console.error("Chat route error:", error);
    const errMsg = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({
      error: "An error occurred processing your query.",
      details: errMsg.substring(0, 200),
    });
  }
});

// GET messages for a session
router.get("/:sessionId", optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { sessionId } = req.params;
    const [conv] = await db
      .select()
      .from(conversations)
      .where(eq(conversations.sessionId, sessionId))
      .limit(1);

    if (!conv) {
      return res.status(404).json({ error: "Session not found" });
    }

    const msgs = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conv.id))
      .orderBy(messages.createdAt);

    return res.json({ conversation: conv, messages: msgs });
  } catch (error) {
    console.error("Fetch chat session error:", error);
    return res.status(500).json({ error: "Failed to fetch session" });
  }
});

export default router;
