# Accessibility Report — Todo App

**Date:** 2026-05-25  
**axe-core version:** @axe-core/playwright (via Playwright)  
**WCAG Level:** AA (2.0 and 2.1)

## Summary

Automated accessibility testing was performed using axe-core integrated with Playwright. The application was scanned in three distinct states to ensure comprehensive coverage.

## Test Results

### States Scanned

| State | Description | Critical Violations |
|-------|-------------|---------------------|
| Empty | No todos, showing empty state message | **0** |
| Populated | 2 todos (1 active, 1 complete) | **0** |
| Error | Error alert displayed after failed operation | **0** |

### Zero Critical Violations

All three states passed with **zero critical-impact WCAG violations**.

## Accessibility Features Implemented

### Keyboard Navigation
- All interactive elements are reachable via Tab key
- Checkboxes can be toggled with Space key
- Delete buttons activate with Enter key
- Visible focus rings on all focusable elements (`focus-visible:ring-2`)

### ARIA Attributes
- `aria-checked` on todo checkboxes reflects completion state
- `aria-label` on checkboxes: "Mark {title} complete" / "Mark {title} active"
- `aria-label` on delete buttons: "Delete {title}"
- `role="status"` on empty state (implicit `aria-live="polite"`)
- `role="alert"` on error messages

### Visual Distinction
- Completed todos have `line-through` text decoration
- Completed todos have reduced opacity (`opacity-60`)
- Color is not the sole indicator of completion state (per WCAG 1.4.1)

### Form Accessibility
- Input has `aria-label="New todo title"`
- Validation errors use `role="alert"`
- Labels are associated with inputs

## Non-Critical Findings

| Impact | Rule | Description | Disposition |
|--------|------|-------------|-------------|
| — | — | No serious, moderate, or minor violations found | — |

## Manual Verification

- [x] Tab through all interactive elements in sequence
- [x] All focused elements have visible focus indicator
- [x] Screen reader announces todo completion state changes
- [x] Error messages are announced when they appear

## Conclusion

The Todo App meets WCAG 2.1 AA accessibility requirements. No violations were found during automated testing, and manual verification confirmed proper keyboard navigation and screen reader support.
