import re, sys
LIB = "$webresource:al_/scripts/caseflow_commands.js"
BUTTONS = {
 'al_request': [  # (key, label, tooltip, function, enable fn, icon web resource al_/icons/<name>.svg, sequence)
   ('Submit', 'Submit', 'Submit the request (Draft -> Submitted) through al_TransitionRequestStatus.', 'submit', 'canSubmit', 'submit', 11),
   ('StartReview', 'Start Review', 'Start the review (Assigned to Officer -> In Review). Assigned officer only.', 'startReview', 'canStartReview', 'startreview', 12),
   ('AssignOfficer', 'Assign Officer', 'Assign or reassign the officer through al_AssignCaseWork.', 'assignOfficer', 'canAssignOfficer', 'assignofficer', 13),
   ('MoveToFinalDecision', 'Move to Final Decision', 'Move the request to Pending Final Decision (from In Review).', 'moveToFinalDecision', 'canMoveToFinalDecision', 'finaldecision', 14),
   ('Approve', 'Approve', 'Approve the request and publish the resolution (Pending Final Decision -> Approved). Approver only.', 'approve', 'canDecide', 'approve', 15),
   ('Reject', 'Reject', 'Reject the request and publish the resolution (Pending Final Decision -> Rejected). Approver only.', 'reject', 'canDecide', 'reject', 16),
   ('Close', 'Close Request', 'Close the request (Approved or Rejected -> Closed).', 'close', 'canClose', 'closerequest', 17),
 ],
 'al_workreport': [
   ('AcceptReport', 'Accept Report', 'Accept this submitted work report. Reviewer or officer; not the report author.', 'acceptReport', 'canReview', 'acceptreport', 11),
   ('ReturnReport', 'Return for Correction', 'Return this work report to the technician for a new version. Reviewer or officer; not the report author.', 'returnReport', 'canReview', 'returnreport', 12),
 ],
 'al_workitem': [
   ('AssignTechnician', 'Assign Technician', 'Assign or reassign the technician of this work item through al_AssignCaseWork.', 'assignTechnician', 'canAssignTechnician', 'assigntechnician', 11),
   ('AssignReviewer', 'Assign Reviewer', 'Assign the reviewer of this work item through al_AssignCaseWork.', 'assignReviewer', 'canAssignReviewer', 'assignreviewer', 12),
 ]}

def esc(s): return s.replace('&','&amp;').replace('"','&quot;').replace('<','&lt;')

def diff(entity):
    ca, cmds, rules, labels = [], [], [], []
    for key, label, tip, fn, en, img, seq in BUTTONS[entity]:
        base = f"al.{entity}.{key}"
        ca.append(f'''<CustomAction Id="{base}.CustomAction" Location="Mscrm.Form.{entity}.MainTab.Save.Controls._children" Sequence="{seq}">
  <CommandUIDefinition>
    <Button Id="{base}.Button" Command="{base}.Command" Sequence="{seq}" LabelText="$LocLabels:{base}.Label" ToolTipTitle="$LocLabels:{base}.Label" ToolTipDescription="$LocLabels:{base}.Tip" TemplateAlias="o1" ModernImage="$webresource:al_/icons/{img}.svg" Image16by16="$webresource:al_/icons/{img}.svg" Image32by32="$webresource:al_/icons/{img}.svg" />
  </CommandUIDefinition>
</CustomAction>''')
        cmds.append(f'''<CommandDefinition Id="{base}.Command">
  <EnableRules><EnableRule Id="{base}.Enable" /></EnableRules>
  <DisplayRules />
  <Actions><JavaScriptFunction Library="{LIB}" FunctionName="CaseFlow.Commands.{fn}"><CrmParameter Value="PrimaryControl" /></JavaScriptFunction></Actions>
</CommandDefinition>''')
        rules.append(f'''<EnableRule Id="{base}.Enable">
  <CustomRule Library="{LIB}" FunctionName="CaseFlow.Commands.{en}" Default="false"><CrmParameter Value="PrimaryControl" /></CustomRule>
</EnableRule>''')
        for suffix, text in (('Label', label), ('Tip', tip)):
            labels.append(f'''<LocLabel Id="{base}.{suffix}"><Titles><Title description="{esc(text)}" languagecode="1033" /></Titles></LocLabel>''')
    return f'''<RibbonDiffXml>
        <CustomActions>{''.join(ca)}</CustomActions>
        <Templates>
          <RibbonTemplates Id="Mscrm.Templates"></RibbonTemplates>
        </Templates>
        <CommandDefinitions>{''.join(cmds)}</CommandDefinitions>
        <RuleDefinitions>
          <TabDisplayRules />
          <DisplayRules />
          <EnableRules>{''.join(rules)}</EnableRules>
        </RuleDefinitions>
        <LocLabels>{''.join(labels)}</LocLabels>
      </RibbonDiffXml>'''

p = sys.argv[1]
raw = open(p, 'rb').read(); bom = raw.startswith(b'\xef\xbb\xbf')
s = raw.decode('utf-8-sig')
out, pos = [], 0
for m in re.finditer(r'<Entity>\s*<Name[^>]*>(al_\w+)</Name>.*?</Entity>', s, re.S):
    ent = m.group(1); block = m.group(0)
    block2, n = re.subn(r'<RibbonDiffXml>.*?</RibbonDiffXml>', lambda _: diff(ent), block, count=1, flags=re.S)
    assert n == 1, ent
    out.append(s[pos:m.start()]); out.append(block2); pos = m.end(); print('ribbon set for', ent)
out.append(s[pos:])
open(p, 'wb').write((b'\xef\xbb\xbf' if bom else b'') + ''.join(out).encode('utf-8'))
