import { Router } from "express";
import { sql } from "drizzle-orm";

import { db } from "../../src/db";
import { knowledgeDocuments, verificationLog } from "../../src/db/schema";

import { verifyAllSources } from "../../src/lib/source-verifier";

const router = Router();

// GET: Return current corpus stats and verification status
router.get("/", async (_req, res) => {
  try {
    const stats = await db
      .select({
        total: sql<number>`count(*)`,
        currentVersions: sql<number>`count(*) filter (where is_current_version = true)`,
        primarySources: sql<number>`count(*) filter (where authority_level = 'primary')`,
        secondarySources: sql<number>`count(*) filter (where authority_level = 'secondary')`,
        tertiarySources: sql<number>`count(*) filter (where authority_level = 'tertiary')`,
        indiaCount: sql<number>`count(*) filter (where jurisdiction = 'india')`,
        intlCount: sql<number>`count(*) filter (where jurisdiction = 'international')`,
        verified: sql<number>`count(*) filter (where verification_status = 'verified')`,
        unverified: sql<number>`count(*) filter (where verification_status = 'unverified' OR verification_status IS NULL)`,
        unreachable: sql<number>`count(*) filter (where verification_status = 'unreachable')`,
        withUrl: sql<number>`count(*) filter (where source_url IS NOT NULL AND source_url != '')`,
        lastVerified: sql<string>`max(last_verified_at)`,
      })
      .from(knowledgeDocuments);

    const recentVerifications = await db
      .select({
        id: verificationLog.id,
        documentId: verificationLog.documentId,
        sourceUrl: verificationLog.sourceUrl,
        httpStatus: verificationLog.httpStatus,
        reachable: verificationLog.reachable,
        contentChanged: verificationLog.contentChanged,
        verifiedAt: verificationLog.verifiedAt,
        note: verificationLog.note,
      })
      .from(verificationLog)
      .orderBy(sql`verified_at DESC`)
      .limit(20);

    const s = stats[0];

    if (!s) {
      return res.status(500).json({
        error: "Verification statistics unavailable",
      });
    }

    return res.json({
      corpus: {
        totalDocuments: Number(s.total),
        currentVersions: Number(s.currentVersions),
        primarySources: Number(s.primarySources),
        secondarySources: Number(s.secondarySources),
        tertiarySources: Number(s.tertiarySources),
        indiaDocuments: Number(s.indiaCount),
        internationalDocuments: Number(s.intlCount),
        withSourceUrl: Number(s.withUrl),
      },
      verification: {
        verified: Number(s.verified),
        unverified: Number(s.unverified),
        unreachable: Number(s.unreachable),
        lastVerifiedAt: s.lastVerified || null,
      },
      recentVerifications,
      officialSources: [
        {
          name: "IP India",
          url: "https://ipindia.gov.in",
          coverage: "Patents, TM, Designs, GI",
        },
        {
          name: "National Biodiversity Authority",
          url: "https://nbaindia.org",
          coverage: "ABS, BD Act",
        },
        {
          name: "CDSCO",
          url: "https://cdsco.gov.in",
          coverage: "Drug regulation",
        },
        {
          name: "FSSAI",
          url: "https://fssai.gov.in",
          coverage: "Food/Nutraceutical",
        },
        {
          name: "TKDL",
          url: "https://tkdl.res.in",
          coverage: "Traditional Knowledge",
        },
        {
          name: "WIPO",
          url: "https://www.wipo.int",
          coverage: "International IP",
        },
        {
          name: "WTO",
          url: "https://www.wto.org",
          coverage: "TRIPS",
        },
        {
          name: "CBD",
          url: "https://www.cbd.int",
          coverage: "Nagoya Protocol",
        },
      ],
    });
  } catch (error) {
    console.error("Verification stats error:", error);
    return res.status(500).json({
      error: "Failed to get stats",
    });
  }
});

// POST: Trigger actual source verification
router.post("/", async (_req, res) => {
  try {
    const result = await verifyAllSources();

    return res.json({
      message: "Source verification complete",
      ...result,
    });
  } catch (error) {
    console.error("Verification error:", error);
    return res.status(500).json({
      error: "Verification failed",
    });
  }
});

export default router;
