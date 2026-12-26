using System;
using System.Linq;
using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Query;

namespace CaseFlow.Plugins
{
    /// <summary>Shared helpers for the CaseFlow Custom APIs (input parsing, errors, authorization and status history).</summary>
    internal static class Common
    {
        // al_requeststatus
        public const int ReqDraft = 120910000, ReqSubmitted = 120910001, ReqAssignedOfficer = 120910002, ReqInReview = 120910003,
            ReqMoreInfo = 120910004, ReqAssignedTechnician = 120910005, ReqInProgress = 120910006, ReqWorkCompleted = 120910007,
            ReqReturned = 120910008, ReqPendingDecision = 120910009, ReqApproved = 120910010, ReqRejected = 120910011, ReqClosed = 120910012;

        // al_assignmentrole / al_assignmentstatus
        public const int RoleOfficer = 120910000, RoleTechnician = 120910001, RoleApprover = 120910002, RoleReviewer = 120910003;
        public const int AssignActive = 120910000, AssignSuperseded = 120910002;

        // al_workitemstatus
        public const int WorkPending = 120910000, WorkAssigned = 120910001, WorkInProgress = 120910002, WorkReturned = 120910004,
            WorkAccepted = 120910005, WorkCancelled = 120910006;

        // al_channel
        public const int ChannelPowerPages = 120910000, ChannelMin = 120910000, ChannelMax = 120910005;

        /// <summary>Throws a business error. Category: CONTRACT, FUNCTIONAL, CONFLICT or AUTHORIZATION.</summary>
        public static void Fail(string category, string message)
        {
            throw new InvalidPluginExecutionException(OperationStatus.Failed, $"CASEFLOW_{category}: {message}");
        }

        public static Guid? GetGuid(ParameterCollection p, string name)
        {
            if (!p.Contains(name) || p[name] == null) return null;
            if (p[name] is Guid g) return g == Guid.Empty ? (Guid?)null : g;
            if (p[name] is EntityReference r) return r.Id == Guid.Empty ? (Guid?)null : r.Id;
            var s = p[name].ToString().Trim();
            if (s.Length == 0) return null;
            if (Guid.TryParse(s, out var parsed)) return parsed == Guid.Empty ? (Guid?)null : parsed;
            Fail("CONTRACT", $"{name} is not a valid GUID.");
            return null;
        }

        public static string GetString(ParameterCollection p, string name)
        {
            var s = p.Contains(name) ? (p[name] as string)?.Trim() : null;
            return string.IsNullOrEmpty(s) ? null : s;
        }

        public static int? GetInt(ParameterCollection p, string name)
        {
            if (!p.Contains(name) || p[name] == null) return null;
            try { return Convert.ToInt32(p[name]); }
            catch (FormatException) { Fail("CONTRACT", $"{name} is not a valid integer."); return null; }
        }

        public static string Truncate(string s, int max) => s == null || s.Length <= max ? s : s.Substring(0, max);

        /// <summary>Active row by id, or null (a query does not throw when the row is missing or not readable).</summary>
        public static Entity FindActive(IOrganizationService svc, string entity, string idField, Guid id, params string[] cols)
        {
            return svc.RetrieveMultiple(new QueryExpression(entity)
            {
                ColumnSet = new ColumnSet(cols),
                Criteria =
                {
                    Conditions =
                    {
                        new ConditionExpression(idField, ConditionOperator.Equal, id),
                        new ConditionExpression("statecode", ConditionOperator.Equal, 0)
                    }
                }
            }).Entities.FirstOrDefault();
        }

        /// <summary>True if the user holds one of the roles directly or through a team.</summary>
        public static bool HasAnyRole(IOrganizationService sys, Guid userId, params string[] roleNames)
        {
            var names = string.Join("", roleNames.Select(n => $"<value>{System.Security.SecurityElement.Escape(n)}</value>"));
            var direct = $@"<fetch top='1'><entity name='role'><attribute name='roleid'/>
                <filter><condition attribute='name' operator='in'>{names}</condition></filter>
                <link-entity name='systemuserroles' from='roleid' to='roleid' intersect='true'>
                  <filter><condition attribute='systemuserid' operator='eq' value='{userId}'/></filter></link-entity></entity></fetch>";
            if (sys.RetrieveMultiple(new FetchExpression(direct)).Entities.Count > 0) return true;
            var team = $@"<fetch top='1'><entity name='role'><attribute name='roleid'/>
                <filter><condition attribute='name' operator='in'>{names}</condition></filter>
                <link-entity name='teamroles' from='roleid' to='roleid' intersect='true'>
                  <link-entity name='teammembership' from='teamid' to='teamid' intersect='true'>
                    <filter><condition attribute='systemuserid' operator='eq' value='{userId}'/></filter></link-entity></link-entity></entity></fetch>";
            return sys.RetrieveMultiple(new FetchExpression(team)).Entities.Count > 0;
        }

        /// <summary>True if the user is the assignee of the assignment, or a member of its assignee team.</summary>
        public static bool IsAssignee(IOrganizationService sys, Guid userId, Entity assignment)
        {
            var user = assignment.GetAttributeValue<EntityReference>("al_assigneeuserid");
            if (user != null) return user.Id == userId;
            var team = assignment.GetAttributeValue<EntityReference>("al_assigneeteamid");
            if (team == null) return false;
            return sys.RetrieveMultiple(new QueryExpression("teammembership")
            {
                ColumnSet = new ColumnSet("teammembershipid"),
                Criteria =
                {
                    Conditions =
                    {
                        new ConditionExpression("teamid", ConditionOperator.Equal, team.Id),
                        new ConditionExpression("systemuserid", ConditionOperator.Equal, userId)
                    }
                },
                TopCount = 1
            }).Entities.Count > 0;
        }

        /// <summary>Active assignments of a role in a request (optionally only those with a work item).</summary>
        public static DataCollection<Entity> ActiveAssignments(IOrganizationService svc, Guid requestId, int role)
        {
            return svc.RetrieveMultiple(new QueryExpression("al_assignment")
            {
                ColumnSet = new ColumnSet("al_assigneeuserid", "al_assigneeteamid", "al_workitemid"),
                Criteria =
                {
                    Conditions =
                    {
                        new ConditionExpression("al_requestid", ConditionOperator.Equal, requestId),
                        new ConditionExpression("al_assignmentrole", ConditionOperator.Equal, role),
                        new ConditionExpression("al_assignmentstatus", ConditionOperator.Equal, AssignActive),
                        new ConditionExpression("statecode", ConditionOperator.Equal, 0)
                    }
                }
            }).Entities;
        }

        /// <summary>Creates the al_statushistory row of a transition and returns its id.</summary>
        public static Guid WriteHistory(IOrganizationService svc, Guid requestId, string requestReference, int? fromStatus, int toStatus,
            string action, string reason, int? channel, Guid actorUserId, string operationKey, string correlationId, DateTime now)
        {
            var last = svc.RetrieveMultiple(new QueryExpression("al_statushistory")
            {
                ColumnSet = new ColumnSet("al_sequence"),
                Criteria = { Conditions = { new ConditionExpression("al_requestid", ConditionOperator.Equal, requestId) } },
                Orders = { new OrderExpression("al_sequence", OrderType.Descending) },
                TopCount = 1
            }).Entities.FirstOrDefault();
            var sequence = (last?.GetAttributeValue<int?>("al_sequence") ?? 0) + 1;

            var h = new Entity("al_statushistory")
            {
                ["al_name"] = Truncate($"{action} - {requestReference} #{sequence}", 100),
                ["al_requestid"] = new EntityReference("al_request", requestId),
                ["al_tostatus"] = new OptionSetValue(toStatus),
                ["al_action"] = Truncate(action, 100),
                ["al_actoruserid"] = new EntityReference("systemuser", actorUserId),
                ["al_changedon"] = now,
                ["al_sequence"] = sequence,
                ["al_operationkey"] = Truncate(operationKey, 200),
                ["al_correlationid"] = Truncate(correlationId, 100)
            };
            if (fromStatus != null) h["al_fromstatus"] = new OptionSetValue(fromStatus.Value);
            if (reason != null) h["al_reason"] = reason;
            if (channel != null) h["al_actorchannel"] = new OptionSetValue(channel.Value);
            return svc.Create(h);
        }
    }
}
