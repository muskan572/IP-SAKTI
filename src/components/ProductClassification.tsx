
import { useState } from "react";
import { getToken } from "../lib/auth";
import {
  classificationQuestions,
  classifyProduct,
  type ClassificationResult,
} from "../lib/classification";

const styles: Record<string, React.CSSProperties> = {
  page: {
    maxWidth: 1050,
    margin: "35px auto",
    padding: "24px",
    color: "#30483d",
  },
  heading: {
    color: "#30483d",
    fontSize: 30,
    textAlign: "center",
    marginBottom: 10,
  },
  subtitle: {
    textAlign: "center",
    color: "#68766e",
    marginBottom: 30,
  },
  card: {
    background: "#ffffff",
    border: "1px solid #e8e2d6",
    borderRadius: 14,
    padding: 24,
    marginBottom: 20,
    boxShadow: "0 3px 12px rgba(0,0,0,0.05)",
  },
  sectionTitle: {
    color: "#30483d",
    fontSize: 20,
    marginTop: 0,
    marginBottom: 16,
  },
  list: {
    textAlign: "left",
    paddingLeft: 24,
    lineHeight: 1.9,
    color: "#4c5b52",
  },
  button: {
    background: "#30483d",
    color: "#ffffff",
    border: "none",
    borderRadius: 8,
    padding: "13px 24px",
    fontSize: 15,
    cursor: "pointer",
    fontWeight: 600,
  },
};

export default function ProductClassification() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<(ClassificationResult & { aiAnalysis?: string }) | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (classificationQuestions.some((q) => !answers[q.id])) {
      alert("Please answer all questions.");
      return;
    }

    const localRes = classifyProduct(answers);
    setResult(localRes);
    window.scrollTo({ top: 0, behavior: "smooth" });

    try {
      const token = getToken();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/classify", {
        method: "POST",
        headers,
        body: JSON.stringify({
          answers,
          productName: answers.product_name || localRes.categoryLabel,
          sessionId: `classify_${Date.now()}`,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.aiAnalysis) {
          setResult((prev) => (prev ? { ...prev, aiAnalysis: data.aiAnalysis } : prev));
        }
      }
    } catch (err) {
      console.error("Classification save failed:", err);
    }
  }

  function handleReset() {
    setAnswers({});
    setResult(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main style={styles.page}>
      <h1 style={styles.heading}>Ayurvedic Product Classification</h1>

      <p style={styles.subtitle}>
        Classify your Ayurvedic product and understand its regulatory
        and intellectual property requirements.
      </p>

      {!result ? (
        <form onSubmit={handleSubmit}>
          {classificationQuestions.map((q, index) => (
            <div key={q.id} style={styles.card}>
              <h3 style={styles.sectionTitle}>
                {index + 1}. {q.question}
              </h3>

              {q.helpText && <p>{q.helpText}</p>}

              <select
                value={answers[q.id] || ""}
                onChange={(e) =>
                  setAnswers((previous) => ({
                    ...previous,
                    [q.id]: e.target.value,
                  }))
                }
                required
                style={{
                  width: "100%",
                  padding: 14,
                  borderRadius: 8,
                  border: "1px solid #c9d1ca",
                  fontSize: 15,
                  background: "#fff",
                  color: "#30483d",
                }}
              >
                <option value="">Select an answer</option>
                {q.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          ))}

          <div style={{ textAlign: "center", marginTop: 25 }}>
            <button type="submit" style={styles.button}>
              Classify Product
            </button>
          </div>
        </form>
      ) : (
        <div>
          <div
            style={{
              ...styles.card,
              background: "#30483d",
              color: "#ffffff",
              textAlign: "center",
              padding: 32,
            }}
          >
            <p style={{ color: "#f4c46b", fontWeight: 600 }}>
              CLASSIFICATION RESULT
            </p>

            <h2 style={{ color: "#ffffff", fontSize: 27 }}>
              {result.categoryLabel}
            </h2>

            <p style={{ lineHeight: 1.7 }}>
              {result.description}
            </p>

            <div
              style={{
                display: "inline-block",
                background: "#ffffff",
                color: "#30483d",
                padding: "12px 22px",
                borderRadius: 10,
                marginTop: 12,
              }}
            >
              <strong>Confidence: {result.classificationConfidence}%</strong>
            </div>
          </div>

          <div style={styles.card}>
            <h3 style={styles.sectionTitle}>Regulatory Requirements</h3>
            <ul style={styles.list}>
              {result.regulatoryRequirements.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div style={styles.card}>
            <h3 style={styles.sectionTitle}>Intellectual Property Options</h3>

            {result.ipOptions.map((item, i) => (
              <div
                key={i}
                style={{
                  padding: "14px 0",
                  borderBottom: "1px solid #eee",
                }}
              >
                <strong style={{ color: "#b47a24" }}>
                  {item.type}: {item.applicability}
                </strong>
                <p style={{ color: "#58665d", lineHeight: 1.7 }}>
                  {item.details}
                </p>
              </div>
            ))}
          </div>

          <div style={styles.card}>
            <h3 style={styles.sectionTitle}>
              Access and Benefit Sharing (ABS)
            </h3>
            <p style={{ lineHeight: 1.8 }}>{result.absDetails}</p>
            <strong>ABS Level: {result.absLevel}</strong>
          </div>

          <div style={styles.card}>
            <h3 style={styles.sectionTitle}>TKDL Relevance</h3>
            <p style={{ lineHeight: 1.8 }}>{result.tkdlRelevance}</p>
          </div>

          {result.aiAnalysis && (
            <div
              style={{
                ...styles.card,
                background: "#f0fdf4",
                borderColor: "#86efac",
              }}
            >
              <h3 style={{ ...styles.sectionTitle, color: "#166534" }}>
                AI Regulatory & Patent Analysis
              </h3>
              <p style={{ lineHeight: 1.8, color: "#14532d", whiteSpace: "pre-wrap" }}>
                {result.aiAnalysis}
              </p>
            </div>
          )}

          <div style={styles.card}>
            <h3 style={styles.sectionTitle}>Key Statutes</h3>
            <ul style={styles.list}>
              {result.keyStatutes.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          {result.uncertaintyFlags.length > 0 && (
            <div style={styles.card}>
              <h3 style={styles.sectionTitle}>Uncertainty Flags</h3>
              <ul style={styles.list}>
                {result.uncertaintyFlags.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {result.humanReviewRecommended && (
            <div
              style={{
                ...styles.card,
                background: "#fff8e9",
                borderColor: "#e8c77d",
              }}
            >
              <strong>Expert Review Recommended</strong>
              <p>
                Please consult a qualified regulatory or IP professional
                before making compliance decisions.
              </p>
            </div>
          )}

          <div style={{ textAlign: "center", margin: "30px 0" }}>
            <button onClick={handleReset} style={styles.button}>
              Classify Another Product
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
