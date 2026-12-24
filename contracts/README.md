# CaseFlow — Declarative Contracts

This directory is the canonical project-owned home for CaseFlow's declarative
engineering contracts (`LAW-02` of `allsetic/standards/CONSTITUTION.md`).
Reusable engines consume these files via `--schema` without embedding
client-specific definitions in engine repositories.

## Structure

- `dataverse/`: Schema-as-Code YAML definitions consumed by `allsetic-dataverse-engine`
  (`caseflow.yaml`, `caseflow-security.yaml`, `caseflow-ui.yaml`, `caseflow-envvars.yaml`).
- `power-automate/`: Cloud Flow YAML definitions consumed by `allsetic-power-automate-engine`
  (`caseflow-epic05.yaml`). See `power-automate/README.md` for DEV drift (`G-03`) notes.
- `power-pages/`: Declarative security policies (`portal-security-policy.yaml`) checked
  against `caseflow3-portal/.powerpages-site/` by Factory Gate `G-06`.

## Migration Status (`FAC-005`)

Copies inside `allsetic-dataverse-engine/schemas/` and
`allsetic-power-automate-engine/schemas/` are retained temporarily so existing
engine unit tests remain unbroken until Demo 1 (`FAC-020`) completes.
