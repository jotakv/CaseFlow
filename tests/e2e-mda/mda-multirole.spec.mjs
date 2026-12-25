// Multi-role browser verification of CaseFlow Back Office (CF-US011-E2E-001).
//
// Runtime inputs (never logged): CASEFLOW_MDA_URL, CASEFLOW_AUTH_DIR and,
// optionally, CASEFLOW_LAUNCHER_URL. Missing inputs, sessions or sample records
// are reported as skipped "BLOCKED: ...", never as PASS and never by using
// another persona.
import fs from "node:fs";
import path from "node:path";
import { test as base, expect } from "@playwright/test";
import { sanitizeText } from "./sanitize-report.mjs";

const APP_NAME = "CaseFlow Back Office";
const API = "/api/data/v9.2";
const AREAS = ["Requests", "Technical Work", "Administration"];
const ADMIN_TABLES = ["al_requesttype", "al_assignmentrule"];

// `unreadable` lists tables the role cannot read according to
// contracts/dataverse/caseflow-security.yaml. Their views and subgrids cannot
// load for that role, so they are annotated instead of asserted.
const AUTHORIZED = [
  { alias: "SYN_OFFICER", admin: false, unreadable: [] },
  {
    alias: "SYN_REVIEWER",
    admin: false,
    unreadable: [
      "al_informationrequest",
      "al_informationresponse",
      "al_resolution",
      "al_communicationlog",
    ],
  },
  { alias: "SYN_APPROVER", admin: false, unreadable: ["al_communicationlog"] },
  { alias: "SYN_ADMIN", admin: true, unreadable: [] },
];

const VIEWS = [
  { table: "al_request", set: "al_requests", name: "CaseFlow - All Requests" },
  { table: "al_request", set: "al_requests", name: "CaseFlow - Open Requests" },
  { table: "al_workitem", set: "al_workitems", name: "CaseFlow - All Work Items" },
  { table: "al_workreport", set: "al_workreports", name: "CaseFlow - All Work Reports" },
  { table: "al_resolution", set: "al_resolutions", name: "CaseFlow - All Resolutions" },
  { table: "al_requesttype", set: "al_requesttypes", name: "CaseFlow - All Request Types", admin: true },
  { table: "al_assignmentrule", set: "al_assignmentrules", name: "CaseFlow - All Assignment Rules", admin: true },
];

// Tabs and child tables come from contracts/dataverse/caseflow-ui.yaml.
const FORMS = [
  {
    table: "al_request",
    set: "al_requests",
    subgrids: [
      { name: "sg_request_assignments", tab: "tab_assignments", child: "al_assignment" },
      { name: "sg_request_workitems", tab: "tab_technical_work", child: "al_workitem" },
      { name: "sg_request_inforequests", tab: "tab_additional_info", child: "al_informationrequest" },
      { name: "sg_request_resolutions", tab: "tab_resolution", child: "al_resolution" },
      { name: "sg_request_statushistory", tab: "tab_history_comms", child: "al_statushistory" },
      { name: "sg_request_communications", tab: "tab_history_comms", child: "al_communicationlog" },
    ],
  },
  {
    table: "al_workitem",
    set: "al_workitems",
    subgrids: [
      { name: "sg_workitem_assignments", tab: "tab_assignments_reports", child: "al_assignment" },
      { name: "sg_workitem_reports", tab: "tab_assignments_reports", child: "al_workreport" },
    ],
  },
  {
    table: "al_workreport",
    set: "al_workreports",
    subgrids: [{ name: "sg_workreport_reviews", tab: "tab_reviews", child: "al_review" }],
  },
  {
    table: "al_informationrequest",
    set: "al_informationrequests",
    subgrids: [{ name: "sg_inforequest_responses", tab: "tab_responses", child: "al_informationresponse" }],
  },
];

const SELECTORS = {
  main: '[role="main"]',
  areaSwitcher: '#areaSwitcherId, [data-id="areaSwitcherId"]',
  areaItem: '[data-lp-id^="sitemap-area-switcher-flyout"] [role^="menuitem"], [role="menu"] [role^="menuitem"]',
  sitemapEntry: '[data-id^="sitemap-entity-"], [id^="sitemap-entity-"]',
  grid: '[role="grid"], [role="treegrid"], [data-id*="data-set-body-container"]',
  form: '[data-id="editFormRoot"], [data-id="form-header"]',
  messages: '[role="dialog"], [role="alertdialog"], [role="alert"], [data-id="notificationWrapper"]',
};
const subarea = (table) => {
  const id = `sitemap-entity-subarea_${table.replace("al_", "")}`;
  return `[data-id="${id}"], [id="${id}"]`;
};

const DENIED =
  /access (?:is |was )?denied|insufficient (?:permission|privilege)|(?:don['’]t|doesn['’]t|do not|does not) have (?:\S+ ){0,4}(?:permission|access|privilege|role)|missing prv\w+|not authorized|couldn['’]t find (?:this )?app|no apps (?:found|available)|request access|not assigned to this app|cannot access this app|not available|right permissions|contact your administrator|unable to open|app does not exist|acceso denegado|no tiene (?:\S+ ){0,4}(?:permiso|acceso|privilegio)|no se encontr[oó] esta aplicaci|no hay aplicaciones|aplicaci[oó]n no est[aá] disponible/i;
const READ_ONLY_BANNER = /^Read-only:\s+You don['’]t have access to edit this record/i;
const PLATFORM_NOISE = /^(?:Result is not PredictAPI|Can['’]t find me-control-container element)$/i;
const UI_ERROR = new RegExp(
  `${DENIED.source}|fetch\\s?xml|missing view|view (?:is|was) not (?:found|available)|error (?:has )?occurred|something went wrong|record is unavailable|metadata|^\\s*error\\b|se ha producido un error`,
  "i",
);
// Primary keys of CaseFlow rows in Web API payloads, including $batch parts.
const CASEFLOW_ROW =
  /"al_(?:request|workitem|workreport|informationrequest|informationresponse|assignment|resolution|review|statushistory|communicationlog|requesttype|assignmentrule)id"\s*:\s*"[0-9a-f-]{36}"/gi;

// ---------------------------------------------------------------------------
// Session handling
// ---------------------------------------------------------------------------

const blocked = (reason) => base.skip(true, `BLOCKED: ${reason}`);
const note = (type, description) => base.info().annotations.push({ type, description });

function appUrl(params = {}) {
  const value = process.env.CASEFLOW_MDA_URL;
  if (!URL.canParse(value) || !new URL(value).searchParams.has("appid")) {
    throw new Error("CASEFLOW_MDA_URL must be an absolute URL with an appid parameter");
  }
  const url = new URL(value);
  for (const [key, param] of Object.entries(params)) url.searchParams.set(key, param);
  return url;
}

const launcherUrl = () => process.env.CASEFLOW_LAUNCHER_URL || new URL("/apps", appUrl().origin).href;

/** Collects page errors, HTTP failures and CaseFlow rows seen by the page. */
function monitor(page) {
  const seen = { pageErrors: [], platformNoise: 0, serverErrors: [], shell403: [], rows: 0, unreadableBodies: 0 };
  const pending = [];
  const { origin } = appUrl();

  page.on("pageerror", (error) => {
    const message = sanitizeText(error.message);
    if (PLATFORM_NOISE.test(message)) seen.platformNoise += 1;
    else seen.pageErrors.push(message);
  });
  page.on("response", (response) => {
    const url = new URL(response.url());
    const status = response.status();
    const label = sanitizeText(`${status} ${url.pathname}`);
    if (status >= 500) seen.serverErrors.push(label);
    if (url.origin !== origin) return;

    const isData = url.pathname.startsWith("/api/data/");
    if (status === 403 && !isData) seen.shell403.push(label);
    if (status === 200 && isData) {
      pending.push(
        response.text().then(
          (body) => { seen.rows += (body.match(CASEFLOW_ROW) || []).length; },
          () => { seen.unreadableBodies += 1; },
        ),
      );
    }
  });
  return { seen, settled: () => Promise.all(pending) };
}

const test = base.extend({
  /** Opens an isolated context with the persona's own ephemeral session. */
  openAs: async ({ browser }, use) => {
    const contexts = [];
    await use(async (alias) => {
      for (const name of ["CASEFLOW_MDA_URL", "CASEFLOW_AUTH_DIR"]) {
        if (!process.env[name]) blocked(`missing environment variable ${name}`);
      }
      const storageState = path.join(process.env.CASEFLOW_AUTH_DIR, `${alias}.json`);
      if (!fs.existsSync(storageState)) blocked(`missing ephemeral storageState for ${alias}`);

      const context = await browser.newContext({
        storageState,
        locale: "en-US",
        viewport: { width: 1920, height: 1080 }, // Wide enough to avoid tab overflow menus.
      });
      contexts.push(context);
      const page = await context.newPage();
      const traffic = monitor(page);
      await goto(page, appUrl().href);
      await requireSignedIn(page, alias);
      return { page, ...traffic };
    });
    for (const context of contexts) await context.close();
  },
});

async function goto(page, url) {
  try {
    await page.goto(url, { waitUntil: "domcontentloaded" });
  } catch (error) {
    throw new Error(`Navigation failed: ${sanitizeText(error.message)}`);
  }
}

/** Read-only GET with the context's cookies; works even if the app is denied. */
async function apiGet(page, resource, headers = {}) {
  try {
    const response = await page.context().request.get(`${appUrl().origin}${API}/${resource}`, {
      headers: { Accept: "application/json", ...headers },
      maxRedirects: 0,
    });
    return { status: response.status(), body: await response.json().catch(() => null) };
  } catch (error) {
    throw new Error(`Web API GET failed: ${sanitizeText(error.message)}`);
  }
}

/**
 * An expired session lands on the sign-in page, which would look like a
 * successful denial in T-SEC-01. Require proof of sign-in before any assertion.
 */
async function requireSignedIn(page, alias) {
  const deadline = Date.now() + 45_000;
  while (Date.now() < deadline) {
    const { status } = await apiGet(page, "WhoAmI");
    if (status === 200) return;
    await page.waitForTimeout(2_000);
  }
  blocked(`storageState for ${alias} is not authenticated (expired or MFA required)`);
}

// ---------------------------------------------------------------------------
// Page assertions
// ---------------------------------------------------------------------------

const settle = (page) => page.waitForTimeout(3_000); // Lets late dialogs and requests surface.

async function expectShell(page) {
  await expect(page.locator(SELECTORS.main).first()).toBeVisible();
  await expect(page.locator(SELECTORS.sitemapEntry).first()).toBeVisible();
}

async function expectNoUiErrors(page, where) {
  await settle(page);
  const texts = await page.locator(SELECTORS.messages).evaluateAll((nodes) =>
    nodes.filter((node) => node.getClientRects().length > 0).map((node) => node.innerText || ""),
  );
  const errors = texts
    .filter((text) => UI_ERROR.test(text) && !READ_ONLY_BANNER.test(text.trim()))
    .map(sanitizeText);
  expect(errors, `Error messages on ${where}`).toEqual([]);
}

function expectCleanTraffic(seen) {
  expect(seen.pageErrors, "Uncaught page errors").toEqual([]);
  expect(seen.serverErrors, "HTTP >= 500 responses").toEqual([]);
  expect(seen.shell403, "HTTP 403 from the app shell").toEqual([]);
}

async function openAreaMenu(page) {
  await page.locator(SELECTORS.areaSwitcher).first().click();
  const items = page.locator(SELECTORS.areaItem);
  await expect(items.first()).toBeVisible();
  return items;
}

async function visibleAreas(page) {
  const texts = await (await openAreaMenu(page)).allInnerTexts();
  await page.keyboard.press("Escape");
  return AREAS.filter((area) => texts.some((text) => text.includes(area)));
}

async function selectArea(page, area) {
  await (await openAreaMenu(page)).filter({ hasText: area }).first().click();
}

/** Resolves to "ready", "denied" or "indeterminate"; the last is never a pass. */
async function outcomeOf(page, readySelector) {
  const isDenied = async () => DENIED.test(await page.locator("body").innerText().catch(() => ""));
  const deadline = Date.now() + 45_000;
  while (Date.now() < deadline) {
    if (await isDenied()) return "denied";
    if (await page.locator(readySelector).first().isVisible().catch(() => false)) {
      await settle(page); // A form can render just before its denial dialog.
      return (await isDenied()) ? "denied" : "ready";
    }
    await page.waitForTimeout(1_000);
  }
  return "indeterminate";
}

/** Resolves app-level denial across main page + frames, or confirms app shell never loaded. */
async function appDeniedOutcome(page, readySelector) {
  const expectedAppId = appUrl().searchParams.get("appid")?.toLowerCase();
  const readAllText = async () => {
    const texts = await Promise.all(
      page.frames().map((frame) => frame.locator("body").innerText({ timeout: 3_000 }).catch(() => "")),
    );
    return texts.join("\n").trim();
  };
  const isRedirectedAway = () => {
    if (!URL.canParse(page.url())) return false;
    const current = new URL(page.url());
    const currentAppId = current.searchParams.get("appid")?.toLowerCase();
    return (
      current.pathname.toLowerCase() === "/apps" ||
      current.searchParams.get("pagetype")?.toLowerCase() === "apps" ||
      (expectedAppId && currentAppId !== expectedAppId)
    );
  };
  const deadline = Date.now() + 25_000;
  let lastText = "";
  while (Date.now() < deadline) {
    lastText = await readAllText();
    if (DENIED.test(lastText)) return { outcome: "denied", mechanism: "denial_banner", summary: "" };
    if (isRedirectedAway()) {
      await settle(page);
      const hasShell = await page.locator(readySelector).first().isVisible().catch(() => false);
      if (!hasShell) return { outcome: "denied", mechanism: "redirect_away_from_appid", summary: "" };
    }
    if (await page.locator(readySelector).first().isVisible().catch(() => false)) {
      await settle(page);
      lastText = await readAllText();
      if (DENIED.test(lastText)) return { outcome: "denied", mechanism: "denial_banner", summary: "" };
      if (!isRedirectedAway()) return { outcome: "ready", mechanism: "app_shell_visible", summary: "" };
    }
    await page.waitForTimeout(1_000);
  }
  const hasShell = await page.locator(readySelector).first().isVisible().catch(() => false);
  const hasGrid = await page.locator(SELECTORS.grid).first().isVisible().catch(() => false);
  const queryKeys = URL.canParse(page.url()) ? [...new URL(page.url()).searchParams.keys()].join(",") : "";
  const pathPart = URL.canParse(page.url()) ? sanitizeText(new URL(page.url()).pathname) : "unknown";
  const summary = sanitizeText(`path=${pathPart} keys=[${queryKeys}] text=${lastText.replace(/\s+/g, " ").slice(0, 180)}`);
  if (!hasShell && !hasGrid) return { outcome: "app_not_loaded", mechanism: "no_app_shell_loaded", summary };
  return { outcome: "ready", mechanism: "app_shell_visible", summary };
}

/** Returns the visible text of the launcher, whose tiles may sit in iframes. */
async function launcherText(page) {
  await goto(page, launcherUrl());
  const read = async () => {
    const texts = await Promise.all(
      page.frames().map((frame) => frame.locator("body").innerText({ timeout: 5_000 }).catch(() => "")),
    );
    return texts.join("\n");
  };
  await expect
    .poll(async () => /\bapps?\b|aplicaciones/i.test(await read()), { message: "Launcher did not load", timeout: 45_000 })
    .toBe(true);
  await page.waitForTimeout(10_000); // Tiles load after the launcher frame.
  expect(new URL(page.url()).hostname, "Launcher redirected to sign-in").not.toMatch(/^login\./);
  return read();
}

// ---------------------------------------------------------------------------
// US-01.1/CA-01
// ---------------------------------------------------------------------------

test.describe("US-01.1/CA-01 app opens without errors", () => {
  for (const { alias } of AUTHORIZED) {
    test(`US-01.1/CA-01 ${alias}`, async ({ openAs }) => {
      const { page, seen } = await openAs(alias);
      await expectShell(page);
      await expect(page.locator(SELECTORS.areaSwitcher).first()).toBeVisible();
      await expectNoUiErrors(page, "app home");

      for (const [set, key] of [
        ["contacts", "contactid"],
        ["accounts", "accountid"],
        ["systemusers", "systemuserid"],
        ["teams", "teamid"],
      ]) {
        const { status } = await apiGet(page, `${set}?$select=${key}&$top=1`);
        expect(status, `Read access to ${set}`).toBe(200);
      }
      for (const table of ["contact", "account"]) {
        await goto(page, appUrl({ pagetype: "entitylist", etn: table }).href);
        await expect(page.locator(SELECTORS.grid).first()).toBeVisible();
        await expectNoUiErrors(page, `${table} list`);
      }
      expectCleanTraffic(seen);
      if (seen.platformNoise) note("PLATFORM_NOISE", `ignored ${seen.platformNoise} PredictAPI telemetry error(s)`);
    });
  }
});

// ---------------------------------------------------------------------------
// US-01.1/CA-02
// ---------------------------------------------------------------------------

test.describe("US-01.1/CA-02 navigation, views and subgrids", () => {
  for (const { alias, admin, unreadable } of AUTHORIZED) {
    test(`US-01.1/CA-02 ${alias} areas`, async ({ openAs }) => {
      const { page } = await openAs(alias);
      await expectShell(page);
      expect(await visibleAreas(page)).toEqual(admin ? AREAS : ["Requests", "Technical Work"]);

      await selectArea(page, "Requests");
      await expect(page.locator(subarea("al_request")).first()).toBeVisible();
      await selectArea(page, "Technical Work");
      await expect(page.locator(subarea("al_workitem")).first()).toBeVisible();
      if (admin) await selectArea(page, "Administration");
      for (const table of ADMIN_TABLES) {
        const entry = page.locator(subarea(table));
        if (admin) await expect(entry.first()).toBeVisible();
        else await expect(entry).toHaveCount(0);
      }
    });

    test(`US-01.1/CA-02 ${alias} views`, async ({ openAs }) => {
      test.slow(); // Loads up to seven list pages in one session.
      const { page } = await openAs(alias);
      await expectShell(page);

      for (const view of VIEWS.filter((item) => admin || !item.admin)) {
        if (unreadable.includes(view.table)) {
          note("CONTRACT_GAP", `${alias} has no read privilege on ${view.table}: "${view.name}" not asserted`);
          continue;
        }
        const filter = encodeURIComponent(`name eq '${view.name}' and returnedtypecode eq '${view.table}'`);
        const found = await apiGet(page, `savedqueries?$select=savedqueryid&$filter=${filter}`);
        expect(found.status, `Lookup of ${view.name}`).toBe(200);
        expect(found.body?.value?.length, `Views named ${view.name}`).toBe(1);
        const viewid = found.body.value[0].savedqueryid;

        // Runs the view's FetchXML on the server; the UI can hide $batch errors.
        const run = await apiGet(page, `${view.set}?savedQuery=${viewid}`, { Prefer: "odata.maxpagesize=1" });
        expect(run.status, `FetchXML of ${view.name}`).toBe(200);

        await goto(page, appUrl({ pagetype: "entitylist", etn: view.table, viewid, viewType: "1039" }).href);
        await expect(page.locator(SELECTORS.grid).first()).toBeVisible();
        await expect(page.locator(SELECTORS.main).getByText(view.name).first()).toBeVisible();
        await expectNoUiErrors(page, view.name);
      }
    });

    for (const form of FORMS) {
      test(`US-01.1/CA-02 ${alias} ${form.table} subgrids`, async ({ openAs }) => {
        test.slow(); // Up to six subgrids across five tabs.
        const { page } = await openAs(alias);
        if (unreadable.includes(form.table)) {
          const names = form.subgrids.map((item) => item.name).join(", ");
          test.skip(true, `CONTRACT_GAP: ${alias} has no read privilege on ${form.table}; not verified: ${names}`);
        }

        const key = `${form.table}id`;
        const { status, body } = await apiGet(page, `${form.set}?$select=${key}&$top=1`);
        expect(status, `Read access to ${form.set}`).toBe(200);
        if (!body?.value?.length) blocked(`no saved ${form.table} record visible to ${alias}`);

        await goto(page, appUrl({ pagetype: "entityrecord", etn: form.table, id: body.value[0][key] }).href);
        await expect(page.locator(SELECTORS.form).first()).toBeVisible();

        for (const { name, tab, child } of form.subgrids) {
          if (unreadable.includes(child)) {
            note("CONTRACT_GAP", `${alias} has no read privilege on ${child}: ${name} not asserted`);
            continue;
          }
          await page.locator(`[data-id="tablist-${tab}"]`).first().click();
          const root = page
            .locator(`[data-id="dataSetRoot_${name}"], [data-control-name="${name}"], [data-id="${name}"]`)
            .first();
          const content = root
            .locator(SELECTORS.grid)
            .or(root.getByText(/no data available|no hay datos disponibles/i))
            .first();
          // Wait directly on the auto-retrying locator so React tab remounts do not cause detach errors.
          await expect(content, `${name} content`).toBeVisible({ timeout: 30_000 });
          await settle(page);
          expect(UI_ERROR.test(await root.innerText().catch(() => "")), `Error text inside ${name}`).toBe(false);
          note("SUBGRID_OK", name);
        }
        await expectNoUiErrors(page, `${form.table} form`);
      });
    }
  }
});

// ---------------------------------------------------------------------------
// US-01.1/T-SEC-01
// ---------------------------------------------------------------------------

test.describe("US-01.1/T-SEC-01 excluded personas are denied", () => {
  // Without this control, an app that the locator could never find would pass.
  test("US-01.1/T-SEC-01 control: launcher lists the app for SYN_ADMIN", async ({ openAs }) => {
    const { page } = await openAs("SYN_ADMIN");
    expect((await launcherText(page)).includes(APP_NAME)).toBe(true);
  });

  for (const alias of ["SYN_BASIC_ONLY", "SYN_TECH"]) {
    test(`US-01.1/T-SEC-01 ${alias}`, async ({ openAs }) => {
      test.slow();
      const { page, seen, settled } = await openAs(alias);

      const { outcome, mechanism, summary } = await appDeniedOutcome(page, SELECTORS.sitemapEntry);
      note("DENIAL_MECHANISM", mechanism);
      if (summary) note("DENIAL_PAGE_SUMMARY", summary);
      expect(["denied", "app_not_loaded"], "Direct navigation outcome").toContain(outcome);
      await expect(page.locator(SELECTORS.sitemapEntry)).toHaveCount(0);
      await expect(page.locator(SELECTORS.grid)).toHaveCount(0);
      await settled();
      expect(seen.rows, "CaseFlow rows in API responses during direct navigation").toBe(0);
      if (seen.unreadableBodies) note("UNREADABLE_BODIES", String(seen.unreadableBodies));

      if (alias === "SYN_BASIC_ONLY") {
        for (const { set } of FORMS) {
          const { status } = await apiGet(page, `${set}?$top=1`);
          expect(status, `Direct API read of ${set}`).toBe(403);
        }
      } else {
        // Technicians read their own unit's rows by contract (Canvas App), so
        // only the app itself is expected to expose nothing.
        note("CONTRACT_GAP", "Direct API reads not asserted: CaseFlow - Technician has Local read access");
      }

      expect((await launcherText(page)).includes(APP_NAME), "App listed in launcher").toBe(false);
    });
  }
});

// ---------------------------------------------------------------------------
// US-01.1/T-SEC-02
// ---------------------------------------------------------------------------

test.describe("US-01.1/T-SEC-02 officer cannot administer", () => {
  test("US-01.1/T-SEC-02 SYN_OFFICER navigation", async ({ openAs }) => {
    test.slow();
    const { page } = await openAs("SYN_OFFICER");
    await expectShell(page);
    expect(await visibleAreas(page)).not.toContain("Administration");

    for (const table of ADMIN_TABLES) {
      await expect(page.locator(subarea(table))).toHaveCount(0);

      // The security contract grants Officer Global read on both tables, so the
      // list may open read-only. It must never offer record creation.
      await goto(page, appUrl({ pagetype: "entitylist", etn: table }).href);
      const list = await outcomeOf(page, SELECTORS.grid);
      expect(["denied", "ready"], `${table} list outcome`).toContain(list);
      if (list === "ready") {
        await expect(page.locator('button[data-id*="NewRecord"]'), `${table} New command`).toHaveCount(0);
      }
      note("LIST_NAVIGATION", `${table}: ${list === "ready" ? "opened read-only" : "denied"}`);

      await goto(page, appUrl({ pagetype: "entityrecord", etn: table }).href);
      const form = await outcomeOf(page, SELECTORS.form);
      expect(["denied", "ready"], `${table} create form outcome`).toContain(form);
      if (form === "ready") {
        await expect(
          page.locator('button[data-id*="Mscrm.Save"], button[data-id*=".Save"]'),
          `${table} Save command`,
        ).toHaveCount(0);
      }
      note("CREATE_FORM_NAVIGATION", `${table}: ${form === "ready" ? "opened without Save" : "denied"}`);
    }
  });

  test("US-01.1/T-SEC-02 SYN_OFFICER negative POST", async ({ openAs }) => {
    const { page } = await openAs("SYN_OFFICER");
    await expectShell(page);

    const count = async () => {
      const { status, body } = await apiGet(page, "al_requesttypes?$select=al_requesttypeid&$count=true");
      expect(status, "Count of al_requesttypes").toBe(200);
      expect(typeof body?.["@odata.count"]).toBe("number");
      return body["@odata.count"];
    };

    const before = await count();
    // Valid columns, so only privileges can reject it; inactive and hidden from
    // the portal, so an unexpected success would stay inert.
    const marker = `E2E-NEG-${Date.now()}`;
    const result = await page.evaluate(
      async (payload) => {
        const response = await fetch("/api/data/v9.2/al_requesttypes", {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "OData-MaxVersion": "4.0",
            "OData-Version": "4.0",
          },
          body: JSON.stringify(payload),
        });
        return { status: response.status, body: await response.text() };
      },
      {
        al_name: marker,
        al_code: marker,
        al_isactive: false,
        al_portalenabled: false,
        al_requirestechnicalwork: false,
        al_requiresfinaldecision: false,
      },
    );
    const delta = (await count()) - before;

    // Soft, so that an unexpected creation reports both the status and the delta.
    expect.soft(result.status, "POST status").toBe(403);
    expect.soft(/prvCreate|privilege/i.test(result.body), "403 is a Dataverse privilege denial").toBe(true);
    expect.soft(delta, "al_requesttypes created").toBe(0);
    note("NEGATIVE_POST", `status=${result.status} delta=${delta}`);
  });
});
