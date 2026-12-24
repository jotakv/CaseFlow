# CaseFlow — Power Automate Contracts (EPIC 05)

`caseflow-epic05.yaml` is the project-owned copy migrated from
`allsetic-power-automate-engine/schemas/caseflow-epic05.yaml` (`FAC-005`).

## Known Drift Warning (`G-03`)

Per `docs/sdd/GAP_ANALYSIS_EPIC_01-05.md`, the 8 EPIC 05 flows deployed in DEV
(`CaseFlow 1.0.0.12`) have drifted from the `templates/us-05-*.json` files
(unchanged since 2026-12-15).

- **Do NOT run `apply`** against DEV until `FAC-014` (`P2-5` snapshot-to-sanitized-template)
  reconciles DEV exports into sanitized templates.
- Offline validation (`dotnet run -- validate ../CaseFlow/contracts/power-automate/caseflow-epic05.yaml`)
  resolves `templates/*.json` from the `allsetic-power-automate-engine` working directory.
