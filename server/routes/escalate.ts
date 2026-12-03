import { Router, type Response } from "express";
import { db } from "../../src/db";
import { escalationRequests, auditLog } from "../../src/db/schema";
import { optionalAuth, type AuthRequest } from "../auth";

const router = Router();

router.post("/", optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { sessionId, conversationId, reason, userQuery, contactEmail, contactPhone } = req.body;

    if (!reason || !userQuery) {
      return res.status(400).json({ error: "Reason and user query are required" });
    }

    const userId = req.auth?.sub || null;
    const sid = sessionId || `escalate_${Date.now()}`;

    const result = await db
      .insert(escalationRequests)
      .values({
        userId,
        sessionId: sid,
        conversationId: conversationId ? Number(conversationId) : null,
        reason,
        userQuery,
        contactEmail: contactEmail || null,
        contactPhone: contactPhone || null,
        status: "pending",
      })
      .returning({ id: escalationRequests.id });

    // Audit log
    try {
      await db.insert(auditLog).values({
        sessionId: sid,
        action: "escalation_request",
        details: { userId, requestId: result[0].id, reason },
      });
    } catch {
      // Non-critical
    }

    return res.json({
      success: true,
      id: result[0].id,
      message:
        "Your escalation request has been submitted. A qualified IP facilitator will review your query and contact you.",
    });
  } catch (error) {
    console.error("Escalation route error:", error);
    return res.status(500).json({ error: "Failed to submit escalation request" });
  }
});

export default router;
