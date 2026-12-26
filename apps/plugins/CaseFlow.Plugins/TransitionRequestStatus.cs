using System;
using System.Collections.Generic;
using System.Linq;
using System.ServiceModel;
using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Messages;
using Microsoft.Xrm.Sdk.Query;
using static CaseFlow.Plugins.Common;

namespace CaseFlow.Plugins
{
    /// <summary>
    /// Main operation of the Custom API al_TransitionRequestStatus (US-04.1).
    ///
    /// Validates a status change of al_request against the transition matrix of spec v2 section 6.3 (US-04.1 spec 3.3),
    /// applies it and writes al_statushistory, all in the Custom API transaction.
    ///  - Direct transitions handled here: Submit, StartReview, MoveToFinalDecision, StartWork, ResumeWork, Close.
    ///  - Transitions that belong to a composite operation (AssignOfficer, AssignTechnician, RequestInformation,
    ///    SubmitInformationResponse, SubmitReport, ReturnToTechnician, AcceptWork, Approve, Reject) are rejected with the
    ///    name of the operation that must run them.
    ///  - Idempotent by OperationKey: the same key with the same request, target and action returns the persisted result
    ///    (WasDuplicate = true) and changes nothing; the same key with anything else is a conflict.
    ///  - Optional ExpectedRowVersion: optimistic concurrency against al_request (IfRowVersionMatches).
    ///  - StartWork / ResumeWork with several work items: the optional WorkItemId limits the change to that work item. If the
    ///    request is already In Progress (another work item started first), only the work item moves; the request status
    ///    does not change, so no al_statushistory row is written (StatusHistoryId = empty GUID).
    ///  - The Power Pages channel is blocked until the session-to-contact mechanism is agreed (KB-Q07).
    /// Error messages start with CASEFLOW_CONTRACT, CASEFLOW_FUNCTIONAL, CASEFLOW_CONFLICT or CASEFLOW_AUTHORIZATION.
    /// </summary>
    public class TransitionRequestStatus : PluginBase
    {
        public const string MessageName = "al_TransitionRequestStatus";

        private sealed class Rule
        {
            public int[] From;
            public int To;
            public string Via; // composite operation that owns the transition, null for direct transitions
        }

        private static readonly Dictionary<string, Rule> Matrix = new Dictionary<string, Rule>(StringComparer.Ordinal)
        {
            ["Submit"] = new Rule { From = new[] { ReqDraft }, To = ReqSubmitted },
            ["AssignOfficer"] = new Rule { From = new[] { ReqSubmitted }, To = ReqAssignedOfficer, Via = "al_AssignCaseWork" },
            ["StartReview"] = new Rule { From = new[] { ReqAssignedOfficer }, To = ReqInReview },
            ["RequestInformation"] = new Rule { From = new[] { ReqInReview }, To = ReqMoreInfo, Via = "al_RequestAdditionalInfo" },
            ["SubmitInformationResponse"] = new Rule { From = new[] { ReqMoreInfo }, To = ReqInReview, Via = "al_SubmitInformationResponse" },
            ["AssignTechnician"] = new Rule { From = new[] { ReqInReview }, To = ReqAssignedTechnician, Via = "al_AssignCaseWork" },
            ["MoveToFinalDecision"] = new Rule { From = new[] { ReqInReview }, To = ReqPendingDecision },
            ["StartWork"] = new Rule { From = new[] { ReqAssignedTechnician }, To = ReqInProgress },
            ["SubmitReport"] = new Rule { From = new[] { ReqInProgress }, To = ReqWorkCompleted, Via = "al_SubmitWorkReport" },
            ["ReturnToTechnician"] = new Rule { From = new[] { ReqWorkCompleted }, To = ReqReturned, Via = "al_ReviewWorkReport" },
            ["ResumeWork"] = new Rule { From = new[] { ReqReturned }, To = ReqInProgress },
            ["AcceptWork"] = new Rule { From = new[] { ReqWorkCompleted }, To = ReqPendingDecision, Via = "al_ReviewWorkReport" },
            ["Approve"] = new Rule { From = new[] { ReqPendingDecision }, To = ReqApproved, Via = "al_PublishResolution" },
            ["Reject"] = new Rule { From = new[] { ReqPendingDecision }, To = ReqRejected, Via = "al_PublishResolution" },
            ["Close"] = new Rule { From = new[] { ReqApproved, ReqRejected }, To = ReqClosed },
        };

        private static readonly string[] OfficerRoles = { "System Administrator", "CaseFlow - Officer", "CaseFlow - Administrator" };
        private static readonly string[] CloseRoles = { "System Administrator", "CaseFlow - Officer", "CaseFlow - Approver", "CaseFlow - Administrator", "CaseFlow - Portal & Integration" };

        public TransitionRequestStatus(string unsecureConfiguration, string secureConfiguration)
            : base(typeof(TransitionRequestStatus))
        {
        }

        protected override void ExecuteDataversePlugin(ILocalPluginContext local)
        {
            if (local == null) throw new ArgumentNullException(nameof(local));
            var ctx = local.PluginExecutionContext;
            var svc = local.PluginUserService;                           // caller: Dataverse security applies to every write
            var sys = local.OrgSvcFactory.CreateOrganizationService(null); // read-only checks of roles and team membership
            var p = ctx.InputParameters;
            var actor = ctx.InitiatingUserId;

            var requestId = GetGuid(p, "RequestId");
            var target = GetInt(p, "TargetStatus");
            var action = GetString(p, "Action");
            var reason = GetString(p, "Reason");
            var channel = GetInt(p, "ActorChannel");
            var opKey = GetString(p, "OperationKey");
            var correlationId = GetString(p, "CorrelationId") ?? ctx.CorrelationId.ToString();
            var expectedRowVersion = GetString(p, "ExpectedRowVersion");
            var workItemId = GetGuid(p, "WorkItemId");
            if (workItemId != null && action != "StartWork" && action != "ResumeWork")
                Fail("CONTRACT", "WorkItemId is only used by StartWork and ResumeWork.");
            local.Trace($"al_TransitionRequestStatus request={requestId} target={target} action={action} channel={channel} key={opKey} correlation={correlationId}");

            // ---- Contract
            if (requestId == null) Fail("CONTRACT", "RequestId is required.");
            if (target == null || target < ReqDraft || target > ReqClosed) Fail("CONTRACT", "TargetStatus must be a value of al_requeststatus.");
            if (action == null || action.Length > 100) Fail("CONTRACT", "Action is required (max 100 characters).");
            if (channel == null || channel < ChannelMin || channel > ChannelMax) Fail("CONTRACT", "ActorChannel must be a value of al_channel.");
            if (opKey == null || opKey.Length > 200) Fail("CONTRACT", "OperationKey is required (max 200 characters).");
            if (correlationId.Length > 100) Fail("CONTRACT", "CorrelationId cannot exceed 100 characters.");
            if (!Matrix.TryGetValue(action, out var rule)) Fail("CONTRACT", $"Unknown Action '{action}'.");
            if (rule.To != target) Fail("CONTRACT", $"Action '{action}' leads to status {rule.To}, not {target}.");
            if (rule.Via != null) Fail("CONTRACT", $"Action '{action}' must be executed through {rule.Via}.");

            // ---- Request must exist and be readable by the caller
            var request = FindActive(svc, "al_request", "al_requestid", requestId.Value, "al_requeststatus", "al_requestnumber", "al_name", "al_laststatuschangedon");
            if (request == null) Fail("FUNCTIONAL", "Request not found, inactive or not accessible.");

            // ---- Idempotency (before any write, so a retry with an obsolete row version still gets its result)
            if (TryReturnDuplicate(svc, ctx, opKey, requestId.Value, target.Value, action)) return;

            // ---- Lock the request row until commit (and check the row version when the client sent one)
            Lock(svc, request, expectedRowVersion);
            if (TryReturnDuplicate(svc, ctx, opKey, requestId.Value, target.Value, action)) return; // a concurrent retry won the lock

            request = FindActive(svc, "al_request", "al_requestid", requestId.Value,
                "al_requeststatus", "al_requestnumber", "al_name", "al_requesttypeid", "al_applicantcontactid",
                "al_description", "al_priority", "al_sourcechannel", "al_submittedon");
            var from = request.GetAttributeValue<OptionSetValue>("al_requeststatus")?.Value;
            // Several work items: the request is already In Progress because another work item started first
            var workItemOnly = (action == "StartWork" || action == "ResumeWork") && from == ReqInProgress;
            if (from == null || (!rule.From.Contains(from.Value) && !workItemOnly))
                Fail("FUNCTIONAL", $"Transition '{action}' is not valid from status {from}.");

            // ---- Authorization and preconditions per transition
            var now = DateTime.UtcNow;
            var update = new Entity("al_request", requestId.Value)
            {
                ["al_requeststatus"] = new OptionSetValue(target.Value),
                ["al_laststatuschangedon"] = now
            };
            switch (action)
            {
                case "Submit":
                    if (channel == ChannelPowerPages)
                        Fail("FUNCTIONAL", "Submit from Power Pages is not enabled until the session-to-contact mechanism is agreed (KB-Q07).");
                    if (!HasAnyRole(sys, actor, OfficerRoles)) Fail("AUTHORIZATION", "Only an authorized officer can submit on behalf of the applicant.");
                    ValidateSubmit(svc, request, now);
                    if (request.GetAttributeValue<DateTime?>("al_submittedon") == null) update["al_submittedon"] = now;
                    break;

                case "StartReview":
                case "MoveToFinalDecision":
                    if (!ActiveAssignments(svc, requestId.Value, RoleOfficer).Any(a => IsAssignee(sys, actor, a)))
                        Fail("AUTHORIZATION", "Only the assigned officer (user or team member) can perform this transition.");
                    if (action == "MoveToFinalDecision") ValidateFinalDecision(svc, request);
                    break;

                case "StartWork":
                case "ResumeWork":
                    var mine = ActiveAssignments(svc, requestId.Value, RoleTechnician)
                        .Where(a => a.GetAttributeValue<EntityReference>("al_workitemid") != null && IsAssignee(sys, actor, a))
                        .Select(a => a.GetAttributeValue<EntityReference>("al_workitemid").Id).Distinct().ToList();
                    if (workItemId != null) mine = mine.Where(w => w == workItemId.Value).ToList();
                    if (mine.Count == 0) Fail("AUTHORIZATION", workItemId != null
                        ? "Only the technician assigned to this work item (user or team member) can perform this transition."
                        : "Only an assigned technician (user or team member) can perform this transition.");
                    var fromWork = action == "StartWork" ? WorkAssigned : WorkReturned;
                    var moved = 0;
                    foreach (var wid in mine)
                    {
                        var wi = FindActive(svc, "al_workitem", "al_workitemid", wid, "al_workitemstatus", "al_startedon");
                        if (wi?.GetAttributeValue<OptionSetValue>("al_workitemstatus")?.Value != fromWork) continue;
                        var w = new Entity("al_workitem", wid) { ["al_workitemstatus"] = new OptionSetValue(WorkInProgress) };
                        if (wi.GetAttributeValue<DateTime?>("al_startedon") == null) w["al_startedon"] = now;
                        svc.Update(w);
                        moved++;
                    }
                    if (moved == 0) Fail("FUNCTIONAL", action == "StartWork" ? "No assigned work item of the technician is in status Assigned." : "No work item of the technician is in status Returned.");
                    if (workItemOnly)
                    {
                        local.Trace($"{action}: request already In Progress, moved {moved} work item(s) only");
                        SetOutputs(ctx, from.Value, from.Value, false, Guid.Empty, CurrentRowVersion(svc, requestId.Value));
                        return;
                    }
                    break;

                case "Close":
                    if (!HasAnyRole(sys, actor, CloseRoles)) Fail("AUTHORIZATION", "Only an officer, approver or integration identity can close a request.");
                    ValidateClose(svc, requestId.Value);
                    update["al_closedon"] = now;
                    break;
            }

            svc.Update(update);
            var reference = request.GetAttributeValue<string>("al_requestnumber") ?? request.GetAttributeValue<string>("al_name") ?? requestId.ToString();
            var historyId = WriteHistory(svc, requestId.Value, reference, from, target.Value, action, reason, channel, actor, opKey, correlationId, now);

            local.Trace($"Transition {from} -> {target} done, history={historyId}");
            SetOutputs(ctx, from.Value, target.Value, false, historyId, CurrentRowVersion(svc, requestId.Value));
        }

        private static bool TryReturnDuplicate(IOrganizationService svc, IPluginExecutionContext ctx, string opKey, Guid requestId, int target, string action)
        {
            var h = svc.RetrieveMultiple(new QueryExpression("al_statushistory")
            {
                ColumnSet = new ColumnSet("al_requestid", "al_fromstatus", "al_tostatus", "al_action"),
                Criteria = { Conditions = { new ConditionExpression("al_operationkey", ConditionOperator.Equal, opKey) } },
                TopCount = 1
            }).Entities.FirstOrDefault();
            if (h == null) return false;
            if (h.GetAttributeValue<EntityReference>("al_requestid")?.Id != requestId
                || h.GetAttributeValue<OptionSetValue>("al_tostatus")?.Value != target
                || h.GetAttributeValue<string>("al_action") != action)
                Fail("CONFLICT", "OperationKey was already used for a different request, target status or action.");
            SetOutputs(ctx, h.GetAttributeValue<OptionSetValue>("al_fromstatus")?.Value ?? 0, target, true, h.Id, CurrentRowVersion(svc, requestId));
            return true;
        }

        private static void Lock(IOrganizationService svc, Entity request, string expectedRowVersion)
        {
            // Lock column: al_laststatuschangedon (same value). Not al_requeststatus: rewriting it re-fires the flows that watch it.
            var e = new Entity("al_request", request.Id) { ["al_laststatuschangedon"] = request.GetAttributeValue<DateTime?>("al_laststatuschangedon") };
            if (expectedRowVersion == null) { svc.Update(e); return; }
            e.RowVersion = expectedRowVersion;
            try
            {
                svc.Execute(new UpdateRequest { Target = e, ConcurrencyBehavior = ConcurrencyBehavior.IfRowVersionMatches });
            }
            catch (FaultException<OrganizationServiceFault> ex) when (ex.Detail != null && unchecked((uint)ex.Detail.ErrorCode) == 0x80060882)
            {
                Fail("CONFLICT", "The request was changed by someone else (ExpectedRowVersion does not match). Reload and try again.");
            }
        }

        private static void ValidateSubmit(IOrganizationService svc, Entity request, DateTime now)
        {
            if (request.GetAttributeValue<EntityReference>("al_applicantcontactid") == null) Fail("FUNCTIONAL", "The request has no applicant contact.");
            if (string.IsNullOrWhiteSpace(request.GetAttributeValue<string>("al_name"))) Fail("FUNCTIONAL", "The request has no subject.");
            if (string.IsNullOrWhiteSpace(request.GetAttributeValue<string>("al_description"))) Fail("FUNCTIONAL", "The request has no description.");
            if (request.GetAttributeValue<OptionSetValue>("al_priority") == null) Fail("FUNCTIONAL", "The request has no priority.");
            if (request.GetAttributeValue<OptionSetValue>("al_sourcechannel") == null) Fail("FUNCTIONAL", "The request has no source channel.");
            var typeRef = request.GetAttributeValue<EntityReference>("al_requesttypeid");
            if (typeRef == null) Fail("FUNCTIONAL", "The request has no request type.");
            var type = FindActive(svc, "al_requesttype", "al_requesttypeid", typeRef.Id, "al_isactive", "al_validfrom", "al_validto");
            if (type == null || !type.GetAttributeValue<bool>("al_isactive")) Fail("FUNCTIONAL", "The request type is not active.");
            var vf = type.GetAttributeValue<DateTime?>("al_validfrom");
            var vt = type.GetAttributeValue<DateTime?>("al_validto");
            if ((vf != null && vf > now) || (vt != null && vt < now)) Fail("FUNCTIONAL", "The request type is not valid today.");
        }

        private static void ValidateFinalDecision(IOrganizationService svc, Entity request)
        {
            var typeRef = request.GetAttributeValue<EntityReference>("al_requesttypeid");
            var type = typeRef == null ? null : FindActive(svc, "al_requesttype", "al_requesttypeid", typeRef.Id, "al_requirestechnicalwork");
            if (type != null && !type.GetAttributeValue<bool>("al_requirestechnicalwork")) return;
            var items = svc.RetrieveMultiple(new QueryExpression("al_workitem")
            {
                ColumnSet = new ColumnSet("al_workitemstatus"),
                Criteria =
                {
                    Conditions =
                    {
                        new ConditionExpression("al_requestid", ConditionOperator.Equal, request.Id),
                        new ConditionExpression("statecode", ConditionOperator.Equal, 0)
                    }
                }
            }).Entities.Where(w => w.GetAttributeValue<OptionSetValue>("al_workitemstatus")?.Value != WorkCancelled).ToList();
            if (items.Count == 0 || items.Any(w => w.GetAttributeValue<OptionSetValue>("al_workitemstatus")?.Value != WorkAccepted))
                Fail("FUNCTIONAL", "The request type requires technical work: every work item must be Accepted before the final decision.");
        }

        private static void ValidateClose(IOrganizationService svc, Guid requestId)
        {
            var current = svc.RetrieveMultiple(new QueryExpression("al_resolution")
            {
                ColumnSet = new ColumnSet("al_resolutionid"),
                Criteria =
                {
                    Conditions =
                    {
                        new ConditionExpression("al_requestid", ConditionOperator.Equal, requestId),
                        new ConditionExpression("al_iscurrent", ConditionOperator.Equal, true),
                        new ConditionExpression("al_ispublished", ConditionOperator.Equal, true),
                        new ConditionExpression("statecode", ConditionOperator.Equal, 0)
                    }
                },
                TopCount = 1
            }).Entities.Count;
            if (current == 0) Fail("FUNCTIONAL", "The request has no current published resolution.");
            var communicated = svc.RetrieveMultiple(new QueryExpression("al_communicationlog")
            {
                ColumnSet = new ColumnSet("al_communicationlogid"),
                Criteria =
                {
                    Conditions =
                    {
                        new ConditionExpression("al_requestid", ConditionOperator.Equal, requestId),
                        new ConditionExpression("al_idempotencykey", ConditionOperator.BeginsWith, "RESOLVED|")
                    }
                },
                TopCount = 1
            }).Entities.Count;
            if (communicated == 0) Fail("FUNCTIONAL", "The resolution communication has not been registered yet (al_communicationlog).");
        }

        private static string CurrentRowVersion(IOrganizationService svc, Guid requestId)
        {
            return svc.RetrieveMultiple(new QueryExpression("al_request")
            {
                ColumnSet = new ColumnSet("al_requestid"),
                Criteria = { Conditions = { new ConditionExpression("al_requestid", ConditionOperator.Equal, requestId) } }
            }).Entities.FirstOrDefault()?.RowVersion;
        }

        private static void SetOutputs(IPluginExecutionContext ctx, int previous, int current, bool duplicate, Guid historyId, string rowVersion)
        {
            ctx.OutputParameters["Success"] = true;
            ctx.OutputParameters["PreviousStatus"] = previous;
            ctx.OutputParameters["CurrentStatus"] = current;
            ctx.OutputParameters["WasDuplicate"] = duplicate;
            ctx.OutputParameters["StatusHistoryId"] = historyId;
            ctx.OutputParameters["CurrentRowVersion"] = rowVersion ?? "";
        }
    }
}
