import assert from "node:assert/strict";

const BASE_URL = (process.env.BASE_URL || "http://127.0.0.1:3099").replace(/\/$/, "");

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`FAIL: ${name}`);
    console.error(err);
  }
}

async function requestJson(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`Expected JSON from ${path} (${res.status}), got: ${text.slice(0, 200)}`);
  }
  return { status: res.status, json };
}

function assertErrorEnvelope(json, expectedCode) {
  assert.ok(json && typeof json === "object", "Error body must be an object");
  assert.ok(json.error && typeof json.error === "object", "Error body must have .error");
  assert.equal(typeof json.error.code, "string", "error.code must be a string");
  assert.equal(typeof json.error.message, "string", "error.message must be a string");
  assert.ok(json.error.message.length > 0, "error.message must be non-empty");
  // Ensure no stack trace or internal path leak
  assert.ok(!json.error.message.includes("at "), "error.message must not leak stack trace");
  if (expectedCode) {
    assert.equal(json.error.code, expectedCode);
  }
}

async function run() {
  // 1. Page route probes
  for (const pagePath of ["/", "/select", "/contact", "/admin"]) {
    await test(`GET ${pagePath} returns 200 HTML`, async () => {
      const res = await fetch(`${BASE_URL}${pagePath}`);
      assert.equal(res.status, 200);
      const html = await res.text();
      assert.ok(html.includes("<html"), `Expected HTML document for ${pagePath}`);
      assert.ok(html.includes("Roofera"), `Expected Roofera branding in ${pagePath}`);
    });
  }

  // 2. Analytics baseline GET + validation + increments
  let initialAnalytics;
  await test("GET /api/analytics returns 200 with contract schema", async () => {
    const { status, json } = await requestJson("/api/analytics", { method: "GET" });
    assert.equal(status, 200);
    assert.ok(json.analytics);
    assert.equal(typeof json.analytics.pageViews["/"], "number");
    assert.equal(typeof json.analytics.funnelSteps.submitted, "number");
    assert.ok(Array.isArray(json.analytics.recentEvents));
    initialAnalytics = json.analytics;
  });

  await test("POST /api/analytics rejects invalid type or target with 400", async () => {
    const badType = await requestJson("/api/analytics", {
      method: "POST",
      body: JSON.stringify({ type: "click", target: "/" }),
    });
    assert.equal(badType.status, 400);
    assertErrorEnvelope(badType.json, "VALIDATION_ERROR");

    const badPage = await requestJson("/api/analytics", {
      method: "POST",
      body: JSON.stringify({ type: "page_view", target: "/nonexistent" }),
    });
    assert.equal(badPage.status, 400);
    assertErrorEnvelope(badPage.json, "VALIDATION_ERROR");

    const badStep = await requestJson("/api/analytics", {
      method: "POST",
      body: JSON.stringify({ type: "funnel_step", target: "step99" }),
    });
    assert.equal(badStep.status, 400);
    assertErrorEnvelope(badStep.json, "VALIDATION_ERROR");
  });

  await test("POST /api/analytics increments page_view and funnel_step and caps recentEvents", async () => {
    const pv = await requestJson("/api/analytics", {
      method: "POST",
      body: JSON.stringify({ type: "page_view", target: "/select" }),
    });
    assert.equal(pv.status, 200);
    assert.equal(
      pv.json.analytics.pageViews["/select"],
      initialAnalytics.pageViews["/select"] + 1
    );

    const fsRes = await requestJson("/api/analytics", {
      method: "POST",
      body: JSON.stringify({ type: "funnel_step", target: "step2" }),
    });
    assert.equal(fsRes.status, 200);
    assert.equal(
      fsRes.json.analytics.funnelSteps.step2,
      initialAnalytics.funnelSteps.step2 + 1
    );
    assert.ok(fsRes.json.analytics.recentEvents.length <= 50);
  });

  // 3. Leads GET, POST validation, POST 201, claim 200 / 409 / reassign 200
  await test("GET /api/leads returns 200 sorted newest first", async () => {
    const { status, json } = await requestJson("/api/leads", { method: "GET" });
    assert.equal(status, 200);
    assert.ok(Array.isArray(json.leads));
    assert.ok(json.leads.length >= 2);
    for (let i = 1; i < json.leads.length; i++) {
      assert.ok(Date.parse(json.leads[i - 1].createdAt) >= Date.parse(json.leads[i].createdAt));
    }
  });

  await test("POST /api/leads returns 400 on malformed JSON or missing required fields", async () => {
    const rawRes = await fetch(`${BASE_URL}/api/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad-json",
    });
    assert.equal(rawRes.status, 400);
    assertErrorEnvelope(await rawRes.json(), "INVALID_JSON");

    const missingCustomer = await requestJson("/api/leads", {
      method: "POST",
      body: JSON.stringify({
        specs: { roofingSystem: "Cliplock", coating: "Colorbond" },
        attachment: null,
        customer: {
          name: "",
          company: "Test Co",
          phone: "012-3456789",
          email: "valid@example.com",
          location: "KL",
          quotationDeadline: "2026-12-31",
        },
      }),
    });
    assert.equal(missingCustomer.status, 400);
    assertErrorEnvelope(missingCustomer.json, "VALIDATION_ERROR");

    const badEmail = await requestJson("/api/leads", {
      method: "POST",
      body: JSON.stringify({
        specs: { roofingSystem: "Cliplock", coating: "Colorbond" },
        attachment: null,
        customer: {
          name: "QA Tester",
          company: "Test Co",
          phone: "012-3456789",
          email: "not-an-email",
          location: "KL",
          quotationDeadline: "2026-12-31",
        },
      }),
    });
    assert.equal(badEmail.status, 400);
    assertErrorEnvelope(badEmail.json, "VALIDATION_ERROR");

    const missingSpecs = await requestJson("/api/leads", {
      method: "POST",
      body: JSON.stringify({
        specs: { roofingSystem: "", coating: "Colorbond" },
        attachment: null,
        customer: {
          name: "QA Tester",
          company: "Test Co",
          phone: "012-3456789",
          email: "qa@example.com",
          location: "KL",
          quotationDeadline: "2026-12-31",
        },
      }),
    });
    assert.equal(missingSpecs.status, 400);
    assertErrorEnvelope(missingSpecs.json, "VALIDATION_ERROR");
  });

  let createdLeadId;
  await test("POST /api/leads creates pending lead (201) and increments submitted analytics", async () => {
    const before = await requestJson("/api/analytics", { method: "GET" });
    const submittedBefore = before.json.analytics.funnelSteps.submitted;

    const { status, json } = await requestJson("/api/leads", {
      method: "POST",
      body: JSON.stringify({
        specs: {
          category: "Warehouse Project",
          roofingSystem: "Standing Seam System",
          insulation: "Rock Wool",
          linearDeck: "Acoustic Perforated Liner",
          cappingFlashing: null,
          foam: "PE Closure Foam Strip",
          coating: "Colorbond",
        },
        attachment: {
          name: "QA_Test_BQ.pdf",
          size: 102400,
          type: "application/pdf",
        },
        customer: {
          name: "QA Regression Lead",
          company: "QA Construction Sdn Bhd",
          phone: "012-9998877",
          email: "qa.lead@example.com",
          location: "Shah Alam, Selangor",
          quotationDeadline: "2027-01-15",
        },
      }),
    });

    assert.equal(status, 201);
    assert.ok(json.lead);
    assert.equal(json.lead.status, "pending");
    assert.equal(json.lead.claimedBy, null);
    assert.equal(json.lead.claimedAt, null);
    assert.equal(json.lead.specs.cappingFlashing, null);
    createdLeadId = json.lead.id;

    const after = await requestJson("/api/analytics", { method: "GET" });
    assert.equal(after.json.analytics.funnelSteps.submitted, submittedBefore + 1);
  });

  await test("POST /api/leads/[id]/claim handles 404, 200 claim, 409 duplicate, and 200 reassign", async () => {
    const notFound = await requestJson("/api/leads/lead-does-not-exist/claim", {
      method: "POST",
      body: JSON.stringify({ agentName: "Marius (Lim Xin Hong)" }),
    });
    assert.equal(notFound.status, 404);
    assertErrorEnvelope(notFound.json, "LEAD_NOT_FOUND");

    const badReassign = await requestJson(`/api/leads/${createdLeadId}/claim`, {
      method: "POST",
      body: JSON.stringify({ agentName: "Marius (Lim Xin Hong)", reassign: "yes" }),
    });
    assert.equal(badReassign.status, 400);
    assertErrorEnvelope(badReassign.json, "VALIDATION_ERROR");

    const firstClaim = await requestJson(`/api/leads/${createdLeadId}/claim`, {
      method: "POST",
      body: JSON.stringify({ agentName: "Marius (Lim Xin Hong)" }),
    });
    assert.equal(firstClaim.status, 200);
    assert.equal(firstClaim.json.lead.status, "claimed");
    assert.equal(firstClaim.json.lead.claimedBy, "Marius (Lim Xin Hong)");
    assert.ok(firstClaim.json.lead.claimedAt);

    const dupClaim = await requestJson(`/api/leads/${createdLeadId}/claim`, {
      method: "POST",
      body: JSON.stringify({ agentName: "Jason Chong" }),
    });
    assert.equal(dupClaim.status, 409);
    assertErrorEnvelope(dupClaim.json, "ALREADY_CLAIMED");

    const reassignClaim = await requestJson(`/api/leads/${createdLeadId}/claim`, {
      method: "POST",
      body: JSON.stringify({ agentName: "Jason Chong", reassign: true }),
    });
    assert.equal(reassignClaim.status, 200);
    assert.equal(reassignClaim.json.lead.status, "claimed");
    assert.equal(reassignClaim.json.lead.claimedBy, "Jason Chong");
  });

  // 4. Contacts CRUD
  await test("GET /api/contacts returns seeded contacts", async () => {
    const { status, json } = await requestJson("/api/contacts", { method: "GET" });
    assert.equal(status, 200);
    assert.ok(Array.isArray(json.contacts));
    assert.ok(json.contacts.some((c) => c.name.includes("Marius")));
    assert.ok(json.contacts.some((c) => c.isHQ === true));
  });

  await test("POST /api/contacts blocks unsafe avatarUrl (javascript:) and invalid email", async () => {
    const xssAvatar = await requestJson("/api/contacts", {
      method: "POST",
      body: JSON.stringify({
        name: "Unsafe Avatar",
        role: "Tester",
        department: "QA",
        phone: "012-0000000",
        whatsapp: "60120000000",
        email: "safe@example.com",
        avatarUrl: "javascript:alert(1)",
      }),
    });
    assert.equal(xssAvatar.status, 400);
    assertErrorEnvelope(xssAvatar.json, "VALIDATION_ERROR");

    const badEmail = await requestJson("/api/contacts", {
      method: "POST",
      body: JSON.stringify({
        name: "Bad Email",
        role: "Tester",
        department: "QA",
        phone: "012-0000000",
        whatsapp: "60120000000",
        email: "invalid",
        avatarUrl: "",
      }),
    });
    assert.equal(badEmail.status, 400);
    assertErrorEnvelope(badEmail.json, "VALIDATION_ERROR");
  });

  let createdContactId;
  await test("POST / PATCH / DELETE /api/contacts full CRUD lifecycle", async () => {
    const created = await requestJson("/api/contacts", {
      method: "POST",
      body: JSON.stringify({
        name: "QA Engineer",
        role: "Technical Specialist",
        department: "Engineering",
        phone: "011-22334455",
        whatsapp: "601122334455",
        email: "qa.eng@roofera.com.my",
        avatarUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400",
        isHQ: false,
      }),
    });
    assert.equal(created.status, 201);
    assert.ok(created.json.contact?.id);
    createdContactId = created.json.contact.id;

    const emptyPatch = await requestJson(`/api/contacts/${createdContactId}`, {
      method: "PATCH",
      body: JSON.stringify({}),
    });
    assert.equal(emptyPatch.status, 400);
    assertErrorEnvelope(emptyPatch.json, "VALIDATION_ERROR");

    const patched = await requestJson(`/api/contacts/${createdContactId}`, {
      method: "PATCH",
      body: JSON.stringify({ role: "Lead Technical Specialist" }),
    });
    assert.equal(patched.status, 200);
    assert.equal(patched.json.contact.role, "Lead Technical Specialist");
    assert.equal(patched.json.contact.name, "QA Engineer");

    const deleted = await requestJson(`/api/contacts/${createdContactId}`, {
      method: "DELETE",
    });
    assert.equal(deleted.status, 200);
    assert.equal(deleted.json.deletedId, createdContactId);

    const deleteMissing = await requestJson(`/api/contacts/${createdContactId}`, {
      method: "DELETE",
    });
    assert.equal(deleteMissing.status, 404);
    assertErrorEnvelope(deleteMissing.json, "CONTACT_NOT_FOUND");
  });

  console.log(`\nSummary: ${passed} passed, ${failed} failed`);
  if (failed > 0) {
    process.exitCode = 1;
  }
}

run().catch((err) => {
  console.error("Unhandled test runner error:", err);
  process.exit(1);
});
