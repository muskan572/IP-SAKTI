import { Router, type Request, type Response, type NextFunction } from "express";
import { desc, eq, count } from "drizzle-orm";
import { randomBytes, scrypt as scryptCallback, timingSafeEqual, createHmac } from "node:crypto";
import { promisify } from "node:util";
import { db } from "../src/db";
import { users, conversations, messages, productClassifications, escalationRequests, userFeedback } from "../src/db/schema";

const scrypt = promisify(scryptCallback);
const router = Router();
const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 32) console.warn("Set a random JWT_SECRET of at least 32 characters before deployment.");
const jwtSecret = secret || "development-only-change-this-secret-32chars";
type Claims = { sub: number; role: string; exp: number };
const b64 = (value: string) => Buffer.from(value).toString("base64url");
function signToken(user: { id: number; role: string }) {
  const head = b64(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = b64(JSON.stringify({ sub: user.id, role: user.role, exp: Math.floor(Date.now()/1000) + 60*60*24*7 }));
  const input = `${head}.${body}`;
  const sig = createHmac("sha256", jwtSecret).update(input).digest("base64url");
  return `${input}.${sig}`;
}
function verifyToken(token: string): Claims | null {
  try {
    const [head, body, signature] = token.split(".");
    if (!head || !body || !signature) return null;
    const expected = createHmac("sha256", jwtSecret).update(`${head}.${body}`).digest();
    const actual = Buffer.from(signature, "base64url");
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    const claims = JSON.parse(Buffer.from(body, "base64url").toString()) as Claims;
    return claims.exp > Date.now()/1000 ? claims : null;
  } catch { return null; }
}
export interface AuthRequest extends Request { auth?: Claims }
export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  const claims = token ? verifyToken(token) : null;
  if (!claims) return res.status(401).json({ error: "Authentication required" });
  req.auth = claims; next();
}
export function optionalAuth(req: AuthRequest, _res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  req.auth = token ? verifyToken(token) || undefined : undefined;
  next();
}
export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (req.auth?.role !== "admin") return res.status(403).json({ error: "Administrator access only" });
  next();
}
async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = await scrypt(password, salt, 64) as Buffer;
  return `${salt}:${key.toString("hex")}`;
}
async function checkPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const derived = await scrypt(password, salt, 64) as Buffer;
  const expected = Buffer.from(hash, "hex");
  return expected.length === derived.length && timingSafeEqual(expected, derived);
}
function publicUser(user: typeof users.$inferSelect) { return { id: user.id, name: user.name, email: user.email, role: user.role }; }
function issueSession(res: Response, user: typeof users.$inferSelect) {
  return res.json({ token: signToken({ id: user.id, role: user.role }), user: publicUser(user) });
}

router.post("/signup", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8) return res.status(400).json({ error: "Enter a valid name/email and password of at least 8 characters" });
    const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing) return res.status(409).json({ error: "An account with this email already exists" });
    const [user] = await db.insert(users).values({ name, email, passwordHash: await hashPassword(password), role: "user" }).returning();
    return issueSession(res, user);
  } catch (error) { console.error(error); return res.status(500).json({ error: "Could not create account" }); }
});

// Separate administrator sign-in endpoint. A regular user cannot use this route.
router.post("/admin-login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user || !user.isActive || user.role !== "admin" || !user.passwordHash || !(await checkPassword(password, user.passwordHash))) {
      return res.status(401).json({ error: "Invalid administrator credentials" });
    }
    return issueSession(res, user);
  } catch (error) {
    console.error("Admin login failed:", error);
    return res.status(500).json({ error: "Could not sign in as administrator" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user?.isActive || !user.passwordHash || !(await checkPassword(password, user.passwordHash))) return res.status(401).json({ error: "Invalid email or password" });
    return issueSession(res, user);
  } catch (error) { console.error(error); return res.status(500).json({ error: "Could not sign in" }); }
});

router.post("/google", async (req, res) => {
  try {
    const credential = String(req.body.credential || "");
    if (!credential || !process.env.GOOGLE_CLIENT_ID) return res.status(400).json({ error: "Google sign-in is not configured" });
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
    if (!response.ok) return res.status(401).json({ error: "Google credential could not be verified" });
    const profile = await response.json() as { aud?: string; sub?: string; email?: string; email_verified?: string; name?: string };
    if (profile.aud !== process.env.GOOGLE_CLIENT_ID || profile.email_verified !== "true" || !profile.email || !profile.sub) return res.status(401).json({ error: "Google account verification failed" });
    const email = profile.email.toLowerCase();
    let [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user) [user] = await db.insert(users).values({ name: profile.name || email.split("@")[0], email, googleSubject: profile.sub, role: "user" }).returning();
    else if (!user.googleSubject) [user] = await db.update(users).set({ googleSubject: profile.sub, updatedAt: new Date() }).where(eq(users.id, user.id)).returning();
    if (!user.isActive) return res.status(403).json({ error: "This account is disabled" });
    return issueSession(res, user);
  } catch (error) { console.error(error); return res.status(500).json({ error: "Google sign-in failed" }); }
});

router.get("/me", requireAuth, async (req: AuthRequest, res) => {
  const [user] = await db.select().from(users).where(eq(users.id, req.auth!.sub)).limit(1);
  if (!user || !user.isActive) return res.status(401).json({ error: "Account unavailable" });
  return res.json({ user: publicUser(user) });
});

router.get("/history", requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.auth!.sub;
    const chats = await db.select({ id: conversations.id, sessionId: conversations.sessionId, jurisdiction: conversations.jurisdiction, language: conversations.language, updatedAt: conversations.updatedAt }).from(conversations).where(eq(conversations.userId, uid)).orderBy(desc(conversations.updatedAt)).limit(50);
    const classifications = await db.select({ id: productClassifications.id, productName: productClassifications.productName, category: productClassifications.category, isFromAuthoritativeText: productClassifications.isFromAuthoritativeText, hasNovelModification: productClassifications.hasNovelModification, absRequired: productClassifications.absRequired, classificationResult: productClassifications.classificationResult, createdAt: productClassifications.createdAt }).from(productClassifications).where(eq(productClassifications.userId, uid)).orderBy(desc(productClassifications.createdAt)).limit(30);
    const requests = await db.select({ id: escalationRequests.id, reason: escalationRequests.reason, userQuery: escalationRequests.userQuery, status: escalationRequests.status, createdAt: escalationRequests.createdAt }).from(escalationRequests).where(eq(escalationRequests.userId, uid)).orderBy(desc(escalationRequests.createdAt)).limit(20);
    const myFeedback = await db.select().from(userFeedback).where(eq(userFeedback.userId, uid)).orderBy(desc(userFeedback.createdAt)).limit(30);
    return res.json({ conversations: chats, classifications, requests, feedback: myFeedback });
  } catch (error) { console.error(error); return res.status(500).json({ error: "Could not load history" }); }
});

router.get("/conversations/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid conversation" });
    const [conv] = await db.select().from(conversations).where(eq(conversations.id, id)).limit(1);
    if (!conv) return res.status(404).json({ error: "Conversation not found" });
    if (conv.userId !== req.auth!.sub && req.auth!.role !== "admin") {
      return res.status(403).json({ error: "Access denied" });
    }
    const msgs = await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(messages.createdAt);
    return res.json({ conversation: conv, messages: msgs });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Could not load conversation" });
  }
});

router.post("/feedback", requireAuth, async (req: AuthRequest, res) => {
  try {
    const rating = Number(req.body.rating); const comment = String(req.body.comment || "").trim();
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || comment.length > 3000) return res.status(400).json({ error: "Rating must be 1–5 and comment under 3000 characters" });
    const [row] = await db.insert(userFeedback).values({ userId: req.auth!.sub, rating, comment: comment || null, page: String(req.body.page || "general").slice(0,100) }).returning();
    return res.status(201).json({ feedback: row });
  } catch (error) { console.error(error); return res.status(500).json({ error: "Could not submit feedback" }); }
});

router.get("/admin/overview", requireAuth, requireAdmin, async (_req, res) => {
  try {
    const [[u], [c], [m], [f], [e]] = await Promise.all([
      db.select({ total: count() }).from(users).where(eq(users.role, "user")),
      db.select({ total: count() }).from(conversations), db.select({ total: count() }).from(messages),
      db.select({ total: count() }).from(userFeedback), db.select({ total: count() }).from(escalationRequests),
    ]);
    const recentUsers = await db.select({ id: users.id, name: users.name, email: users.email, createdAt: users.createdAt }).from(users).orderBy(desc(users.createdAt)).limit(10);
    const feedback = await db.select({ id: userFeedback.id, userId: userFeedback.userId, rating: userFeedback.rating, comment: userFeedback.comment, status: userFeedback.status, createdAt: userFeedback.createdAt, email: users.email, name: users.name }).from(userFeedback).leftJoin(users, eq(userFeedback.userId, users.id)).orderBy(desc(userFeedback.createdAt)).limit(30);
    const recentConversations = await db.select({ id: conversations.id, sessionId: conversations.sessionId, updatedAt: conversations.updatedAt, email: users.email, name: users.name }).from(conversations).leftJoin(users, eq(conversations.userId, users.id)).orderBy(desc(conversations.updatedAt)).limit(30);
    const escalations = await db.select().from(escalationRequests).orderBy(desc(escalationRequests.createdAt)).limit(30);
    return res.json({ stats: { users: u.total, conversations: c.total, messages: m.total, feedback: f.total, escalations: e.total }, recentUsers, feedback, recentConversations, escalations });
  } catch (error) { console.error(error); return res.status(500).json({ error: "Could not load admin dashboard" }); }
});

router.get("/admin/conversations/:id", requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid conversation" });
  const [conversation] = await db.select().from(conversations).where(eq(conversations.id, id)).limit(1);
  if (!conversation) return res.status(404).json({ error: "Conversation not found" });
  const history = await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(messages.createdAt);
  return res.json({ conversation, messages: history });
});

router.patch("/admin/feedback/:id", requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id); const status = String(req.body.status || "");
  if (!Number.isInteger(id) || !["new", "reviewed", "resolved"].includes(status)) return res.status(400).json({ error: "Invalid feedback status" });
  const [row] = await db.update(userFeedback).set({ status }).where(eq(userFeedback.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Feedback not found" });
  return res.json({ feedback: row });
});

router.patch("/admin/escalations/:id", requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id); const status = String(req.body.status || "");
  if (!Number.isInteger(id) || !["pending", "in_review", "contacted", "resolved"].includes(status)) {
    return res.status(400).json({ error: "Invalid escalation status" });
  }
  const [row] = await db.update(escalationRequests).set({ status }).where(eq(escalationRequests.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Escalation request not found" });
  return res.json({ escalation: row });
});

export default router;

export async function bootstrapAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  if (password.length < 12) throw new Error("ADMIN_PASSWORD must contain at least 12 characters");
  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing) {
    if (existing.role !== "admin") await db.update(users).set({ role: "admin", updatedAt: new Date() }).where(eq(users.id, existing.id));
    return;
  }
  await db.insert(users).values({ name: "Administrator", email, passwordHash: await hashPassword(password), role: "admin" });
}
