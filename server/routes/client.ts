import { Router, type Request, type Response } from "express";
import { db } from "../../src/db";
import {
  organizations,
  orgMembers,
  clientProducts,
  clientIPAssets,
  clientDocuments,
  clientCompliance,
  auditLog,
} from "../../src/db/schema";
import { eq, and } from "drizzle-orm";
import { orchestrateQuery } from "../../src/lib/agents";
import { cosineSim, generateLocalEmbedding } from "../../src/lib/embeddings";

const router = Router();

// ===== ORGANIZATION =====
router.get("/org", async (req: Request, res: Response) => {
  try {
    const slug = String(req.query.slug || "");
    if (!slug) return res.status(400).json({ error: "slug required" });

    const org = await db
      .select()
      .from(organizations)
      .where(eq(organizations.slug, slug))
      .limit(1);

    if (org.length === 0) return res.status(404).json({ error: "Organization not found" });

    const members = await db.select().from(orgMembers).where(eq(orgMembers.orgId, org[0].id));
    return res.json({ organization: org[0], members });
  } catch (error) {
    console.error("Org fetch error:", error);
    return res.status(500).json({ error: "Failed to fetch organization" });
  }
});

router.post("/org", async (req: Request, res: Response) => {
  try {
    const { name, orgType, description, contactEmail, contactPhone, targetMarkets, ownerName, ownerEmail } = req.body;

    if (!name || !orgType || !ownerName || !ownerEmail) {
      return res.status(400).json({ error: "name, orgType, ownerName, ownerEmail required" });
    }

    const slug =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .substring(0, 80) +
      "-" +
      Date.now().toString(36);

    const [org] = await db
      .insert(organizations)
      .values({
        name,
        slug,
        orgType,
        description: description || null,
        contactEmail: contactEmail || null,
        contactPhone: contactPhone || null,
        targetMarkets: targetMarkets || ["india"],
      })
      .returning();

    await db.insert(orgMembers).values({
      orgId: org.id,
      name: ownerName,
      email: ownerEmail,
      role: "owner",
    });

    return res.json({ organization: org, slug: org.slug });
  } catch (error) {
    console.error("Org create error:", error);
    return res.status(500).json({ error: "Failed to create organization" });
  }
});

// ===== PRODUCTS =====
router.get("/products", async (req: Request, res: Response) => {
  try {
    const orgId = Number(req.query.orgId);
    if (!orgId) return res.status(400).json({ error: "orgId required" });

    const products = await db.select().from(clientProducts).where(eq(clientProducts.orgId, orgId));

    const enriched = await Promise.all(
      products.map(async (p) => {
        const ipAssets = await db
          .select()
          .from(clientIPAssets)
          .where(and(eq(clientIPAssets.orgId, orgId), eq(clientIPAssets.productId, p.id)));
        const compliance = await db
          .select()
          .from(clientCompliance)
          .where(and(eq(clientCompliance.orgId, orgId), eq(clientCompliance.productId, p.id)));
        return { ...p, ipAssets, compliance };
      })
    );

    return res.json({ products: enriched });
  } catch (error) {
    console.error("Products fetch error:", error);
    return res.status(500).json({ error: "Failed to fetch products" });
  }
});

router.post("/products", async (req: Request, res: Response) => {
  try {
    const { orgId, name, description, category, ingredients, therapeuticClaims, targetMarkets } = req.body;

    if (!orgId || !name) return res.status(400).json({ error: "orgId, name required" });

    const [product] = await db
      .insert(clientProducts)
      .values({
        orgId: Number(orgId),
        name,
        description: description || null,
        category: category || null,
        ingredients: ingredients || null,
        therapeuticClaims: therapeuticClaims || null,
        targetMarkets: targetMarkets || null,
      })
      .returning();

    const complianceItems = [];
    if (category === "classical" || category === "proprietary" || category === "new_drug") {
      complianceItems.push({ type: "manufacturing_license", desc: "D&C Act Manufacturing License (Rule 158-B)" });
      complianceItems.push({ type: "gmp_cert", desc: "GMP Compliance Certificate (Schedule T)" });
    }
    if (category === "nutraceutical") {
      complianceItems.push({ type: "fssai_license", desc: "FSSAI License for Ayurveda-Aahar" });
    }
    complianceItems.push({ type: "abs_clearance", desc: "ABS Compliance — NBA/SBB clearance if using Indian biological resources" });

    for (const item of complianceItems) {
      await db.insert(clientCompliance).values({
        orgId: Number(orgId),
        productId: product.id,
        requirementType: item.type,
        description: item.desc,
        status: "pending",
      });
    }

    return res.json({ product });
  } catch (error) {
    console.error("Product create error:", error);
    return res.status(500).json({ error: "Failed to create product" });
  }
});

// ===== IP ASSETS =====
router.get("/ip-assets", async (req: Request, res: Response) => {
  try {
    const orgId = Number(req.query.orgId);
    if (!orgId) return res.status(400).json({ error: "orgId required" });
    const assets = await db.select().from(clientIPAssets).where(eq(clientIPAssets.orgId, orgId));
    return res.json({ ipAssets: assets });
  } catch (error) {
    console.error("IP assets fetch error:", error);
    return res.status(500).json({ error: "Failed to fetch IP assets" });
  }
});

router.post("/ip-assets", async (req: Request, res: Response) => {
  try {
    const { orgId, productId, ipType, status, title, applicationNumber, registrationNumber, filingDate, grantDate, expiryDate, jurisdiction, notes } = req.body;
    if (!orgId || !ipType || !status || !title) {
      return res.status(400).json({ error: "orgId, ipType, status, title required" });
    }
    const [asset] = await db
      .insert(clientIPAssets)
      .values({
        orgId: Number(orgId),
        productId: productId ? Number(productId) : null,
        ipType,
        status,
        title,
        applicationNumber: applicationNumber || null,
        registrationNumber: registrationNumber || null,
        filingDate: filingDate || null,
        grantDate: grantDate || null,
        expiryDate: expiryDate || null,
        jurisdiction: jurisdiction || "india",
        notes: notes || null,
      })
      .returning();
    return res.json({ ipAsset: asset });
  } catch (error) {
    console.error("IP asset create error:", error);
    return res.status(500).json({ error: "Failed to save IP asset" });
  }
});

// ===== CLIENT DOCUMENTS =====
router.get("/documents", async (req: Request, res: Response) => {
  try {
    const orgId = Number(req.query.orgId);
    if (!orgId) return res.status(400).json({ error: "orgId required" });
    const docs = await db
      .select({
        id: clientDocuments.id,
        orgId: clientDocuments.orgId,
        productId: clientDocuments.productId,
        title: clientDocuments.title,
        docType: clientDocuments.docType,
        tags: clientDocuments.tags,
        createdAt: clientDocuments.createdAt,
      })
      .from(clientDocuments)
      .where(eq(clientDocuments.orgId, orgId));
    return res.json({ documents: docs });
  } catch (error) {
    console.error("Client documents fetch error:", error);
    return res.status(500).json({ error: "Failed to fetch client documents" });
  }
});

router.post("/documents", async (req: Request, res: Response) => {
  try {
    const { orgId, productId, title, docType, content, tags } = req.body;
    if (!orgId || !title || !docType || !content) {
      return res.status(400).json({ error: "orgId, title, docType, content required" });
    }
    const embedding = generateLocalEmbedding(`${title} ${tags || ""} ${content}`);
    const [doc] = await db
      .insert(clientDocuments)
      .values({
        orgId: Number(orgId),
        productId: productId ? Number(productId) : null,
        title,
        docType,
        content,
        tags: tags || null,
        embedding,
      })
      .returning({ id: clientDocuments.id, title: clientDocuments.title });
    return res.json({ document: doc });
  } catch (error) {
    console.error("Client document upload error:", error);
    return res.status(500).json({ error: "Failed to save client document" });
  }
});

// ===== CLIENT CHAT =====
router.post("/chat", async (req: Request, res: Response) => {
  try {
    const { query, jurisdiction = "india", orgId, language = "en" } = req.body;

    if (!query || !orgId) {
      return res.status(400).json({ error: "query and orgId required" });
    }

    const [org] = await db.select().from(organizations).where(eq(organizations.id, Number(orgId))).limit(1);
    if (!org) return res.status(404).json({ error: "Organization not found" });

    const products = await db.select().from(clientProducts).where(eq(clientProducts.orgId, Number(orgId)));
    const ipAssets = await db.select().from(clientIPAssets).where(eq(clientIPAssets.orgId, Number(orgId)));
    const compliance = await db.select().from(clientCompliance).where(eq(clientCompliance.orgId, Number(orgId)));

    const clientDocs = await db.select().from(clientDocuments).where(eq(clientDocuments.orgId, Number(orgId)));
    const queryEmb = generateLocalEmbedding(query);
    const relevantClientDocs = clientDocs
      .filter((d) => d.embedding)
      .map((d) => ({
        ...d,
        similarity: cosineSim(queryEmb, d.embedding as number[]),
      }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 3);

    const clientContext = [
      `ORGANIZATION: ${org.name} (${org.orgType})`,
      `Target Markets: ${JSON.stringify(org.targetMarkets || ["india"])}`,
      products.length > 0 ? `PRODUCTS (${products.length}): ${products.map((p) => `${p.name} [${p.category || "unclassified"}]`).join(", ")}` : "",
      ipAssets.length > 0 ? `IP PORTFOLIO (${ipAssets.length}): ${ipAssets.map((a) => `${a.ipType}: ${a.title} (${a.status})`).join("; ")}` : "",
      compliance.length > 0 ? `COMPLIANCE ITEMS: ${compliance.filter((c) => c.status !== "completed").map((c) => `${c.requirementType}: ${c.status}`).join("; ")}` : "",
      relevantClientDocs.length > 0 ? `RELEVANT CLIENT DOCUMENTS:\n${relevantClientDocs.map((d) => `- ${d.title}: ${d.content.substring(0, 200)}...`).join("\n")}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await db.insert(auditLog).values({
        sessionId: `org_${orgId}`,
        action: "client_chat",
        details: { orgId, orgName: org.name, query: query.substring(0, 200) },
      });
    } catch {
      // Non-critical
    }

    const enrichedQuery = `[CLIENT CONTEXT: ${org.name} (${org.orgType}), markets: ${JSON.stringify(org.targetMarkets || ["india"])}]\n\n${clientContext}\n\nUSER QUESTION: ${query}`;
    const result = await orchestrateQuery(enrichedQuery, jurisdiction, language);

    const uniqueCitations = [...new Set(result.agentResults.flatMap((a) => a.citations))].map((c) => ({
      citation: c,
      title: c.split(";")[0].trim(),
      sourceUrl: null as string | null,
      relevance: "High",
    }));

    return res.json({
      answer: result.answer,
      citations: uniqueCitations,
      confidence: result.overallConfidence,
      confidenceBreakdown: result.confidenceBreakdown,
      jurisdiction,
      suggestEscalation: result.suggestEscalation,
      escalationReason: result.escalationReason,
      reasoning: result.reasoning,
      model: "nemotron-3-ultra-client-aware",
      retrievedDocs: result.docsRetrieved,
      agentTrace: result.agentResults.map((a) => ({
        name: a.agentName,
        confidence: a.confidence,
        uncertainties: a.uncertainties,
      })),
      uncertainties: result.uncertainties,
      contradictions: result.contradictions,
      clientContext: {
        orgName: org.name,
        orgType: org.orgType,
        productsCount: products.length,
        ipAssetsCount: ipAssets.length,
        pendingCompliance: compliance.filter((c) => c.status === "pending").length,
        clientDocsUsed: relevantClientDocs.length,
      },
    });
  } catch (error) {
    console.error("Client chat route error:", error);
    return res.status(500).json({ error: "Failed to process client chat query" });
  }
});

export default router;
