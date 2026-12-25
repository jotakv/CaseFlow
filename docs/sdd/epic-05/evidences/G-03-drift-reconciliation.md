# G-03 — EPIC 05 Flow Drift Reconciliation (DEV `CaseFlow 1.0.0.12` vs Local Baseline)

> **Task / Gate:** `CF-G03-001` (`G-03` — Wave 2 Lane A)
> **Environment snapshot:** DEV unmanaged solution `CaseFlow` `1.0.0.12` (read-only export, publisher `Allsetic`)
> **Baseline compared (read-only, untouched):** `templates/us-05-*.json` (SHA-256 frozen in `source-baseline.json`) and [caseflow-epic05.yaml](../../../../contracts/power-automate/caseflow-epic05.yaml)
> **Privacy & hygiene (`LAW-05`):** Zero credentials, tokens, tenant IDs, org URLs, literal emails, or absolute machine paths are stored in this report or in `contracts/power-automate/sanitized/`.
> **Note on historical status:** DEV runtime states shown below (`Enabled` / `Disabled`) reflect the prior session log in [EPIC-05-cambios-DEV-2026-12.md](EPIC-05-cambios-DEV-2026-12.md) and are **not** re-verified cloud state in this offline reconciliation.

---

## 1. Complete Inventory of All 8 DEV `1.0.0.12` Workflows

All **8 of 8** exported workflows passed `allsetic-power-automate-engine sanitize-export` (`exit 0`, **91 total normalizations**) after the authorized `CF-LAW05-001` DEV remediation of `ALAutomationFailureAlertSupport` (`US-05.5`, see §4), and all 8 sanitized snapshots are stored verbatim under `contracts/power-automate/sanitized/`.

| # | DEV Workflow Name | Story / Scope | Contract ID (`caseflow-epic05.yaml`) | Baseline Template (Frozen) | `sanitize-export` Result | Normalizations | Sanitized Artifact | Historical DEV State |
|---|---|---|---|---|---|---:|---|---|
| 1 | `ALRequestSubmittedAutoAssign` | `US-05.1` (Core) | `102db9f7-3301-43ef-8d5c-644e2ff16b62` | [us-05-1-request-submitted-auto-assign.json](../../../../templates/us-05-1-request-submitted-auto-assign.json) | `exit 0` | 1 | [ALRequestSubmittedAutoAssign.json](../../../../contracts/power-automate/sanitized/ALRequestSubmittedAutoAssign.json) | Disabled |
| 2 | `ALTechAssignmentNotify` | `US-05.2` (Core) | `2bf144e9-1696-479d-823a-ced4a70fd681` | [us-05-2-notify-tech-assignment.json](../../../../templates/us-05-2-notify-tech-assignment.json) | `exit 0` | 33 | [ALTechAssignmentNotify.json](../../../../contracts/power-automate/sanitized/ALTechAssignmentNotify.json) | Enabled |
| 3 | `ALWorkReportSubmittedNotifyReviewer` | `US-05.3` (Core) | `44493c1e-9391-4dcf-a10e-8fd2e758e1d6` | [us-05-3-notify-report-ready.json](../../../../templates/us-05-3-notify-report-ready.json) | `exit 0` | 35 | [ALWorkReportSubmittedNotifyReviewer.json](../../../../contracts/power-automate/sanitized/ALWorkReportSubmittedNotifyReviewer.json) | Enabled |
| 4 | `ALResolutionPublishedNotifyApplicant` | `US-05.4` (Core) | `2c3ca528-8d19-4bc4-9248-e23b09a84e01` | [us-05-4-notify-resolution.json](../../../../templates/us-05-4-notify-resolution.json) | `exit 0` | 2 | [ALResolutionPublishedNotifyApplicant.json](../../../../contracts/power-automate/sanitized/ALResolutionPublishedNotifyApplicant.json) | Disabled |
| 5 | `ALAutomationFailureAlertSupport` | `US-05.5` (Core) | `a1f5f1f6-a799-46bf-9098-4c460f4c3c2a` | [us-05-5-automation-failure-alert.json](../../../../templates/us-05-5-automation-failure-alert.json) | `exit 0` *(remediated `CF-LAW05-001`)* | 14 | [ALAutomationFailureAlertSupport.json](../../../../contracts/power-automate/sanitized/ALAutomationFailureAlertSupport.json) | Enabled (`statecode=1, statuscode=2`) |
| 6 | `ALInfoRequestNotifyApplicant` | Optional / post-EPIC 05 | Not in YAML | None | `exit 0` | 2 | [ALInfoRequestNotifyApplicant.json](../../../../contracts/power-automate/sanitized/ALInfoRequestNotifyApplicant.json) | Disabled |
| 7 | `ALOfficerAssignmentNotify` | Optional / post-EPIC 05 | Not in YAML | None | `exit 0` | 2 | [ALOfficerAssignmentNotify.json](../../../../contracts/power-automate/sanitized/ALOfficerAssignmentNotify.json) | Disabled |
| 8 | `ALRequestSubmittedConfirmApplicant` | Optional / post-EPIC 05 | Not in YAML | None | `exit 0` | 2 | [ALRequestSubmittedConfirmApplicant.json](../../../../contracts/power-automate/sanitized/ALRequestSubmittedConfirmApplicant.json) | Disabled |

> **Why `US-05.2` (33) and `US-05.3` (35) had higher normalization counts:** those two workflows carry empty `"metadata": {}` designer objects across actions/triggers in DEV exports (plus parameter display-name casing changes) compared to the compact JSON layout of the other workflows.

---

## 2. Structural Drift Analysis — Core Flows (`US-05.1` to `US-05.4`)

### 2.1 Shared Drift Patterns Applied in DEV (`1.0.0.7` → `1.0.0.11`)

All four passing core flows (`US-05.1`–`US-05.4`) share the following resilience upgrades deployed directly to DEV after the frozen `templates/us-05-*.json` baseline:

1. **Duplicate-key conflict handling (`409` / `412`):** Every `CreateRecord` write into `al_communicationlogs` is guarded by a `Conflict_*` `If` branch on `statusCode` `409` or `412`:
   - Duplicate conflict → `Terminate_Duplicate_*` with `runStatus: "Succeeded"`.
   - Non-conflict failure → `Rethrow_*` `Compose` action (deliberately invalid JSON parse) to force failure propagation into `Scope_Catch`.
2. **Nested failure inspection (`Scope_Catch/Filter_Failed_Actions`):** `inputs.from` changed from `@result('Scope_Try')` to `@union(createArray(actions('<...>'), ...), result('Scope_Try'))` so failures inside nested `If` branches are not masked.
3. **Extended error classification & detail formatting (`Scope_Catch/Compose_Sanitized_Error`):**
   - `category` adds prefix matching on `error.message` / `outputs.body.error.message` for `CASEFLOW_FUNCTIONAL` (`120910001`), `CASEFLOW_CONFLICT` (`120910001`), and `CASEFLOW_CONTRACT` (`120910003`), plus workflow runtime codes (`WorkflowOperationParametersRuntimeMissingValue`, `InvalidTemplate`, `ExpressionEvaluationFailed`, `WorkflowOperationInputsInvalidProperty` → `120910003`).
   - `detail` adds `[HTTP <code>]` (or `[<errorCode>]` when `statusCode` is null) and reads nested `outputs.body.error.message` before falling back to the default message.
4. **Exponential retry policies on read/API operations:**
   - Dataverse reads (`GetItem`, `ListRecords`): `retryPolicy: { "type": "exponential", "count": 3, "interval": "PT10S" }`.
   - Custom API call (`Call_AssignCaseWork` in `US-05.1`): `retryPolicy: { "type": "exponential", "count": 2, "interval": "PT15S" }`.
   - Email send actions (`SendEmailV2`): remain `retryPolicy: { "type": "none" }` (no drift).
5. **Retry claim respects `al_NotificationsEnabled` (`US-05.2`, `US-05.3`, `US-05.4`):** `Claim_Retry_Communication_Log` changed `item/al_deliverystatus` from hardcoded `120910001` to `@if(equals(toLower(trim(parameters('...al_NotificationsEnabled...'))), 'true'), 120910001, 120910004)`.
6. **Missing-recipient log upsert (`US-05.2`, `US-05.3`, `US-05.4`):** Direct `Log_Missing_*` `CreateRecord` replaced with `Check_Log_Missing_*` `If` (`length == 0` → `CreateRecord` with `409`/`412` conflict guard; else `UpdateOnlyRecord` incrementing `al_attemptcount`).
7. **Schema wrapper:** Exported JSONs include `properties.templateName` (`null` in `US-05.1`/`US-05.4` and optionals; `""` in `US-05.2`/`US-05.3`) and omit top-level `schemaVersion` key ordering differences.

### 2.2 Per-Flow Structural Diff Summary

| Flow | Triggers & Filter Expressions | Connection References | Env Var Parameters | Actions (`TPL` → `DEV`) | Key Flow-Specific Drift |
|---|---|---|---|---|---|
| `US-05.1` (`ALRequestSubmittedAutoAssign`) | **Match** — `When_Request_Submitted`, `al_request`, `msg=4`, `scope=4`, `filteringattributes: al_requeststatus`, `filterexpression: al_requeststatus eq 120910001` | **Match** — `shared_commondataserviceforapps` | **Match** — none (only `$authentication`, `$connections`) | `25` → `28` (`+3` / `-0`; `7` common modified) | Adds `Conflict_Log_No_Matching_Rule` (`409`/`412` guard + `Rethrow_Log_No_Matching_Rule`). Adds `retryPolicy` (`count:2, PT15S`) on `Call_AssignCaseWork` and (`count:3, PT10S`) on 4 read actions (`Get_Request`, `Get_RequestType`, `List_AssignmentRules`, `List_Existing_NoRule_Log`). `Call_AssignCaseWork` passes 7 params (omits optional `WorkItemId` for Officer role `120910000`). |
| `US-05.2` (`ALTechAssignmentNotify`) | **Match** — `When_Tech_Assignment_Active`, `al_assignment`, `msg=4`, `scope=4`, `filteringattributes: al_assignmentstatus,al_assignmentrole,al_workitemid`, `filterexpression: al_assignmentrole eq 120910001 and al_assignmentstatus eq 120910000 and _al_workitemid_value ne null` | **Match** — `shared_commondataserviceforapps`, `shared_office365` | **DRIFT (display-name keys & default)** — `al_InternalAppBaseUrl (al_InternalAppBaseUrl)` (`""`) → `AL Internal App Base Url (al_InternalAppBaseUrl)` (`"https://make.powerapps.com"`); `al_NotificationsEnabled (al_NotificationsEnabled)` → `AL Notifications Enabled (al_NotificationsEnabled)` | `29` → `37` (`+9` / `-1`; `11` common modified) | Parameter key rename propagated to `Create_Communication_Log`, `Claim_Retry_Communication_Log`, `Check_Notifications_Enabled`, `Send_Tech_Assignment_Email`. Adds `Conflict_Create_Communication_Log` and `Check_Log_Missing_Recipient` (`+` conflict/update branches). Adds `retryPolicy` (`count:3, PT10S`) on 5 read actions (`Get_Assignment`, `Get_WorkItem`, `Get_Request`, `List_Existing_CommunicationLog`, `List_Recipient_Users`). |
| `US-05.3` (`ALWorkReportSubmittedNotifyReviewer`) | **Match** — `When_WorkReport_Submitted`, `al_workreport`, `msg=4`, `scope=4`, `filteringattributes: al_reportstatus`, `filterexpression: al_reportstatus eq 120910001` | **Match** — `shared_commondataserviceforapps`, `shared_office365` | **DRIFT (display-name keys & default)** — same rename & `"https://make.powerapps.com"` default as `US-05.2` | `32` → `42` (`+12` / `-2`; `13` common modified) | **1) Unclaimed failure logging:** replaces `Scope_Catch/.../Compose_Failure_Fallback` with `Check_Failure_Request_Known` → `Create_Failure_Communication_Log` (when `Get_Request` or `Get_WorkItem._al_requestid_value` is available) or `Compose_Failure_No_Request`. **2) Parameter rename** in 4 actions. **3) Subtle logic drift:** `Claim_Retry_Communication_Log` checks only `al_NotificationsEnabled == 'true'` (omits the `al_requiresreview != false` check present on `Create_Communication_Log`). **4)** Adds `Conflict_Create_Communication_Log`, `Check_Log_Missing_Reviewer_Email`, and `retryPolicy` (`count:3, PT10S`) on 7 read actions (`Get_WorkReport`, `Get_WorkItem`, `Get_Request`, `List_Existing_CommunicationLog`, `List_Active_Reviewer_Assignments`, `Get_RequestType`, `List_Reviewer_Users`). |
| `US-05.4` (`ALResolutionPublishedNotifyApplicant`) | **Match** — `When_Resolution_Published`, `al_resolution`, `msg=4`, `scope=4`, `filteringattributes: al_ispublished,al_iscurrent`, `filterexpression: al_ispublished eq true and al_iscurrent eq true` | **Match** — `shared_commondataserviceforapps`, `shared_office365` | **Match** — lowercase `al_NotificationsEnabled (al_NotificationsEnabled)` (`"false"`), `al_PortalBaseUrl (al_PortalBaseUrl)` (`""`) | `28` → `36` (`+9` / `-1`; `8` common modified) | Retains lowercase parameter keys (unlike `US-05.2`/`US-05.3` and the 3 optional flows). Adds `Conflict_Create_Communication_Log`, `Check_Log_Missing_Applicant_Email`, `retryPolicy` (`count:3, PT10S`) on 5 read actions (`Get_Resolution_Public`, `Get_Request_Public`, `Get_RequestType_Public`, `Get_Applicant_Contact`, `List_Existing_CommunicationLog`), and `al_NotificationsEnabled`-aware `Claim_Retry_Communication_Log`. Forbidden internal columns (`al_internalnotes`, `al_reason`, `al_findings`, `al_comments`, `al_returnreason`) remain absent. |

### 2.3 Contract Drift vs `caseflow-epic05.yaml`

- **Connection reference naming (expected mapping boundary):** `caseflow-epic05.yaml` declares solution logical names (`al_sharedcommondataserviceforapps`, `al_sharedoffice365_notifications`), whereas workflow definitions use embedded API keys (`shared_commondataserviceforapps`, `shared_office365`). No drift in API names.
- **Safety flags:** `caseflow-epic05.yaml` keeps `activation.desiredState: disabled` and `deployment.allowUpdate: false` across all 5 core flows.
- **Missing flows:** The 3 optional DEV workflows (§3) are not declared in `caseflow-epic05.yaml` and have no baseline templates under `templates/`.
- **Default value drift:** `AL Internal App Base Url (al_InternalAppBaseUrl)` carries `defaultValue: "https://make.powerapps.com"` in DEV `US-05.2`, `US-05.3`, and `ALOfficerAssignmentNotify`, versus `""` in the frozen baseline templates (public Microsoft URL, not an org URL, but inconsistent across flows).
- **Related Custom API note (`D-1`):** `US-05.1` calls `al_AssignCaseWork` cleanly against the 8-parameter DEV contract, though `ExecutePrivilegeName` is not yet set on the Custom API in DEV `1.0.0.12`.

---

## 3. Optional / Post-EPIC 05 Workflows (Present in DEV, Absent from Contract)

All 3 optional workflows already implement the `US-05.5` resilience standard (`409`/`412` conflict guards, `union(createArray(...), result('Scope_Try'))`, `CASEFLOW_*` error classification, `retryPolicy` `count:3, PT10S` exponential on reads, `none` on `SendEmailV2`, and `al_NotificationsEnabled`-aware retry claim). Details in [OPTIONAL-flows-evidence.md](OPTIONAL-flows-evidence.md).

| Workflow | Trigger Entity & Filter (`msg=4`, `scope=4`) | Env Var Parameters (DEV keys & defaults) | Actions | `SendEmailV2` Action |
|---|---|---|---:|---|
| `ALInfoRequestNotifyApplicant` | `al_informationrequest` · `filteringattributes: al_informationstatus,al_publicinstruction` · `filterexpression: al_informationstatus eq 120910000` | `AL Notifications Enabled (al_NotificationsEnabled)` (`"false"`), `AL Portal Base Url (al_PortalBaseUrl)` (`""`) | 37 | `Send_Info_Request_Email` |
| `ALOfficerAssignmentNotify` | `al_assignment` · `filteringattributes: al_assignmentstatus,al_assignmentrole,al_assigneeuserid,al_assigneeteamid` · `filterexpression: al_assignmentrole eq 120910000 and al_assignmentstatus eq 120910000 and _al_requestid_value ne null` | `AL Internal App Base Url (al_InternalAppBaseUrl)` (`"https://make.powerapps.com"`), `AL Notifications Enabled (al_NotificationsEnabled)` (`"false"`) | 36 | `Send_Officer_Assignment_Email` |
| `ALRequestSubmittedConfirmApplicant` | `al_request` · `filteringattributes: al_requeststatus` · `filterexpression: al_requeststatus eq 120910001` | `AL Notifications Enabled (al_NotificationsEnabled)` (`"false"`), `AL Portal Base Url (al_PortalBaseUrl)` (`""`) | 35 | `Send_Submission_Ack_Email` |

---

## 4. P0 Security Finding — `US-05.5` (`ALAutomationFailureAlertSupport`) — **REMEDIATED (`CF-LAW05-001`)**

- **Status:** **RESOLVED IN DEV (`2026-12-25`, `CF-LAW05-001`)** — **8/8 workflows pass `sanitize-export` (`exit 0`)**.
- **Original finding:** `allsetic-power-automate-engine sanitize-export` refused the initial DEV `1.0.0.12` export (`exit 1`: `Forbidden literal email address in template/contract`, `LAW-05`).
- **Root cause confirmed:** `environmentvariabledefinition.xml` for `al_SupportNotificationEmail` was clean (`defaultvalue` empty) and DEV already had an active `environmentvariablevalue` row (`already_present`), but `clientdata` of `ALAutomationFailureAlertSupport` stored a literal email inside `properties.definition.parameters["AL Support Notification Email (al_SupportNotificationEmail)"].defaultValue`.
- **Remediation executed (DEV only, `env_lock` acquired & released):**
  - Verified `OrganizationId` and `Friendly Name: DEV` (`LAW-11`).
  - Backed up `clientdata` to local scratch outside Git.
  - Patched ONLY `parameters["AL Support Notification Email (al_SupportNotificationEmail)"].defaultValue = ""` (keeping `Send_Support_Failure_Alert_Email` bound to `@trim(parameters('AL Support Notification Email (al_SupportNotificationEmail)'))` and preserving `statecode=1, statuscode=2`).
  - Re-read DEV workflow: `default_value_after_empty: true`, `remaining_emails_after: 0`.
  - Re-exported `CaseFlow` unmanaged solution read-only and ran `sanitize-export`: **`exit 0` (14 normalizations)** → saved to [ALAutomationFailureAlertSupport.json](../../../../contracts/power-automate/sanitized/ALAutomationFailureAlertSupport.json). Full re-check across all 8 exported workflows: **`ok=8 fail=0`**.
- **Hygiene:** Zero literal emails, tokens, org URLs, or secrets are stored in this repository.

---

## 5. Hygiene Scan Results (7 Sanitized JSONs)

Automated scan run on all 7 files copied into `contracts/power-automate/sanitized/`:

| File | Strict JSON | Lines | Bytes | Emails* | Org URLs | Abs Paths | Secrets / Keys | GUIDs | Public URLs Only |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| `ALInfoRequestNotifyApplicant.json` | PASS | 752 | 42655 | 0 | 0 | 0 | 0 | 0 | Azure Logic schema URL |
| `ALOfficerAssignmentNotify.json` | PASS | 748 | 40808 | 0 | 0 | 0 | 0 | 0 | Azure Logic schema URL, `https://make.powerapps.com` |
| `ALRequestSubmittedAutoAssign.json` | PASS | 532 | 28561 | 0 | 0 | 0 | 0 | 0 | Azure Logic schema URL |
| `ALRequestSubmittedConfirmApplicant.json` | PASS | 713 | 39214 | 0 | 0 | 0 | 0 | 0 | Azure Logic schema URL |
| `ALResolutionPublishedNotifyApplicant.json` | PASS | 774 | 44116 | 0 | 0 | 0 | 0 | 0 | Azure Logic schema URL |
| `ALTechAssignmentNotify.json` | PASS | 795 | 42910 | 0 | 0 | 0 | 0 | 0 | Azure Logic schema URL, `https://make.powerapps.com` |
| `ALWorkReportSubmittedNotifyReviewer.json` | PASS | 888 | 48534 | 0 | 0 | 0 | 0 | 0 | Azure Logic schema URL, `https://make.powerapps.com` |

\* `@odata.bind` property keys excluded from email regex check. Exact byte-for-byte parity confirmed against the `sanitize-export` output directory (`raw_eq=True`, `json_eq=True` for all 7 files).

---

## 6. Actionable Reconciliation Plan (Before Any Future `allsetic-power-automate-engine apply`)

**Do NOT run `allsetic-power-automate-engine apply` against DEV** until Steps 1–6 are completed and explicitly authorized for the target environment.

1. **P0 — Remediate `ALAutomationFailureAlertSupport` (`US-05.5`) in DEV:**
   - Remove the hardcoded literal email address and ensure `emailMessage/To` binds exclusively to `parameters('AL Support Notification Email (al_SupportNotificationEmail)')` with `defaultValue: ""`.
   - Re-export and re-run `sanitize-export`; confirm `exit 0` and add `contracts/power-automate/sanitized/ALAutomationFailureAlertSupport.json`.
2. **Standardize workflow parameter keys & defaults:**
   - Align `US-05.4` (`al_NotificationsEnabled`, `al_PortalBaseUrl`) with the title-case display-name convention used in `US-05.2`, `US-05.3`, `US-05.5`, and the 3 optional flows (or explicitly standardize all 8 on schema-name keys) so engine templating is uniform.
   - Decide whether `AL Internal App Base Url (al_InternalAppBaseUrl)` `defaultValue` should be `""` (strict fail-closed) rather than `"https://make.powerapps.com"`.
3. **Fix subtle `US-05.3` retry-claim guard:**
   - Verify whether `Claim_Retry_Communication_Log` in `US-05.3` should also check `not(equals(outputs('Get_WorkItem')?['body/al_requiresreview'], false))` to match `Create_Communication_Log`.
4. **Decide scope of the 3 optional flows:**
   - Either promote `ALInfoRequestNotifyApplicant`, `ALOfficerAssignmentNotify`, and `ALRequestSubmittedConfirmApplicant` into `caseflow-epic05.yaml` (and add backlog/spec entries + §4.1 idempotency keys in `US-05.5`) **or** mark them explicitly out of scope for engine-managed deploys.
5. **Reconcile templates and update `source-baseline.json` (in a dedicated authorized PR):**
   - Only after Steps 1–4, promote the 8 clean sanitized definitions into `templates/us-05-*.json` (and optional templates if adopted), strip redundant empty `metadata: {}` noise for clean diffs, and update `source-baseline.json` SHA-256 hashes.
   - Update `docs/sdd/epic-05/specs/US-05.1..5-spec.md` and [RUNBOOK_RECOVERY.md](../RUNBOOK_RECOVERY.md) to reflect `409`/`412` conflict guards, `CASEFLOW_*` error taxonomy, `message=4`, and `US-05.3` unclaimed failure logging.
6. **Offline verification gate before any DEV `apply`:**
   - Run `allsetic-power-automate-engine validate` against the updated contract and templates.
   - Run `allsetic-power-automate-engine diff` (read-only) against DEV and confirm **zero unexpected drift** before seeking session authorization for any `apply` (keeping `activation.desiredState: disabled` until smoke-tested).
