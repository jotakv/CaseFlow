# G-13 — Canvas App `LAW-03` Static Audit (`CF-G13-001`)

> **Task:** `CF-G13-001` (Wave 2, Lane B) · **Date:** 2026-12-24 · **Method:** Read-only static audit of unpacked Canvas App source (`apps/canvas/`).
> **Scope & Boundaries:** Zero modifications under `apps/canvas/`. No cloud calls, no secrets, tokens, emails, org URLs, GUIDs, or absolute machine paths.
> **Governing Rules:** `LAW-03` (Server-Side Business Invariants), `LAW-04` (Least Privilege), `ADR-007`, [US-02.3](../specs/US-02.3-spec.md), [US-02.4](../specs/US-02.4-spec.md), [GAP_ANALYSIS_EPIC_01-05.md](../../GAP_ANALYSIS_EPIC_01-05.md) (`G-13`).

---

## 1. Executive Summary

| Metric | Count / Status |
|---|---|
| Screens inventoried | **3** (`scrMyTasks`, `frmWorkReport`, `scrUserProfile`) + `App` named formulas |
| Components inventoried | **1** (`cmpNavBar`) |
| Data sources in `DataSources/` | **12** (**9** Dataverse `NativeCDSDataSourceInfo`, **3** static sample sources) |
| Write/mutation calls across `Other/Src/**/*.pa.yaml` | **8** (`Patch(` only; **0** `SubmitForm`, `UpdateIf`, `Update`, `Remove`, `RemoveIf`, `Collect`, `ClearCollect`) |
| `LAW-03` / `ADR-007` violating `Patch(` calls | **7** direct writes to server-owned/status/audit/governance columns (**4 CRITICAL**, **3 HIGH**); **1** Draft-only update relies solely on client-side guard (**MEDIUM**) |
| Offline functions (`SaveData`/`LoadData`/`ClearData`/`Connection.Connected`) | **0** occurrences (`enabledataverseoffline: false`) |
| `al_internalnotes` / `al_resolution` / `al_communicationlog` / `al_assignmentrule` references | **0** (not connected, not referenced — positive control for `US-02.3`) |
| Custom API calls (`al_SubmitWorkReport`, `al_TransitionRequestStatus`, `al_AssignCaseWork`) | **0** calls present despite `dataverseactionsenabled: true` |
| Additional findings | **5** (`CF-G13-F09`–`F13`: missing read-only lock, non-atomic submit/retry & `locOpId` reset, missing `al_request`/`al_statushistory` sync, offline gap, manifest `ParserErrorCount: 1` & delegation/locale notes) |

**Headline Risk:** The Canvas App directly mutates `al_workitem.al_workitemstatus`, `al_workitem.al_startedon`, `al_workitem.al_submittedon`, `al_workreport.al_reportstatus`, `al_workreport.al_submittedon`, `al_workreport.al_authoruserid`, `al_workreport.al_versionnumber`, and `al_workreport.al_supersedesreportid` from client Power Fx via 8 `Patch(` calls. Report submission (`btnRptSubmit.OnSelect`) executes a **3-step non-atomic client transaction** that can leave two reports in `Submitted` status or leave a `Work Report` as `Submitted` while its `Work Item` stays `In Progress`, and never transitions `al_request.al_requeststatus` or writes `al_statushistory`.

---

## 2. Inventory

### 2.1 App Manifest Metadata

Source: [CanvasManifest.json](../../../../apps/canvas/CanvasManifest.json)

| Property | Value |
|---|---|
| `Name` / `AppName` | `CaseFlow` |
| `FormatVersion` / `DocVersion` / `MSAppStructureVersion` | `0.30` / `1.349` / `2.4.0` |
| `AppCreationSource` / `DocumentAppType` | `AppFromScratch` / `DesktopOrTablet` (`landscape`, `1366×768`) |
| `UserLocale` | `es-ES` *(note: `App.pa.yaml:19` hardcodes `nfLang = "en"`)* |
| `DefaultConnectedDataSourceMaxGetRowsCount` | `500` |
| `BindingErrorCount` / `ParserErrorCount` | `0` / **`1`** *(see `CF-G13-F13`)* |
| `dataverseactionsenabled` | `true` *(enabled, yet 0 Custom APIs invoked)* |
| `enabledataverseoffline` / `ManualOfflineProfileId` | `false` / `""` |
| `enablesaveloadcleardataonweb` / `expandedsavedatasupport` | `true` / `true` *(preview flags on, unused in formulas)* |

### 2.2 Screens, App Object & Components

| Kind | Identifier | File | Lines | Mutation Calls | Purpose / Notes |
|---|---|---|---|---:|---|
| App | `App` | [App.pa.yaml](../../../../apps/canvas/Other/Src/App.pa.yaml) | 304 | 0 | Named formulas: `nfCurrentUser`, `nfMyTeamIds`, `nfLang` (`"en"`), `nfTxt` (ES/EN strings). No `OnStart`. |
| Screen 1 | `scrMyTasks` | [scrMyTasks.pa.yaml](../../../../apps/canvas/Other/Src/scrMyTasks.pa.yaml) | 724 | **1** | Technician task queue (`Assignments` filtered by `Technician`/`Active`, `Assigned`/`In Progress`/`Returned`), status/priority filters, `Detail` & `Start`/`Continue` buttons. |
| Screen 2 | `frmWorkReport` | [frmWorkReport.pa.yaml](../../../../apps/canvas/Other/Src/frmWorkReport.pa.yaml) | 1,598 | **7** | Task detail, minimal `al_request` context, latest `al_review` return banner, start button, report editor (`Draft`/`Submitted`), report version history gallery. |
| Screen 3 | `scrUserProfile` | [scrUserProfile.pa.yaml](../../../../apps/canvas/Other/Src/scrUserProfile.pa.yaml) | 1,008 | 0 | Current user profile (`Users`), KPI counts (`Refresh` + `CountRows`/`Filter` on `Assignments`, `Work Items`, `Work Reports`), logout button. |
| Component | `cmpNavBar` | [cmpNavBar.pa.yaml](../../../../apps/canvas/Other/Src/Components/cmpNavBar.pa.yaml) | 164 | 0 | Reusable top bar (`Assignments`, `User`, `Log Out`), `AccessAppScope: true`. |

*(Order confirmed in `CanvasManifest.json` `ScreenOrder` and `_EditorState.pa.yaml`.)*

### 2.3 Connected Data Sources

Source directory: [DataSources/](../../../../apps/canvas/DataSources/)

| File | Display Name | Logical Name / Entity Set | Type | Writable | MaxRows | Notes |
|---|---|---|---|---|---:|---|
| `Assignments.json` | `Assignments` | `al_assignment` / `al_assignments` | `NativeCDSDataSourceInfo` | `true` | 500 | Filtered in `scrMyTasks` & `scrUserProfile`. |
| `Business Units.json` | `Business Units` | `businessunit` / `businessunits` | `NativeCDSDataSourceInfo` | `true` | default | Referenced transitively / schema present. |
| `Request Types.json` | `Request Types` | `al_requesttype` / `al_requesttypes` | `NativeCDSDataSourceInfo` | `true` | default | Read via `varRequest.'Request Type'.Name`. |
| `Requests.json` | `Requests` | `al_request` / `al_requests` | `NativeCDSDataSourceInfo` | `true` | 500 | Read-only in UI (`LookUp`). Metadata includes `al_requeststatus`, `al_applicantcontactid`, `al_applicantaccountid`, `al_externalreference`, `al_routingkey`, `al_resolvedon`, `al_closedon`, `al_laststatuschangedon`. |
| `Reviews.json` | `Reviews` | `al_review` / `al_reviews` | `NativeCDSDataSourceInfo` | `true` | default | Read-only in UI (`Filter` for return reason/comments/reviewer/decision). |
| `Teams.json` | `Teams` | `team` / `teams` | `NativeCDSDataSourceInfo` | `true` | default | Read via `nfCurrentUser.'Teams (teammembership_association)'`. |
| `Users.json` | `Users` | `systemuser` / `systemusers` | `NativeCDSDataSourceInfo` | `true` | 500 | Used in `nfCurrentUser` lookup and `scrUserProfile`. |
| `Work Items.json` | `Work Items` | `al_workitem` / `al_workitems` | `NativeCDSDataSourceInfo` | `true` | 500 | **Directly mutated** (`Patch` x3). |
| `Work Reports.json` | `Work Reports` | `al_workreport` / `al_workreports` | `NativeCDSDataSourceInfo` | `true` | 500 | **Directly mutated** (`Patch` x5). |
| `ComboBoxSample.json` | `ComboBoxSample` | — | `StaticDataSourceInfo` | `false` | — | Studio sample data (unused). |
| `CustomGallerySample.json` | `CustomGallerySample` | — | `StaticDataSourceInfo` | `false` | — | Studio sample data (unused). |
| `DropDownSample.json` | `DropDownSample` | — | `StaticDataSourceInfo` | `false` | — | Studio sample data (unused). |

**Sensitive Tables Excluded (Positive Security Finding vs `US-02.3`):**
`al_resolution` (containing `al_internalnotes`), `al_communicationlog`, `al_assignmentrule`, `al_statushistory`, `contact`, and `account` are **not** connected in `DataSources/`.

---

## 3. Mutation Function Scan (`Other/Src/**/*.pa.yaml`)

| Power Fx Function | Occurrences | Files |
|---|---:|---|
| `Patch(` | **8** | `scrMyTasks.pa.yaml` (1), `frmWorkReport.pa.yaml` (7) |
| `SubmitForm(` | **0** | — |
| `UpdateIf(` | **0** | — |
| `Update(` | **0** | — |
| `Remove(` | **0** | — |
| `RemoveIf(` | **0** | — |
| `Collect(` | **0** | — |
| `ClearCollect(` | **0** | — |
| `Clear(` / `ResetForm(` / `NewForm(` / `EditForm(` / `ViewForm(` | **0** | — |

### Server-Owned / Status / Audit Column Write Coverage

| Column (Logical Name) | Display Name in Power Fx | Written Directly by Canvas App? | Findings |
|---|---|---|---|
| `al_workitemstatus` | `'Work Item Status'` | **Yes** (`In Progress`, `Submitted`) | `CF-G13-F01`, `F02`, `F08` |
| `al_startedon` | `'Started On'` | **Yes** (client `Now()`) | `CF-G13-F01`, `F02` |
| `al_submittedon` (`al_workitem`) | `'Submitted On'` | **Yes** (client `Now()`) | `CF-G13-F08` |
| `al_reportstatus` | `'Report Status'` | **Yes** (`Draft`, `Submitted`, `Superseded`) | `CF-G13-F04`, `F05`, `F06`, `F07` |
| `al_submittedon` (`al_workreport`) | `'Submitted On'` | **Yes** (client `Now()`) | `CF-G13-F05`, `F06` |
| `al_authoruserid` | `'Author User'` | **Yes** (`nfCurrentUser`) | `CF-G13-F04`, `F06` |
| `al_versionnumber` | `'Version Number (al_versionnumber)'` | **Yes** (client `Max()+1`) | `CF-G13-F04`, `F06` |
| `al_supersedesreportid` | `'Supersedes Report'` | **Yes** (`varCurrentReport`) | `CF-G13-F04`, `F06` |
| `al_clientoperationid` | `'Client Operation ID'` | Yes (expected client UUID, but reset prematurely — see `F10`) | `CF-G13-F04`, `F06`, `F10` |
| `al_requeststatus` | `'Requeststatus'` | No *(omitted — parent Request never transitioned)* | `CF-G13-F11` |
| `al_resolvedon` / `al_closedon` / `al_laststatuschangedon` | `'Resolved On'` / `'Closed On'` / `'Last Status Changed On'` | No | — |
| `al_internalnotes` | — | No *(table `al_resolution` not connected)* | — |

---

## 4. Detailed Findings & Remediation Table

| Finding ID | File & Line | Control / Context | Formula Excerpt | Rule / Column Violated | Severity | Remediation (Target Custom API / Control) |
|---|---|---|---|---|---|---|
| **`CF-G13-F05`** | [frmWorkReport.pa.yaml:1296](../../../../apps/canvas/Other/Src/frmWorkReport.pa.yaml#L1296) | `btnRptSubmit.OnSelect` (branch 1: submit existing Draft) | `Patch('Work Reports', varCurrentReport, { ..., 'Report Status': 'Report Status'.Submitted, 'Submitted On': Now() })` | `LAW-03`, `ADR-007`, `US-02.4/CA-02`, `RN-10/11/12` — Direct write to `al_reportstatus` & `al_submittedon` | **CRITICAL** | Save draft content only (`Draft`), then invoke Unbound Custom API **`al_SubmitWorkReport`** (`US-04.4`) with `WorkReportId`, `ClientOperationId`, `CorrelationId`. Server sets `al_reportstatus = 120910001` & UTC `al_submittedon`. |
| **`CF-G13-F06`** | [frmWorkReport.pa.yaml:1311](../../../../apps/canvas/Other/Src/frmWorkReport.pa.yaml#L1311) | `btnRptSubmit.OnSelect` (branch 2: create & submit new version) | `Patch('Work Reports', Defaults('Work Reports'), { ..., 'Report Status': 'Report Status'.Submitted, 'Submitted On': Now(), 'Author User': nfCurrentUser, 'Version Number (al_versionnumber)': Coalesce(Max(...), 0) + 1, 'Supersedes Report': varCurrentReport, 'Client Operation ID': locOpId })` | `LAW-03`, `ADR-007`, `US-02.4`, `RN-10/11/12/19` — Creates report directly in `Submitted`; spoofs `al_submittedon`, `al_authoruserid`, `al_versionnumber`, `al_supersedesreportid` via non-atomic `Max()+1` | **CRITICAL** | Never create directly in `Submitted`. Create `Draft` with server-validated author/version (or dedicated draft create/submit flow), then invoke **`al_SubmitWorkReport`** (`US-04.4`). Enforce `al_wr_item_ver_key` and validation plugins (`US-04.2`). |
| **`CF-G13-F07`** | [frmWorkReport.pa.yaml:1368](../../../../apps/canvas/Other/Src/frmWorkReport.pa.yaml#L1368) | `btnRptSubmit.OnSelect` (step 2: supersede prior report) | `Patch('Work Reports', prevReport, {'Report Status': 'Report Status'.Superseded})` | `LAW-03`, `ADR-007`, `RN-12` — Client modifies a previously `Submitted` report in a separate non-atomic call; failure only displays warning toast (`L1373–1378`), leaving two `Submitted` versions | **CRITICAL** | **Remove entirely from client.** `al_SubmitWorkReport` (`US-04.4`) must atomically transition `al_supersedesreportid` to `Superseded (120910003)` inside the Dataverse transaction. |
| **`CF-G13-F08`** | [frmWorkReport.pa.yaml:1386](../../../../apps/canvas/Other/Src/frmWorkReport.pa.yaml#L1386) | `btnRptSubmit.OnSelect` (step 3: mark task submitted) | `Patch('Work Items', varSelectedWorkItem, { 'Work Item Status': 'Work Item Status'.Submitted, 'Submitted On': Now() })` | `LAW-03`, `ADR-007`, `US-02.4/CA-02` — Client sets `al_workitemstatus` & `al_submittedon` outside report transaction; never updates `al_request` (`Work Completed 120910007`) or `al_statushistory` | **CRITICAL** | **Remove entirely from client.** `al_SubmitWorkReport` (`US-04.4`) must atomically set `al_workitem.al_workitemstatus = 120910003`, UTC `al_submittedon`, and call **`al_TransitionRequestStatus`** (`US-04.1` + `US-04.6`) when multi-task aggregation passes. |
| **`CF-G13-F01`** | [scrMyTasks.pa.yaml:613](../../../../apps/canvas/Other/Src/scrMyTasks.pa.yaml#L613) | `btnTasksStart.OnSelect` | `Patch('Work Items', ThisItem.'Work Item', { 'Work Item Status': 'Work Item Status'.'In Progress', 'Started On': Coalesce(ThisItem.'Work Item'.'Started On', Now()) })` | `LAW-03`, `ADR-007` — Direct write to `al_workitemstatus` & `al_startedon`; skips `al_request` transition (`120910005` → `120910006`) & `al_statushistory`; no double-click guard (`locBusy`) | **HIGH** | Replace with server-side **`al_TransitionRequestStatus`** (`US-04.1`, `Action = "StartWork"`, `TargetStatus = 120910006`) or dedicated StartWork handler so `al_workitem` status, UTC `al_startedon`, `al_request`, and `al_statushistory` update atomically. Add `locBusy` guard. |
| **`CF-G13-F02`** | [frmWorkReport.pa.yaml:768](../../../../apps/canvas/Other/Src/frmWorkReport.pa.yaml#L768) | `btnRptStart.OnSelect` | `Patch('Work Items', varSelectedWorkItem, { 'Work Item Status': 'Work Item Status'.'In Progress', 'Started On': Coalesce(varSelectedWorkItem.'Started On', Now()) })` | `LAW-03`, `ADR-007` — Duplicate direct write to `al_workitemstatus` & `al_startedon`; skips `al_request` transition & `al_statushistory` | **HIGH** | Replace with the exact same server-side **`al_TransitionRequestStatus`** (`US-04.1`, `Action = "StartWork"`) call as `CF-G13-F01`. |
| **`CF-G13-F04`** | [frmWorkReport.pa.yaml:1201](../../../../apps/canvas/Other/Src/frmWorkReport.pa.yaml#L1201) | `btnRptSaveDraft.OnSelect` (create new Draft branch) | `Patch('Work Reports', Defaults('Work Reports'), { ..., 'Report Status': 'Report Status'.Draft, 'Author User': nfCurrentUser, 'Version Number (al_versionnumber)': Coalesce(Max(...), 0) + 1, 'Supersedes Report': varCurrentReport, 'Client Operation ID': locOpId })` | `LAW-03`, `RN-12`, `RN-19` — Client assigns `al_reportstatus`, `al_authoruserid`, `al_versionnumber` (race-prone `Max()+1`), and `al_supersedesreportid` | **HIGH** | Enforce `Draft (120910000)` default, `al_authoruserid = InitiatingUserId`, monotonic `al_versionnumber`, and `al_supersedesreportid` integrity server-side via pre-create validation plugin (`US-04.2`) / `al_wr_item_ver_key` (or draft-creation Custom API). Keep `locOpId` only for client idempotency. |
| **`CF-G13-F03`** | [frmWorkReport.pa.yaml:1188](../../../../apps/canvas/Other/Src/frmWorkReport.pa.yaml#L1188) | `btnRptSaveDraft.OnSelect` (update existing Draft branch) | `If(!IsBlank(varCurrentReport) && varCurrentReport.'Report Status' = 'Report Status'.Draft, Patch('Work Reports', varCurrentReport, { Name, Summary, Findings, Recommendation, Result }), ...)` | `LAW-03`, `US-02.4/CA-03`, `RN-12` — Writes only editable content fields (no status/timestamp columns), **but** immutability of non-Draft reports is enforced solely in client formula (`Technician` has `Write: Basic` on `al_workreport`) | **MEDIUM** | Permitted only for `Draft` saves once server-side **`US-04.2`** pre-update plugin blocks any `PATCH` to `al_workreport` where `al_reportstatus != 120910000` (`Draft`). Refresh `varCurrentReport` before save to avoid stale status checks. |
| **`CF-G13-F09`** | [frmWorkReport.pa.yaml:876](../../../../apps/canvas/Other/Src/frmWorkReport.pa.yaml#L876), [:939](../../../../apps/canvas/Other/Src/frmWorkReport.pa.yaml#L939), [:999](../../../../apps/canvas/Other/Src/frmWorkReport.pa.yaml#L999), [:1060](../../../../apps/canvas/Other/Src/frmWorkReport.pa.yaml#L1060), [:1103](../../../../apps/canvas/Other/Src/frmWorkReport.pa.yaml#L1103) | `txtRptName`, `txtRptSummary`, `txtRptFindings`, `txtRptRecommendation`, `drpRptResult` | Missing `DisplayMode` read-only expression (only buttons at `L1170`, `L1265` are gated) | `US-02.4/CA-03` — Form inputs remain editable when task is not `In Progress` or when viewing a `Submitted`/`Accepted`/`Superseded` report | **MEDIUM** | Set `DisplayMode` on all 5 inputs to `Edit` only when `varSelectedWorkItem.'Work Item Status' = 'Work Item Status'.'In Progress'` and report is either blank or `Draft` (and `!locBusy`). Add explicit *"Create new version (vN+1)"* UX when `Returned` (`US-02.4` Sec. 4.4). |
| **`CF-G13-F10`** | [frmWorkReport.pa.yaml:1241](../../../../apps/canvas/Other/Src/frmWorkReport.pa.yaml#L1241), [:1354](../../../../apps/canvas/Other/Src/frmWorkReport.pa.yaml#L1354), [:1414](../../../../apps/canvas/Other/Src/frmWorkReport.pa.yaml#L1414) | `locOpId` & retry state in `btnRptSaveDraft` / `btnRptSubmit` | `UpdateContext({locOpId: Text(GUID())})` after draft save & before steps 2/3; `Set(varCurrentReport, Blank())` on submit success | `RN-19`, `US-02.4` Sec. 4.1 — Regenerating `locOpId` breaks stable idempotency key reuse across save/submit retries; clearing `varCurrentReport` drops state before navigating | **MEDIUM** | Keep a stable `al_clientoperationid` per logical submit attempt and pass it directly as `ClientOperationId` to **`al_SubmitWorkReport`** (`US-04.4`). Rotate `locOpId` only when starting a new version/attempt after confirmed server response. |
| **`CF-G13-F11`** | [scrMyTasks.pa.yaml:634](../../../../apps/canvas/Other/Src/scrMyTasks.pa.yaml#L634) & overall workflow | `btnTasksStart` post-patch notification + absent `al_request` transitions | `Notify(If(ThisItem.'Work Item'.'Work Item Status' = 'Work Item Status'.'In Progress', nfTxt.alreadyInProgress, nfTxt.okStarted), ...)` | `LAW-03` / `US-04.1` / `US-04.6` — `al_request` never transitions (`120910005→120910006→120910007`) and `al_statushistory` is never written; post-patch notify inspects stale `ThisItem` | **MEDIUM** | Covered when `StartWork` calls **`al_TransitionRequestStatus`** (`US-04.1`) and `Submit` calls **`al_SubmitWorkReport`** (`US-04.4`). Use returned API response for notifications/refresh. |
| **`CF-G13-F12`** | [CanvasManifest.json](../../../../apps/canvas/CanvasManifest.json) (`enabledataverseoffline: false`) & all `.pa.yaml` | Offline readiness check (`US-02.3/CA-03`, `US-02.4/T03`, `US-02.5`, `US-02.6`) | `0` calls to `SaveData(`, `LoadData(`, `ClearData(`, `Connection.Connected`, `Connection.Metered` | `US-02.5` / `US-02.6` / `US-02.3/CA-03` — No offline cache, no offline detection banner, no pending-sync queue (still blocked by `KB-Q01`/`KB-Q07`) | **LOW** | Defer full offline sync pending `KB-Q01`/`KB-Q07`. At minimum, add `Connection.Connected` guard before calling `al_SubmitWorkReport` and `IsBlank(varRequest)` warning banner (`US-02.3/CA-03`). |
| **`CF-G13-F13`** | [CanvasManifest.json](../../../../apps/canvas/CanvasManifest.json), [App.pa.yaml:19](../../../../apps/canvas/Other/Src/App.pa.yaml#L19), [scrUserProfile.pa.yaml:231](../../../../apps/canvas/Other/Src/scrUserProfile.pa.yaml#L231) | Hygiene, parser error, locale, delegation & PII display | `ParserErrorCount: 1`; `nfLang = "en"` vs `UserLocale: "es-ES"`; `User().Email` shown in `lblProfNoUserMsg`; `Max(Filter(...))` / `CountRows(Filter(...))` / `in nfMyTeamIds` | Quality / Delegation (`500`-row cap) — Unresolved parser error in unpacked app; non-delegable queries risk wrong version numbers or KPI counts past 500 rows | **LOW** | Resolve the 1 parser error in Power Apps Studio before refactoring. Move version numbering server-side (`CF-G13-F04`). Confirm `nfLang` policy and keep `User().Email` error text minimal. |

---

## 5. Read Exposure & Privacy Notes (`US-02.3` / `LAW-04`)

1. **`al_internalnotes` / `al_resolution`:** **Not exposed.** Neither `al_resolution` nor `al_internalnotes` appears in `DataSources/` or any `.pa.yaml` file.
2. **`al_communicationlog` / `al_assignmentrule`:** **Not exposed.** Neither table is connected.
3. **`al_request` (Dataverse metadata vs UI):** The UI displays only `'Request Number'`, `'Request Type'.Name`, `Name`, `Priority`, `'Received On'`, and `Description` (`frmWorkReport.pa.yaml:631–691`). However, the connected `Requests` data source schema includes `al_requeststatus`, `al_applicantcontactid`, `al_applicantaccountid`, `al_externalreference`, `al_routingkey`, `al_resolvedon`, `al_closedon`, and `al_laststatuschangedon`. Per `KB-C06`, `CaseFlow - Technician` currently holds `al_request R:L` and `al_review R:G` at the Dataverse role level — server-side privilege tightening (`G-16`) remains required.
4. **`Reviews`:** `frmWorkReport.pa.yaml` reads `'Return Reason'`, `Comments`, `'Reviewed On'`, `'Reviewer User'.'Full Name'`, and `'Review Decision'` (expected per `US-02.3` Sec. 4.1 for returned tasks).
5. **User profile PII (`scrUserProfile.pa.yaml`):** Displays current user's `'Full Name'`, `'Job Title'`, `'Primary Email'`, `'Main Phone'`, `'Mobile Phone'`, `City`, `Manager.'Full Name'`, `'User Name'`, `'Entity Image'`, and `User().Email` in `lblProfNoUserMsg` (`L231`). Only self-record `nfCurrentUser` is rendered (subject to Dataverse `systemuser` read permissions).

---

## 6. Recommended Remediation Sequence

1. **Backend first (unblocks Canvas refactoring — `G-01` / `G-08`):**
   - Implement & deploy **`al_TransitionRequestStatus`** (`US-04.1`) + atomic `al_statushistory` (`US-04.6`).
   - Implement & deploy validation plugins (`US-04.2`) locking non-`Draft` `al_workreport` rows and server-owned columns (`al_reportstatus`, `al_submittedon`, `al_authoruserid`, `al_versionnumber`, `al_workitemstatus`, `al_startedon`).
   - Implement & deploy **`al_SubmitWorkReport`** (`US-04.4`) handling atomic submit, supersede (`Superseded 120910003`), task update, multi-task aggregation, and `al_request` transition.
2. **Canvas App refactoring (`apps/canvas/` in Studio, then re-unpack):**
   - Replace `CF-G13-F01` & `F02` (`btnTasksStart`, `btnRptStart`) with `al_TransitionRequestStatus` (`StartWork`).
   - Replace `CF-G13-F05`, `F06`, `F07`, `F08` (`btnRptSubmit`) with single-call `al_SubmitWorkReport`.
   - Harden `CF-G13-F04` / `F03` (`btnRptSaveDraft`) and fix `CF-G13-F09` (read-only `DisplayMode`), `CF-G13-F10` (stable `locOpId`), `CF-G13-F11` (post-call state/notify), and `CF-G13-F13` (parser error).
3. **Verification (Rung 4 runtime probes):**
   - Re-run this static audit on the updated unpacked source expecting **0** `LAW-03`-violating `Patch(` calls.
   - Execute `US-02.4/CA-01`, `CA-02`, `CA-03` (including direct Web API `PATCH` rejection on `Submitted` report) and `T-CONC-01` (idempotent duplicate `ClientOperationId`).

---

## 7. Verification Limitations

- Static review only (Rung 0). No runtime calls against DEV Dataverse, no Power Apps Studio execution, and no direct inspection of `CaseFlow.Plugins` binary/source.
- Line references correspond to `apps/canvas/Other/Src/*.pa.yaml` at the current unpacked snapshot. `apps/canvas/Src/*.fx.yaml` legacy mirror files were not used as primary source (`Other/Src/*.pa.yaml` is canonical per task scope).

---

## 8. Re-auditoría en DEV (2026-12-30)

**Fuente revisada:** versión publicada de la Canvas App en DEV (última publicación 2026-12-26), idéntica a `apps/canvas/` en `main`. Solo lectura; sin cambios en la app.

### 8.1 Estado de los hallazgos

| Hallazgo | Estado | Detalle |
|---|---|---|
| `CF-G13-F01`, `F02` | **RESUELTO** | `btnTasksStart` y `btnRptStart` llaman a `al_TransitionRequestStatus` (`StartWork`) |
| `CF-G13-F05`–`F08` | **RESUELTO** | `btnRptSubmit` hace una sola llamada a `al_SubmitWorkReport` (informe, versión anterior, tarea y expediente en una transacción) |
| `CF-G13-F03`, `F04` | **ACEPTADO con riesgo residual bajo** | Quedan 4 `Patch(` en `frmWorkReport` (Save draft y paso 1 de Submit) que solo escriben el contenido del borrador. Los validadores `US-04.2` están activos y los protegen en servidor (§8.2) |
| `CF-G13-F09` | **RESUELTO** | Los 5 campos del informe solo son editables con la tarea *In Progress* |
| `CF-G13-F10` | **RESUELTO** | El mismo `locOpId` sirve al borrador y a `al_SubmitWorkReport`; se renueva solo tras un envío confirmado |

**Recuento:** `Patch(` que escriben columnas de estado, auditoría o gobierno: **0** (antes 7).

### 8.2 Pruebas de servidor en DEV (identidad Synth Technician)

Rechazadas sin escribir datos (recuento de informes igual antes y después).

| # | Caso | Respuesta | Resultado |
|---|---|---|---|
| C1 | Leer `al_resolution` | `403`, sin privilegio | **PASS** (`US-02.3/CA-02`) |
| C2 | Leer `al_communicationlog` | `403`, sin privilegio | **PASS** (`US-02.3/CA-02`) |
| C3 | Escribir `al_request` | `403`, sin privilegio | **PASS** (`US-02.3/T-NEG-01`) |
| C4 | Crear un informe en *Submitted* | `CASEFLOW_AUTHORIZATION`: *A work report is created as Draft* | **PASS** (F04) |
| C5 | Crear un borrador con otro autor | `CASEFLOW_AUTHORIZATION`: *The author of a work report is the user who creates it* | **PASS** (F04) |
| C6 | Crear un borrador con `al_submittedon` | `CASEFLOW_AUTHORIZATION`: *al_submittedon is set by the server* | **PASS** (F04) |

La inmutabilidad de informes enviados (F03) se probó en la batería negativa del mismo día: editar un informe *Accepted* o *Superseded* se rechaza (`N14`, `N15` en la evidencia de `US-01.4`/`US-01.5`).

### 8.3 Riesgo residual (bajo)

El número de versión de un borrador nuevo lo calcula el cliente (`Max(...) + 1`).
- **Duplicados:** imposibles. La clave alternativa `al_wr_item_ver_key` (trabajo + versión) está activa y rechaza el segundo guardado concurrente; el usuario ve un error y reintenta.
- **Saltos:** un cliente manipulado podría asignar una versión con salto (por ejemplo `9` en lugar de `3`). El servidor solo exige versión ≥ 1 y mayor que la del informe sustituido. Es cosmético: no da acceso ni altera estados.
- **Mitigación posible (no planificada en Fase 1):** una Custom API de borradores que asigne la versión en servidor.

### 8.4 Pendiente en `US-02.3`

- **`CA-01`:** la tarjeta de contexto no muestra el estado del expediente.
- **`CA-03`:** si `al_request` no carga, la tarjeta se oculta sin aviso; falta un aviso de datos no disponibles.

Ambos son cambios de la Canvas App, sin autorizar todavía.
