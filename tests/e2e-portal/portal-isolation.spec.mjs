import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import {
  ALLOWED_WEBAPI_FIELDS,
  FORBIDDEN_WEBAPI_FIELDS,
  SCENARIO_IDS,
  UNAVAILABLE_TEXT,
  hasForbiddenLeak,
  isAnonymousDenial,
  isDeniedStatus,
  validateDraftPayload
} from "./sanitize-report.mjs";

const portalUrlValue = process.env.CASEFLOW_PORTAL_URL;
const authDirValue = process.env.CASEFLOW_PORTAL_AUTH_DIR;
const baseUrl = portalUrlValue ? new URL(portalUrlValue) : null;
const createdMarker = `CaseFlow portal test ${Date.now()}`;
let createdRequestId;
let createdRequestName;

// Well-formed values, so a rejection comes from the field policy and not from a type error.
const forgedValues = {
  al_requeststatus: 120910001,
  al_submittedon: "2026-01-01T00:00:00Z",
  al_sourcechannel: 120910001
};

function authState(persona) {
  return authDirValue
    ? path.join(path.resolve(authDirValue), `${persona}.json`)
    : undefined;
}

function requireRuntime(testCase, { personas = [], env = [] } = {}) {
  const missing = [];
  if (!portalUrlValue) missing.push("CASEFLOW_PORTAL_URL");
  if (portalUrlValue && (baseUrl.protocol !== "https:" || baseUrl.username || baseUrl.password)) {
    throw new Error("CASEFLOW_PORTAL_URL must use HTTPS without embedded credentials.");
  }
  if (personas.length && !authDirValue) missing.push("CASEFLOW_PORTAL_AUTH_DIR");
  for (const variable of env) {
    if (!process.env[variable]) missing.push(variable);
  }
  for (const persona of personas) {
    const state = authState(persona);
    if (!state || !fs.existsSync(state)) missing.push(`${persona} storageState`);
  }
  if (missing.length) {
    testCase.skip(true, `BLOCKED: missing runtime configuration: ${missing.join(", ")}`);
  }
}

function portalPath(route) {
  return new URL(route, baseUrl).href;
}

async function authenticatedPage(browser, persona, startRoute = "/mis-solicitudes") {
  const context = await browser.newContext({ storageState: authState(persona) });
  const page = await context.newPage();
  await page.goto(portalPath(startRoute));
  return { context, page };
}

async function csrfToken(page) {
  const token = await page.evaluate(async () => {
    if (typeof window.shell?.getTokenDeferred !== "function") return null;
    return window.shell.getTokenDeferred();
  });
  if (!token) throw new Error("The portal did not provide a Web API request token.");
  return token;
}

async function postRequest(context, page, payload) {
  return context.request.post(portalPath("/_api/al_requests"), {
    data: payload,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      __RequestVerificationToken: await csrfToken(page)
    }
  });
}

async function fetchRequests(context) {
  return context.request.get(
    portalPath("/_api/al_requests?$select=al_requestid,al_requestnumber,al_name,_al_applicantcontactid_value"),
    { headers: { Accept: "application/json" } }
  );
}

async function responseJson(response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

function requestIdentifier(body, response) {
  const directId = body.al_requestid ?? body.value?.[0]?.al_requestid;
  if (directId) return String(directId);
  const location = response.headers().location;
  const match = location?.match(/\(([^)]+)\)/);
  return match?.[1];
}

function recordsFrom(body) {
  return Array.isArray(body.value) ? body.value : [];
}

function requestTypeBinding() {
  return `/al_requesttypes(${process.env.CASEFLOW_PORTAL_REQUEST_TYPE_ID})`;
}

function cleanPageText(text) {
  expect(hasForbiddenLeak(text)).toBe(false);
  expect(text).not.toMatch(/(?:\bat\s+\S+\s+\(|TypeError:|ReferenceError:|SyntaxError:)/);
}

test.describe("Power Pages applicant isolation", () => {
  test.describe.configure({ mode: "serial" });

  test("TC-01: anonymous visitors are redirected or denied on request routes", async ({ browser }, testInfo) => {
    requireRuntime(testInfo);
    const context = await browser.newContext();
    const page = await context.newPage();
    try {
      for (const route of ["/nueva-solicitud", "/mis-solicitudes"]) {
        const response = await page.goto(portalPath(route));
        // Poll because the SPA may render its sign-in button after the load event.
        await expect.poll(async () => await isAnonymousDenial(response, page)).toBe(true);
      }
    } finally {
      await context.close();
    }
  });

  test("TC-02: anonymous Web API access is forbidden", async ({ request }, testInfo) => {
    requireRuntime(testInfo);
    const response = await request.get(portalPath("/_api/al_requests"));
    expect(isDeniedStatus(response.status())).toBe(true);
  });

  test("TC-03: Citizen A creates a Draft using allowlisted fields", async ({ browser }, testInfo) => {
    requireRuntime(testInfo, {
      personas: ["CITIZEN_A"],
      env: ["CASEFLOW_PORTAL_REQUEST_TYPE_ID"]
    });
    const { context, page } = await authenticatedPage(browser, "CITIZEN_A", "/nueva-solicitud");
    const payload = {
      al_name: createdMarker,
      al_description: "Draft isolation verification",
      "al_requesttypeid@odata.bind": requestTypeBinding()
    };
    try {
      expect(validateDraftPayload(payload)).toBe(true);
      const sentFields = Object.keys(payload).map((field) => field.split("@")[0]);
      for (const forbiddenField of ["al_sourcechannel", "al_requeststatus", "al_submittedon"]) {
        expect(sentFields).not.toContain(forbiddenField);
      }
      expect(Object.keys(payload).every((field) => ALLOWED_WEBAPI_FIELDS.some(
        (allowedField) => field === allowedField || field === `${allowedField}@odata.bind`
      ))).toBe(true);
      const response = await postRequest(context, page, payload);
      expect(response.status()).toBe(201);
      const body = await responseJson(response);
      createdRequestId = requestIdentifier(body, response);
      createdRequestName = createdMarker;
      expect(createdRequestId).toBeTruthy();
    } finally {
      await context.close();
    }
  });

  test("TC-04: Citizen A cannot forge the status, submission date or source channel", async ({ browser }, testInfo) => {
    requireRuntime(testInfo, {
      personas: ["CITIZEN_A"],
      env: ["CASEFLOW_PORTAL_REQUEST_TYPE_ID"]
    });
    const { context, page } = await authenticatedPage(browser, "CITIZEN_A", "/nueva-solicitud");
    try {
      for (const forbiddenField of FORBIDDEN_WEBAPI_FIELDS) {
        const forgedPayload = {
          al_name: `${createdMarker} forgery`,
          "al_requesttypeid@odata.bind": requestTypeBinding(),
          [forbiddenField]: forgedValues[forbiddenField]
        };
        expect(validateDraftPayload(forgedPayload)).toBe(false);
        const response = await postRequest(context, page, forgedPayload);
        expect([400, 403]).toContain(response.status());
      }
    } finally {
      await context.close();
    }
  });

  test("TC-05: Citizen A cannot bind a request to Citizen B's contact", async ({ browser }, testInfo) => {
    requireRuntime(testInfo, {
      personas: ["CITIZEN_A"],
      env: ["CASEFLOW_PORTAL_REQUEST_TYPE_ID", "CASEFLOW_PORTAL_CITIZEN_B_CONTACT_ID"]
    });
    const { context, page } = await authenticatedPage(browser, "CITIZEN_A", "/nueva-solicitud");
    const payload = {
      al_name: `${createdMarker} contact-spoof`,
      "al_requesttypeid@odata.bind": requestTypeBinding(),
      "al_applicantcontactid@odata.bind":
        `/contacts(${process.env.CASEFLOW_PORTAL_CITIZEN_B_CONTACT_ID})`
    };
    try {
      expect(validateDraftPayload(payload)).toBe(true);
      const response = await postRequest(context, page, payload);
      expect([400, 403]).toContain(response.status());
    } finally {
      await context.close();
    }
  });

  test("TC-06: Citizen A sees own requests and can open the created request", async ({ browser }, testInfo) => {
    requireRuntime(testInfo, {
      personas: ["CITIZEN_A", "CITIZEN_B"],
      env: ["CASEFLOW_PORTAL_CITIZEN_B_CONTACT_ID"]
    });
    testInfo.skip(!createdRequestId, "BLOCKED: TC-03 did not create an A request.");
    const { context, page } = await authenticatedPage(browser, "CITIZEN_A");
    try {
      const response = await fetchRequests(context);
      expect(response.ok()).toBe(true);
      const records = recordsFrom(await responseJson(response));
      const citizenB = process.env.CASEFLOW_PORTAL_CITIZEN_B_CONTACT_ID?.toLowerCase();
      expect(records.some((record) =>
        String(record._al_applicantcontactid_value ?? "").toLowerCase() === citizenB
      )).toBe(false);
      expect(records.some((record) =>
        String(record.al_requestid).toLowerCase() === createdRequestId.toLowerCase()
      )).toBe(true);
      await page.goto(portalPath("/mis-solicitudes"));
      await expect(page.getByText(createdRequestName, { exact: true })).toBeVisible();
      await page.goto(portalPath(`/solicitudes/${encodeURIComponent(createdRequestId)}`));
      await expect(page.getByText(UNAVAILABLE_TEXT, { exact: true })).toHaveCount(0);
      await expect(page.getByText(createdRequestName, { exact: true })).toBeVisible();
      cleanPageText(await page.locator("body").innerText());
    } finally {
      await context.close();
    }
  });

  test("TC-07: Citizen B cannot see Citizen A's requests in the list", async ({ browser }, testInfo) => {
    requireRuntime(testInfo, { personas: ["CITIZEN_A", "CITIZEN_B"] });
    testInfo.skip(!createdRequestId, "BLOCKED: TC-03 did not create an A request.");
    const citizenA = await authenticatedPage(browser, "CITIZEN_A");
    const citizenB = await authenticatedPage(browser, "CITIZEN_B");
    try {
      const citizenAResponse = await fetchRequests(citizenA.context);
      const citizenBResponse = await fetchRequests(citizenB.context);
      expect(citizenAResponse.ok()).toBe(true);
      expect(citizenBResponse.ok()).toBe(true);
      const citizenARecords = recordsFrom(await responseJson(citizenAResponse));
      const citizenBRecords = recordsFrom(await responseJson(citizenBResponse));
      const citizenAIds = new Set(
        citizenARecords.map((record) => String(record.al_requestid).toLowerCase())
      );
      expect(citizenAIds.has(createdRequestId.toLowerCase())).toBe(true);
      expect(citizenBRecords.some((record) =>
        citizenAIds.has(String(record.al_requestid).toLowerCase())
      )).toBe(false);
      expect(citizenBRecords.some((record) => record.al_name === createdRequestName)).toBe(false);
      await citizenB.page.goto(portalPath("/mis-solicitudes"));
      await expect(citizenB.page.getByText(createdRequestName, { exact: true })).toHaveCount(0);
      cleanPageText(await citizenB.page.locator("body").innerText());
    } finally {
      await Promise.all([citizenA.context.close(), citizenB.context.close()]);
    }
  });

  test("TC-08: Citizen B receives no details for Citizen A's direct URL or API IDOR", async ({ browser }, testInfo) => {
    requireRuntime(testInfo, { personas: ["CITIZEN_A", "CITIZEN_B"] });
    const citizenARequestId =
      process.env.CASEFLOW_PORTAL_CITIZEN_A_REQUEST_ID ?? createdRequestId;
    testInfo.skip(!citizenARequestId, "BLOCKED: no Citizen A request ID is available.");
    const { context, page } = await authenticatedPage(browser, "CITIZEN_B");
    try {
      await page.goto(portalPath(`/solicitudes/${encodeURIComponent(citizenARequestId)}`));
      await expect(page.getByText(UNAVAILABLE_TEXT, { exact: true })).toBeVisible();
      cleanPageText(await page.locator("body").innerText());
      const response = await context.request.get(
        portalPath(`/_api/al_requests(${encodeURIComponent(citizenARequestId)})`),
        { headers: { Accept: "application/json" } }
      );
      expect(isDeniedStatus(response.status())).toBe(true);
    } finally {
      await context.close();
    }
  });

  test("TC-09: malformed IDs and empty states render without internal details", async ({ browser }, testInfo) => {
    requireRuntime(testInfo, { personas: ["CITIZEN_B"] });
    const { context, page } = await authenticatedPage(browser, "CITIZEN_B");
    try {
      await page.goto(portalPath("/solicitudes/not-a-valid-id"));
      await expect(page.getByText(UNAVAILABLE_TEXT, { exact: true })).toBeVisible();
      cleanPageText(await page.locator("body").innerText());

      const response = await fetchRequests(context);
      expect(response.ok()).toBe(true);
      const records = recordsFrom(await responseJson(response));
      await page.goto(portalPath("/mis-solicitudes"));
      const bodyText = await page.locator("body").innerText();
      cleanPageText(bodyText);
      if (records.length === 0) {
        expect(bodyText).toMatch(/you don['’]t have any requests yet|there are no requests|no requests/i);
      } else {
        expect(bodyText).not.toContain(UNAVAILABLE_TEXT);
      }
    } finally {
      await context.close();
    }
  });
});
