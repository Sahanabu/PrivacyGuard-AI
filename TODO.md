# TODO - Reports Module Improvements (PrivacyGuard AI)

## Step 1 (Approved)
- [ ] Extend backend report generation to accept `filters` payload (date range, risk level, compliance standard where feasible)
- [ ] Extend backend PDF export to be multi-type (or add `exportReportPDF(type, filters?)`), so frontend exports match selected report type

## Step 2
- [ ] Update frontend Reports page with Filters UI and wire it into generation request
- [ ] Update frontend export buttons to call correct endpoint for selected report type

## Step 3
- [ ] Basic smoke test: generate report with filters; export generated report PDF; verify no runtime/TypeScript errors

## Step 4
- [ ] Optional follow-up: add missing UI items (heat map, scheduled reports) once generation/export foundations are solid

