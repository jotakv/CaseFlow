/*
 * CaseFlow Back Office - command bar actions (al_/scripts/caseflow_commands.js).
 * Every status or assignment change goes through the server operations:
 *   al_TransitionRequestStatus (US-04.1), al_AssignCaseWork (US-04.3), al_ReviewWorkReport (US-04.4) and
 *   al_PublishResolution (US-04.5). Review and resolution collect their texts in al_/dialogs/caseflow_decision.html,
 *   which calls the API itself; the form is refreshed when the dialog closes.
 * The form never writes al_requeststatus or ownerid directly.
 * Ribbon: commands receive PrimaryControl (formContext); enable rules return true/false (hidden when false).
 */
var CaseFlow = window.CaseFlow || {};
CaseFlow.Commands = (function () {
    "use strict";

    var S = {
        Draft: 120910000, Submitted: 120910001, AssignedOfficer: 120910002, InReview: 120910003, MoreInfo: 120910004,
        AssignedTechnician: 120910005, InProgress: 120910006, WorkCompleted: 120910007, Returned: 120910008,
        PendingDecision: 120910009, Approved: 120910010, Rejected: 120910011, Closed: 120910012
    };
    var ROLE = { Officer: 120910000, Technician: 120910001, Approver: 120910002, Reviewer: 120910003 };
    var CHANNEL_MDA = 120910001;
    var WORK = { Pending: 120910000, Assigned: 120910001, Returned: 120910004 };
    var REPORT = { Submitted: 120910001 };
    var REVIEW = { Accepted: 120910000, Returned: 120910001 };
    var DECISION = { Approved: 120910000, Rejected: 120910001 };

    function id(fc) { return fc.data.entity.getId().replace(/[{}]/g, "").toLowerCase(); }
    function value(fc, attr) { var a = fc.getAttribute(attr); return a ? a.getValue() : null; }
    function isSaved(fc) { return fc.ui.getFormType() !== 1 && !!fc.data.entity.getId(); }
    function status(fc) { return value(fc, "al_requeststatus"); }
    function api() { return Xrm.Utility.getGlobalContext().getClientUrl() + "/api/data/v9.2/"; }

    function http(method, path, body) {
        return fetch(api() + path, {
            method: method,
            credentials: "same-origin",
            headers: {
                "Accept": "application/json", "Content-Type": "application/json; charset=utf-8",
                "OData-Version": "4.0", "OData-MaxVersion": "4.0"
            },
            body: body ? JSON.stringify(body) : undefined
        }).then(function (r) {
            return r.text().then(function (t) {
                var j = t ? JSON.parse(t) : {};
                if (!r.ok) throw new Error((j.error && j.error.message) || ("HTTP " + r.status));
                return j;
            });
        });
    }

    function rowVersion(requestId) {
        return http("GET", "al_requests(" + requestId + ")?$select=al_requestid").then(function (j) {
            var etag = j["@odata.etag"] || "";
            var m = /"(\d+)"/.exec(etag);
            return m ? m[1] : null;
        });
    }

    /* Business errors come as CASEFLOW_<CATEGORY>: message. Show them without the technical prefix. */
    function showError(e) {
        var msg = (e && e.message) || String(e);
        var m = /CASEFLOW_([A-Z]+):\s*(.*)/.exec(msg);
        var titles = { CONTRACT: "Operation not allowed", FUNCTIONAL: "Conditions not met", CONFLICT: "Conflict", AUTHORIZATION: "Not authorized" };
        return Xrm.Navigation.openAlertDialog({ title: m ? (titles[m[1]] || "Error") : "Error", text: m ? m[2] : msg });
    }

    function refresh(fc) {
        return fc.data.refresh(false).then(function () { fc.ui.refreshRibbon(); });
    }

    function confirm(title, text) {
        return Xrm.Navigation.openConfirmDialog({ title: title, text: text, confirmButtonLabel: "Confirm", cancelButtonLabel: "Cancel" })
            .then(function (r) { return r.confirmed; });
    }

    function busy(text, promise) {
        Xrm.Utility.showProgressIndicator(text);
        return promise.then(function (r) { Xrm.Utility.closeProgressIndicator(); return r; },
            function (e) { Xrm.Utility.closeProgressIndicator(); throw e; });
    }

    function ensureSaved(fc) {
        return fc.data.entity.getIsDirty() ? fc.data.save() : Promise.resolve();
    }

    /* ---------- Status transitions (al_TransitionRequestStatus) ---------- */
    function transition(fc, action, target, title, text) {
        var requestId = id(fc);
        return confirm(title, text).then(function (ok) {
            if (!ok) return;
            return ensureSaved(fc).then(function () {
                return busy("Processing...", rowVersion(requestId).then(function (rv) {
                    return http("POST", "al_TransitionRequestStatus", {
                        RequestId: requestId, TargetStatus: target, Action: action, ActorChannel: CHANNEL_MDA,
                        OperationKey: "MDA|" + action + "|" + requestId + "|" + rv,   // same click twice -> same key
                        ExpectedRowVersion: rv,
                        CorrelationId: "MDA-" + action + "-" + Date.now()
                    });
                }));
            }).then(function () { return refresh(fc); });
        }).catch(showError);
    }

    function submit(fc) { return transition(fc, "Submit", S.Submitted, "Submit request", "The request will move to Submitted and an officer will be assigned automatically. Continue?"); }
    function startReview(fc) { return transition(fc, "StartReview", S.InReview, "Start review", "The request will move to In Review. Continue?"); }
    function moveToFinalDecision(fc) { return transition(fc, "MoveToFinalDecision", S.PendingDecision, "Move to final decision", "The request will move to Pending Final Decision. Continue?"); }
    function close(fc) { return transition(fc, "Close", S.Closed, "Close request", "The request will be closed. Continue?"); }

    /* ---------- Assignments (al_AssignCaseWork) ---------- */
    function pickAssignee() {
        return Xrm.Utility.lookupObjects({
            entityTypes: ["systemuser", "team"], defaultEntityType: "systemuser", allowMultiSelect: false,
            filters: [{ entityLogicalName: "systemuser", filterXml: "<filter><condition attribute='isdisabled' operator='eq' value='0'/><condition attribute='accessmode' operator='eq' value='0'/></filter>" }]
        }).then(function (r) { return r && r.length ? r[0] : null; });
    }

    function assign(fc, requestId, role, roleLabel, workItemId) {
        return pickAssignee().then(function (who) {
            if (!who) return;
            var whoId = who.id.replace(/[{}]/g, "").toLowerCase();
            return confirm("Assign " + roleLabel, who.name + " will be assigned. Any previous active assignment with the same role will be marked as Superseded. Continue?")
                .then(function (ok) {
                    if (!ok) return;
                    var body = {
                        RequestId: requestId, AssignmentRole: role, ActorChannel: CHANNEL_MDA,
                        Reason: "Assigned from CaseFlow Back Office",
                        CorrelationId: "MDA-ASSIGN-" + Date.now()
                    };
                    body[who.entityType === "team" ? "AssigneeTeamId" : "AssigneeUserId"] = whoId;
                    if (workItemId) body.WorkItemId = workItemId;
                    return ensureSaved(fc).then(function () {
                        return busy("Assigning...", rowVersion(requestId).then(function (rv) {
                            body.AssignmentKey = "MDA|" + role + "|" + (workItemId || requestId) + "|" + whoId + "|" + rv;
                            return http("POST", "al_AssignCaseWork", body);
                        }));
                    }).then(function () { return refresh(fc); });
                });
        }).catch(showError);
    }

    function assignOfficer(fc) { return assign(fc, id(fc), ROLE.Officer, "officer"); }

    function workItemRequestId(fc) {
        var r = value(fc, "al_requestid");
        return r && r.length ? r[0].id.replace(/[{}]/g, "").toLowerCase() : null;
    }
    function assignTechnician(fc) { return assign(fc, workItemRequestId(fc), ROLE.Technician, "technician", id(fc)); }
    function assignReviewer(fc) { return assign(fc, workItemRequestId(fc), ROLE.Reviewer, "reviewer", id(fc)); }

    /* ---------- Review and resolution (dialog al_/dialogs/caseflow_decision.html) ---------- */
    function openDecisionDialog(fc, data, height) {
        return ensureSaved(fc).then(function () {
            return Xrm.Navigation.navigateTo(
                { pageType: "webresource", webresourceName: "al_/dialogs/caseflow_decision.html", data: JSON.stringify(data) },
                { target: 2, position: 1, width: { value: 560, unit: "px" }, height: { value: height, unit: "px" }, title: data.title });
        }).then(function () { return refresh(fc); }).catch(showError);
    }

    function review(fc, decision, title) {
        return openDecisionDialog(fc, { op: "review", workReportId: id(fc), decision: decision, title: title },
            decision === REVIEW.Accepted ? 380 : 500);
    }
    function acceptReport(fc) { return review(fc, REVIEW.Accepted, "Accept work report"); }
    function returnReport(fc) { return review(fc, REVIEW.Returned, "Return work report for correction"); }

    function resolve(fc, decision, title) {
        var requestId = id(fc);
        return ensureSaved(fc).then(function () { return rowVersion(requestId); }).then(function (rv) {
            return openDecisionDialog(fc, { op: "resolution", requestId: requestId, decision: decision, rowVersion: rv, title: title }, 700);
        }).catch(showError);
    }
    function approve(fc) { return resolve(fc, DECISION.Approved, "Approve request"); }
    function reject(fc) { return resolve(fc, DECISION.Rejected, "Reject request"); }

    function currentUserId() {
        return Xrm.Utility.getGlobalContext().userSettings.userId.replace(/[{}]/g, "").toLowerCase();
    }
    /* Hidden for the author of the report; the server enforces it too (RN-21). */
    function canReview(fc) {
        if (!isSaved(fc) || value(fc, "al_reportstatus") !== REPORT.Submitted) return false;
        var author = value(fc, "al_authoruserid");
        return !(author && author.length && author[0].id.replace(/[{}]/g, "").toLowerCase() === currentUserId());
    }

    /* ---------- Form events ---------- */
    var WORK_CREATE_FIELDS = ["al_name", "al_requestid", "al_description", "al_priority", "al_requiresreview", "al_dueon", "al_offlineeligible"];

    /* al_workitem main form OnLoad: on create the descriptive fields are editable and the status starts as Pending
       (the column has no default). Status, owner and dates stay read-only: they change only through the APIs. */
    function onWorkItemLoad(executionContext) {
        var fc = executionContext.getFormContext();
        var creating = fc.ui.getFormType() === 1;
        WORK_CREATE_FIELDS.forEach(function (f) {
            var c = fc.getControl(f);
            if (c) c.setDisabled(!creating);
        });
        if (!creating) return;
        var st = fc.getAttribute("al_workitemstatus");
        if (st && st.getValue() === null) st.setValue(WORK.Pending);
        ["al_workitemstatus", "al_requestid"].forEach(function (f) {
            var a = fc.getAttribute(f);
            if (a) a.setSubmitMode("always");
        });
    }

    /* ---------- Enable rules (hidden when false) ---------- */
    function is(fc, list) { return isSaved(fc) && list.indexOf(status(fc)) >= 0; }

    return {
        submit: submit, startReview: startReview, moveToFinalDecision: moveToFinalDecision, close: close,
        assignOfficer: assignOfficer, assignTechnician: assignTechnician, assignReviewer: assignReviewer,
        acceptReport: acceptReport, returnReport: returnReport, approve: approve, reject: reject,
        onWorkItemLoad: onWorkItemLoad,
        canReview: canReview,
        canDecide: function (fc) { return is(fc, [S.PendingDecision]); },
        canSubmit: function (fc) { return is(fc, [S.Draft]); },
        canStartReview: function (fc) { return is(fc, [S.AssignedOfficer]); },
        canMoveToFinalDecision: function (fc) { return is(fc, [S.InReview]); },
        canClose: function (fc) { return is(fc, [S.Approved, S.Rejected]); },
        canAssignOfficer: function (fc) { return is(fc, [S.Submitted, S.AssignedOfficer, S.InReview, S.MoreInfo]); },
        canAssignTechnician: function (fc) {
            if (!isSaved(fc) || !workItemRequestId(fc)) return false;
            var w = value(fc, "al_workitemstatus");
            return [WORK.Pending, WORK.Assigned, WORK.Returned].indexOf(w) >= 0;
        },
        canAssignReviewer: function (fc) { return isSaved(fc) && !!workItemRequestId(fc); }
    };
}());
window.CaseFlow = CaseFlow;
