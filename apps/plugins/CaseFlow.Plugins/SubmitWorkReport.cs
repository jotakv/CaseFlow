using System;
using System.Linq;
using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Query;
using static CaseFlow.Plugins.Common;

namespace CaseFlow.Plugins
{
    /// <summary>
    /// Main operation of the Custom API al_SubmitWorkReport (US-04.4, contract G0-04).
    ///
    /// Submits a draft al_workreport in one transaction:
    ///  - Authorization (RN-10): the caller has an active Technician assignment on the work item (user or team member);
    ///    al_authoruserid is set to the caller, or must already be the caller.
    ///  - Work item must be In Progress; the request cannot be Approved, Rejected or Closed.
    ///  - Minimum fields (RN-11): al_result, al_summary and al_findings.
    ///  - Versioning (RN-12): al_versionnumber unique per work item (alternate key al_wr_item_ver_key) and greater than every
    ///    other version; al_supersedesreportid points to the latest previous version, which becomes Superseded unchanged.
    ///  - Report -> Submitted (+ al_submittedon); work item -> Submitted (+ al_submittedon). Work items without review stay
    ///    Submitted (conservative default of spec 3.4: no automatic acceptance).
    ///  - Multi-task aggregation (spec 3.4): the request moves In Progress -> Work Completed, with al_statushistory, only when
    ///    every non-cancelled work item is Submitted or Accepted.
    ///  - Idempotent by ClientOperationId (or the al_clientoperationid already stored on the report): a report already
    ///    submitted with the same key returns WasDuplicate = true and changes nothing.
    /// Error messages start with CASEFLOW_CONTRACT, CASEFLOW_FUNCTIONAL, CASEFLOW_CONFLICT or CASEFLOW_AUTHORIZATION.
    /// </summary>
    public class SubmitWorkReport : PluginBase
    {
        public const string MessageName = "al_SubmitWorkReport";

        private const int RptDraft = 120910000, RptSubmitted = 120910001, RptAccepted = 120910002, RptSuperseded = 120910003;
        private const int WorkSubmitted = 120910003;
        private const int ChannelCanvas = 120910002;

        public SubmitWorkReport(string unsecureConfiguration, string secureConfiguration)
            : base(typeof(SubmitWorkReport))
        {
        }

        protected override void ExecuteDataversePlugin(ILocalPluginContext local)
        {
            if (local == null) throw new ArgumentNullException(nameof(local));
            var ctx = local.PluginExecutionContext;
            var svc = local.PluginUserService;
            var sys = local.OrgSvcFactory.CreateOrganizationService(null); // read-only team membership checks
            var p = ctx.InputParameters;
            var actor = ctx.InitiatingUserId;

            var reportId = GetGuid(p, "WorkReportId");
            var opId = GetString(p, "ClientOperationId");
            var correlationId = GetString(p, "CorrelationId") ?? ctx.CorrelationId.ToString();
            local.Trace($"al_SubmitWorkReport report={reportId} op={opId} correlation={correlationId}");

            // ---- Contract
            if (reportId == null) Fail("CONTRACT", "WorkReportId is required.");
            if (opId != null && opId.Length > 100) Fail("CONTRACT", "ClientOperationId cannot exceed 100 characters.");
            if (correlationId.Length > 100) Fail("CONTRACT", "CorrelationId cannot exceed 100 characters.");

            var cols = new[] { "al_reportstatus", "al_workitemid", "al_versionnumber", "al_clientoperationid", "al_result",
                "al_summary", "al_findings", "al_authoruserid", "al_supersedesreportid", "al_name" };
            var report = FindActive(svc, "al_workreport", "al_workreportid", reportId.Value, cols);
            if (report == null) Fail("FUNCTIONAL", "Work report not found, inactive or not accessible.");

            // ---- Idempotency (before any write)
            if (TryReturnDuplicate(ctx, report, opId)) return;
            if (opId != null)
            {
                var other = svc.RetrieveMultiple(new QueryExpression("al_workreport")
                {
                    ColumnSet = new ColumnSet("al_workreportid"),
                    Criteria =
                    {
                        Conditions =
                        {
                            new ConditionExpression("al_clientoperationid", ConditionOperator.Equal, opId),
                            new ConditionExpression("al_workreportid", ConditionOperator.NotEqual, reportId.Value)
                        }
                    },
                    TopCount = 1
                }).Entities.Count;
                if (other > 0) Fail("CONFLICT", "ClientOperationId is already used by another work report.");
            }

            var workItemRef = report.GetAttributeValue<EntityReference>("al_workitemid");
            if (workItemRef == null) Fail("FUNCTIONAL", "The work report is not linked to a work item.");
            var workItem = FindActive(svc, "al_workitem", "al_workitemid", workItemRef.Id, "al_requestid", "al_workitemstatus");
            if (workItem == null) Fail("FUNCTIONAL", "Work item not found, inactive or not accessible.");
            var requestRef = workItem.GetAttributeValue<EntityReference>("al_requestid");
            if (requestRef == null) Fail("FUNCTIONAL", "The work item is not linked to a request.");
            var request = FindActive(svc, "al_request", "al_requestid", requestRef.Id, "al_requeststatus", "al_laststatuschangedon", "al_requestnumber", "al_name");
            if (request == null) Fail("FUNCTIONAL", "Request not found, inactive or not accessible.");

            // ---- Serialize submissions of the same request (multi-task aggregation), then re-read under the lock
            svc.Update(new Entity("al_request", request.Id) { ["al_laststatuschangedon"] = request.GetAttributeValue<DateTime?>("al_laststatuschangedon") });
            report = FindActive(svc, "al_workreport", "al_workreportid", reportId.Value, cols);
            if (TryReturnDuplicate(ctx, report, opId)) return;
            workItem = FindActive(svc, "al_workitem", "al_workitemid", workItemRef.Id, "al_requestid", "al_workitemstatus");
            var requestStatus = request.GetAttributeValue<OptionSetValue>("al_requeststatus")?.Value;

            // ---- Report state
            var reportStatus = report.GetAttributeValue<OptionSetValue>("al_reportstatus")?.Value;
            if (reportStatus != RptDraft) Fail("FUNCTIONAL", "Only a Draft work report can be submitted.");

            // ---- Authorization (RN-10)
            var mine = ActiveAssignments(svc, request.Id, RoleTechnician).Any(a =>
                a.GetAttributeValue<EntityReference>("al_workitemid")?.Id == workItemRef.Id && IsAssignee(sys, actor, a));
            if (!mine) Fail("AUTHORIZATION", "Only the technician assigned to this work item (user or team member) can submit its report.");
            var author = report.GetAttributeValue<EntityReference>("al_authoruserid");
            if (author != null && author.Id != actor) Fail("AUTHORIZATION", "The report author is another user.");

            // ---- Work item and request state
            if (workItem.GetAttributeValue<OptionSetValue>("al_workitemstatus")?.Value != WorkInProgress)
                Fail("FUNCTIONAL", "The work item must be In Progress to submit a report.");
            if (requestStatus == ReqApproved || requestStatus == ReqRejected || requestStatus == ReqClosed)
                Fail("FUNCTIONAL", "The request is already decided or closed.");

            // ---- Minimum fields (RN-11)
            var result = report.GetAttributeValue<OptionSetValue>("al_result")?.Value;
            if (result == null || result < 120910000 || result > 120910003) Fail("FUNCTIONAL", "The report needs a result.");
            if (string.IsNullOrWhiteSpace(report.GetAttributeValue<string>("al_summary"))) Fail("FUNCTIONAL", "The report needs a summary.");
            if (string.IsNullOrWhiteSpace(report.GetAttributeValue<string>("al_findings"))) Fail("FUNCTIONAL", "The report needs findings.");

            // ---- Versioning (RN-12)
            var others = svc.RetrieveMultiple(new QueryExpression("al_workreport")
            {
                ColumnSet = new ColumnSet("al_versionnumber", "al_reportstatus"),
                Criteria =
                {
                    Conditions =
                    {
                        new ConditionExpression("al_workitemid", ConditionOperator.Equal, workItemRef.Id),
                        new ConditionExpression("al_workreportid", ConditionOperator.NotEqual, reportId.Value)
                    }
                }
            }).Entities;
            var maxOther = others.Select(o => o.GetAttributeValue<int?>("al_versionnumber") ?? 0).DefaultIfEmpty(0).Max();
            var version = report.GetAttributeValue<int?>("al_versionnumber");
            if (version == null || version < 1) version = maxOther + 1;
            else if (version <= maxOther) Fail("CONFLICT", $"Version {version} is not greater than the existing version {maxOther} of this work item.");

            var previous = others.Where(o => (o.GetAttributeValue<int?>("al_versionnumber") ?? 0) < version)
                .OrderByDescending(o => o.GetAttributeValue<int?>("al_versionnumber") ?? 0).FirstOrDefault();
            var supersedes = report.GetAttributeValue<EntityReference>("al_supersedesreportid");
            if (supersedes != null && supersedes.Id == reportId.Value) Fail("CONTRACT", "A report cannot supersede itself.");
            if (supersedes != null && !others.Any(o => o.Id == supersedes.Id))
                Fail("FUNCTIONAL", "The superseded report belongs to another work item.");

            // ---- Writes (one transaction)
            var now = DateTime.UtcNow;
            var upd = new Entity("al_workreport", reportId.Value)
            {
                ["al_reportstatus"] = new OptionSetValue(RptSubmitted),
                ["al_submittedon"] = now,
                ["al_versionnumber"] = version.Value,
                ["al_authoruserid"] = new EntityReference("systemuser", actor)
            };
            if (opId != null) upd["al_clientoperationid"] = opId;
            if (supersedes == null && previous != null) upd["al_supersedesreportid"] = previous.ToEntityReference();
            svc.Update(upd);

            var toSupersede = supersedes != null ? others.First(o => o.Id == supersedes.Id) : previous;
            if (toSupersede != null)
            {
                var st = toSupersede.GetAttributeValue<OptionSetValue>("al_reportstatus")?.Value;
                if (st == RptSubmitted || st == RptAccepted)
                    svc.Update(new Entity("al_workreport", toSupersede.Id) { ["al_reportstatus"] = new OptionSetValue(RptSuperseded) });
            }

            svc.Update(new Entity("al_workitem", workItemRef.Id)
            {
                ["al_workitemstatus"] = new OptionSetValue(WorkSubmitted),
                ["al_submittedon"] = now
            });

            // ---- Multi-task aggregation (spec 3.4)
            if (requestStatus == ReqInProgress)
            {
                var pending = svc.RetrieveMultiple(new QueryExpression("al_workitem")
                {
                    ColumnSet = new ColumnSet("al_workitemstatus"),
                    Criteria =
                    {
                        Conditions =
                        {
                            new ConditionExpression("al_requestid", ConditionOperator.Equal, request.Id),
                            new ConditionExpression("statecode", ConditionOperator.Equal, 0),
                            new ConditionExpression("al_workitemid", ConditionOperator.NotEqual, workItemRef.Id)
                        }
                    }
                }).Entities.Count(w =>
                {
                    var s = w.GetAttributeValue<OptionSetValue>("al_workitemstatus")?.Value;
                    return s != WorkSubmitted && s != WorkAccepted && s != WorkCancelled;
                });
                if (pending == 0)
                {
                    svc.Update(new Entity("al_request", request.Id)
                    {
                        ["al_requeststatus"] = new OptionSetValue(ReqWorkCompleted),
                        ["al_laststatuschangedon"] = now
                    });
                    var reference = request.GetAttributeValue<string>("al_requestnumber") ?? request.GetAttributeValue<string>("al_name") ?? request.Id.ToString();
                    WriteHistory(svc, request.Id, reference, ReqInProgress, ReqWorkCompleted, "SubmitReport", null, ChannelCanvas, actor,
                        $"SUBMIT_REPORT|{reportId}", correlationId, now);
                }
                else local.Trace($"{pending} work item(s) still open: the request stays In Progress.");
            }

            local.Trace($"Report {reportId} submitted as version {version}");
            SetOutputs(ctx, reportId.Value, version.Value, false);
        }

        private static bool TryReturnDuplicate(IPluginExecutionContext ctx, Entity report, string opId)
        {
            var status = report.GetAttributeValue<OptionSetValue>("al_reportstatus")?.Value;
            if (status == RptDraft || status == null) return false;
            var stored = report.GetAttributeValue<string>("al_clientoperationid");
            var key = opId ?? stored;
            if (key == null || key != stored) return false; // not a recognized retry: the state check will reject it
            SetOutputs(ctx, report.Id, report.GetAttributeValue<int?>("al_versionnumber") ?? 0, true);
            return true;
        }

        private static void SetOutputs(IPluginExecutionContext ctx, Guid reportId, int version, bool duplicate)
        {
            ctx.OutputParameters["Success"] = true;
            ctx.OutputParameters["WorkReportId"] = reportId;
            ctx.OutputParameters["VersionNumber"] = version;
            ctx.OutputParameters["WasDuplicate"] = duplicate;
        }
    }
}
