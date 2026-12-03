import "./server";

async function runE2ETest() {
  console.log("=== Starting End-to-End System Test ===");

  // Wait 2 seconds for server to be ready
  await new Promise((resolve) => setTimeout(resolve, 2000));

  const baseUrl = "http://localhost:5000";

  // 1. Test root endpoint
  const rootRes = await fetch(`${baseUrl}/`);
  console.log("1. Root Endpoint Status:", rootRes.status);
  if (rootRes.status !== 200) throw new Error("Root endpoint failed");

  // 2. Test User Signup
  const testEmail = `testuser_${Date.now()}@example.com`;
  const testPassword = "Password123!";
  const testName = "Pooja Sharma";

  console.log("2. Testing User Signup with:", testEmail);
  const signupRes = await fetch(`${baseUrl}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: testName,
      email: testEmail,
      password: testPassword,
    }),
  });
  const signupData = await signupRes.json();
  console.log("Signup status:", signupRes.status, "User ID:", signupData.user?.id);
  if (!signupRes.ok || !signupData.token) throw new Error("Signup failed");

  const userToken = signupData.token;

  // 3. Test Chat Query with User Token (Activity Tracking)
  console.log("3. Testing /api/chat with User Token...");
  const chatRes = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${userToken}`,
    },
    body: JSON.stringify({
      query: "Can I patent a classical Ayurvedic decoction of Ashwagandha and Tulsi under Indian law?",
      jurisdiction: "india",
      language: "en",
    }),
  });
  const chatData = await chatRes.json();
  console.log("Chat status:", chatRes.status);
  console.log("Chat Conversation ID:", chatData.conversationId);
  console.log("Chat Answer Preview:", chatData.answer?.substring(0, 100) + "...");
  if (!chatRes.ok || !chatData.conversationId) throw new Error("Chat query failed");

  // 4. Test User Classification with User Token
  console.log("4. Testing /api/classify with User Token...");
  const classifyRes = await fetch(`${baseUrl}/api/classify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${userToken}`,
    },
    body: JSON.stringify({
      productName: "Herbal Joint Relief Oil",
      answers: {
        source: "yes_classical",
        novelty: "no_novelty",
        biological_resource: "yes",
        intended_use: "therapeutic",
      },
      language: "en",
    }),
  });
  const classifyData = await classifyRes.json();
  console.log("Classify status:", classifyRes.status, "Category:", classifyData.category);
  if (!classifyRes.ok) throw new Error("Classify failed");

  // 5. Test User Feedback Submission
  console.log("5. Testing /api/auth/feedback submission...");
  const feedbackRes = await fetch(`${baseUrl}/api/auth/feedback`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${userToken}`,
    },
    body: JSON.stringify({
      rating: 5,
      comment: "Very helpful and accurate citations for Section 3(p) of Indian Patents Act!",
      page: "chat",
    }),
  });
  const feedbackData = await feedbackRes.json();
  console.log("Feedback status:", feedbackRes.status, "Feedback ID:", feedbackData.feedback?.id);
  if (!feedbackRes.ok || !feedbackData.feedback?.id) throw new Error("Feedback submission failed");
  const feedbackId = feedbackData.feedback.id;

  // 6. Test User History Retrieval (/api/auth/history)
  console.log("6. Verifying User History...");
  const historyRes = await fetch(`${baseUrl}/api/auth/history`, {
    headers: { Authorization: `Bearer ${userToken}` },
  });
  const historyData = await historyRes.json();
  console.log("History retrieved:", {
    conversationsCount: historyData.conversations?.length,
    classificationsCount: historyData.classifications?.length,
    feedbackCount: historyData.feedback?.length,
  });
  if (
    !historyData.conversations?.length ||
    !historyData.classifications?.length ||
    !historyData.feedback?.length
  ) {
    throw new Error("History verification failed: items not saved in user history!");
  }

  // 7. Test Admin Login & Overview
  console.log("7. Testing Administrator Access...");
  const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "MyStrongAdminPassword123!";

  const adminLoginRes = await fetch(`${baseUrl}/api/auth/admin-login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: adminEmail,
      password: adminPassword,
    }),
  });
  const adminLoginData = await adminLoginRes.json();
  console.log("Admin login status:", adminLoginRes.status, "Role:", adminLoginData.user?.role);
  if (!adminLoginRes.ok || adminLoginData.user?.role !== "admin") {
    throw new Error("Admin login failed");
  }
  const adminToken = adminLoginData.token;

  // 8. Admin Overview Check
  console.log("8. Testing /api/auth/admin/overview...");
  const overviewRes = await fetch(`${baseUrl}/api/auth/admin/overview`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const overviewData = await overviewRes.json();
  console.log("Admin Overview Stats:", overviewData.stats);
  const foundFeedback = overviewData.feedback?.find((f: any) => f.id === feedbackId);
  console.log(
    "User Feedback in Admin Overview:",
    foundFeedback ? `Found! Comment: "${foundFeedback.comment}" from ${foundFeedback.name}` : "NOT FOUND"
  );
  if (!foundFeedback) throw new Error("Admin cannot see user feedback!");

  // 9. Admin updates feedback status to 'reviewed'
  console.log("9. Admin reviewing feedback...");
  const patchFeedbackRes = await fetch(`${baseUrl}/api/auth/admin/feedback/${feedbackId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ status: "reviewed" }),
  });
  const patchData = await patchFeedbackRes.json();
  console.log("Updated feedback status:", patchData.feedback?.status);
  if (patchData.feedback?.status !== "reviewed") throw new Error("Feedback status update failed");

  console.log("\n=======================================================");
  console.log("🎉 ALL END-TO-END TESTS PASSED WITH 100% SUCCESS!");
  console.log("=======================================================");
  process.exit(0);
}

runE2ETest().catch((err) => {
  console.error("❌ E2E TEST FAILED:", err);
  process.exit(1);
});
