import "dotenv/config";
import { db } from "../src/db";
import { knowledgeDocuments, knowledgeRelations, legalEntities } from "../src/db/schema";
import { knowledgeSeed } from "../src/lib/knowledge-seed";
import { sql } from "drizzle-orm";
import { generateLocalEmbedding } from "../src/lib/embeddings";
import * as crypto from "crypto";

export async function runSeed() {
  console.log("Checking knowledge base in database...");
  const existing = await db.select({ count: sql<number>`count(*)` }).from(knowledgeDocuments);
  const count = Number(existing[0]?.count || 0);

  if (count >= knowledgeSeed.length) {
    console.log(`Knowledge base already seeded with ${count} entries.`);
    return;
  }

  console.log(`Seeding knowledge base with ${knowledgeSeed.length} entries...`);

  if (count > 0) {
    await db.execute(sql`TRUNCATE knowledge_documents, knowledge_relations, legal_entities, entity_document_links RESTART IDENTITY CASCADE`);
  }

  const insertedIds: number[] = [];
  for (const entry of knowledgeSeed) {
    const searchTokens = [
      entry.title,
      entry.tags.replace(/,/g, " "),
      entry.citation,
      entry.category,
      entry.ipType
    ].join(" ").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/)
      .filter(w => w.length > 2)
      .filter((v, i, a) => a.indexOf(v) === i)
      .join(" ");

    const embeddingText = `${entry.title} ${entry.tags} ${entry.content}`;
    const embedding = generateLocalEmbedding(embeddingText);
    const contentHash = crypto.createHash("sha256").update(entry.content).digest("hex");

    const result = await db.insert(knowledgeDocuments).values({
      title: entry.title,
      category: entry.category,
      jurisdiction: entry.jurisdiction,
      ipType: entry.ipType,
      content: entry.content,
      citation: entry.citation,
      sourceUrl: entry.sourceUrl || null,
      version: entry.version || null,
      effectiveDate: entry.effectiveDate || null,
      tags: entry.tags,
      searchTokens,
      embedding,
      contentHash,
      verificationStatus: "unverified",
      authorityLevel: entry.authorityLevel || (
        entry.category === "statute" ? "primary" :
        entry.category === "rule" ? "secondary" :
        entry.category === "treaty" ? "primary" : "tertiary"
      ),
      enactingBody: entry.enactingBody || null,
      isCurrentVersion: true,
    }).returning({ id: knowledgeDocuments.id });

    insertedIds.push(result[0].id);
  }

  console.log(`Inserted ${insertedIds.length} knowledge documents.`);

  // Build relationships
  try {
    const docs = await db.select({
      id: knowledgeDocuments.id,
      ipType: knowledgeDocuments.ipType,
      jurisdiction: knowledgeDocuments.jurisdiction,
      category: knowledgeDocuments.category,
      tags: knowledgeDocuments.tags,
      title: knowledgeDocuments.title,
    }).from(knowledgeDocuments);

    for (let i = 0; i < docs.length; i++) {
      for (let j = i + 1; j < docs.length; j++) {
        const a = docs[i], b = docs[j];
        let relType: string | null = null;
        let desc = "";

        if (a.ipType === b.ipType && a.jurisdiction === b.jurisdiction) {
          relType = "complements";
          desc = `Related ${a.ipType} provisions in ${a.jurisdiction}`;
        } else if ((a.ipType === "abs" && b.ipType === "patent") || (a.ipType === "patent" && b.ipType === "abs")) {
          relType = "references";
          desc = "ABS compliance required before IP filing (BD Act Section 6(1))";
        } else if ((a.ipType === "regulatory" && b.ipType === "patent") || (a.ipType === "patent" && b.ipType === "regulatory")) {
          relType = "implements";
          desc = "Regulatory classification affects patentability assessment";
        } else if (a.tags?.includes("2023_amendment") && b.ipType === "abs" && !b.tags?.includes("2023_amendment")) {
          relType = "amends";
          desc = "2023 BD Amendment modifies earlier ABS provisions";
        } else if (a.category === "case_law" && b.category === "statute" && a.ipType === b.ipType) {
          relType = "references";
          desc = "Case law interprets statutory provisions";
        }

        if (relType) {
          await db.insert(knowledgeRelations).values({
            sourceDocId: a.id,
            targetDocId: b.id,
            relationType: relType,
            description: desc,
          });
        }
      }
    }
    console.log("Built knowledge graph relationships.");
  } catch (e) {
    console.error("Relationship error:", e);
  }

  // Legal entities
  try {
    const entities = [
      { entityType: "authority", name: "Indian Patent Office", shortName: "IPO", jurisdiction: "india" },
      { entityType: "authority", name: "National Biodiversity Authority", shortName: "NBA", jurisdiction: "india" },
      { entityType: "authority", name: "CGPDTM", shortName: "CGPDTM", jurisdiction: "india" },
      { entityType: "authority", name: "GI Registry Chennai", shortName: "GI Registry", jurisdiction: "india" },
      { entityType: "authority", name: "FSSAI", shortName: "FSSAI", jurisdiction: "india" },
      { entityType: "authority", name: "CDSCO", shortName: "CDSCO", jurisdiction: "india" },
      { entityType: "authority", name: "WIPO", shortName: "WIPO", jurisdiction: "international" },
      { entityType: "authority", name: "WTO", shortName: "WTO", jurisdiction: "international" },
      { entityType: "product_category", name: "Classical Ayurvedic Medicine", shortName: "classical", jurisdiction: "india" },
      { entityType: "product_category", name: "Proprietary Ayurvedic Medicine", shortName: "proprietary", jurisdiction: "india" },
      { entityType: "product_category", name: "New Ayurvedic Drug", shortName: "new_drug", jurisdiction: "india" },
      { entityType: "product_category", name: "Phytopharmaceutical", shortName: "phytopharma", jurisdiction: "india" },
      { entityType: "product_category", name: "Ayurveda-Aahar", shortName: "nutraceutical", jurisdiction: "india" },
      { entityType: "product_category", name: "Ayurvedic Cosmetic", shortName: "cosmetic", jurisdiction: "india" },
    ];
    for (const ent of entities) {
      await db.insert(legalEntities).values(ent);
    }
    console.log("Seeded legal entities.");
  } catch (e) {
    console.error("Legal entities error:", e);
  }
}

if (process.argv[1]?.endsWith("seed.ts") || process.argv[1]?.endsWith("seed.js")) {
  runSeed().then(() => {
    console.log("Seeding complete!");
    process.exit(0);
  }).catch((err) => {
    console.error("Seeding failed:", err);
    process.exit(1);
  });
}
