/**
 * Tool: validate_component
 * Scans React Native component source code (as string) for RTL violations.
 * Performs regex-based pattern matching to find common issues.
 */

import { FORBIDDEN_PHYSICAL, PHYSICAL_TO_LOGICAL } from "../rules/propertyMap.js";
import { BLACKLIST } from "../rules/blacklist.js";

export interface ValidateInput {
  code: string;
  componentName?: string;
}

export interface ValidationIssue {
  line: number;
  column: number;
  severity: "error" | "warning";
  message: string;
  messageHe: string;
  fix: string;
  matchedText: string;
}

export interface ValidateResult {
  componentName: string;
  totalIssues: number;
  errors: number;
  warnings: number;
  issues: ValidationIssue[];
  summary: string;
  summaryHe: string;
}

export function validateComponent(input: ValidateInput): ValidateResult {
  const { code, componentName = "Component" } = input;
  const issues: ValidationIssue[] = [];
  const lines = code.split("\n");

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const line = lines[lineIdx]!;
    const lineNum = lineIdx + 1;

    // Check for physical properties in style definitions
    for (const physical of FORBIDDEN_PHYSICAL) {
      // Match property in style objects: marginLeft: or marginLeft :
      const propRegex = new RegExp(`\\b${physical}\\s*:`, "g");
      let match: RegExpExecArray | null;
      while ((match = propRegex.exec(line)) !== null) {
        const mapping = PHYSICAL_TO_LOGICAL.get(physical);
        if (mapping) {
          issues.push({
            line: lineNum,
            column: match.index + 1,
            severity: "error",
            message: `Physical property '${physical}' must be replaced with logical '${mapping.logical}'`,
            messageHe: `מאפיין פיזי '${physical}' חייב להיות מוחלף בלוגי '${mapping.logical}'`,
            fix: line.replace(physical, mapping.logical),
            matchedText: match[0],
          });
        }
      }
    }

    // Check for direction: 'rtl' (web CSS pattern)
    if (/\bdirection\s*:\s*['"]rtl['"]/i.test(line)) {
      issues.push({
        line: lineNum,
        column: line.indexOf("direction") + 1,
        severity: "error",
        message:
          "CSS 'direction' property is NOT supported in React Native StyleSheet. Use I18nManager.isRTL instead.",
        messageHe:
          "מאפיין CSS 'direction' אינו נתמך ב-StyleSheet של React Native. השתמש ב-I18nManager.isRTL.",
        fix: "// Use I18nManager.isRTL for conditional logic",
        matchedText: "direction: 'rtl'",
      });
    }

    // Check for textAlign: 'left' or 'right'
    const textAlignMatch = line.match(
      /textAlign\s*:\s*['"](left|right)['"]/
    );
    if (textAlignMatch) {
      const physical = textAlignMatch[1];
      const logical = physical === "left" ? "start" : "end";
      issues.push({
        line: lineNum,
        column: line.indexOf("textAlign") + 1,
        severity: "warning",
        message: `textAlign: '${physical}' should be textAlign: '${logical}' for RTL support`,
        messageHe: `textAlign: '${physical}' צריך להיות textAlign: '${logical}' לתמיכת RTL`,
        fix: line.replace(`'${physical}'`, `'${logical}'`),
        matchedText: textAlignMatch[0],
      });
    }

    // Check for writingDirection: 'auto'
    if (/writingDirection\s*:\s*['"]auto['"]/.test(line)) {
      issues.push({
        line: lineNum,
        column: line.indexOf("writingDirection") + 1,
        severity: "error",
        message:
          "writingDirection: 'auto' fails on mixed content. Use I18nManager.isRTL ? 'rtl' : 'ltr'",
        messageHe:
          "writingDirection: 'auto' נכשל בתוכן מעורב. השתמש ב-I18nManager.isRTL ? 'rtl' : 'ltr'",
        fix: line.replace(
          /writingDirection\s*:\s*['"]auto['"]/,
          "writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr'"
        ),
        matchedText: "writingDirection: 'auto'",
      });
    }

    // Check for I18nManager.allowRTL or forceRTL inside components (not at top level)
    if (
      /I18nManager\.(allowRTL|forceRTL)\s*\(/.test(line) &&
      !/(index\.|App\.|app\.)/i.test(componentName)
    ) {
      issues.push({
        line: lineNum,
        column: line.indexOf("I18nManager") + 1,
        severity: "error",
        message:
          "I18nManager.allowRTL()/forceRTL() must ONLY be called at app initialization (index.js), " +
          "never inside component lifecycle. These require full app restart.",
        messageHe:
          "I18nManager.allowRTL()/forceRTL() חייבות להיקרא רק באתחול האפליקציה (index.js), " +
          "לעולם לא בתוך מחזור חיים של קומפוננטה. אלו דורשות אתחול מלא.",
        fix: "// Move to index.js or App root, before any component renders",
        matchedText: line.trim(),
      });
    }

    // Check for rotate: '180deg' as RTL flip attempt
    if (/rotate\s*:\s*['"]180deg['"]/.test(line)) {
      issues.push({
        line: lineNum,
        column: line.indexOf("rotate") + 1,
        severity: "warning",
        message:
          "rotate: '180deg' flips both axes. For RTL mirroring, use scaleX: -1 to flip only X axis.",
        messageHe:
          "rotate: '180deg' הופך את שני הצירים. למראה RTL, השתמש ב-scaleX: -1 להיפוך ציר X בלבד.",
        fix: line.replace(
          /rotate\s*:\s*['"]180deg['"]/,
          "scaleX: I18nManager.isRTL ? -1 : 1"
        ),
        matchedText: "rotate: '180deg'",
      });
    }
  }

  const errors = issues.filter((i) => i.severity === "error").length;
  const warnings = issues.filter((i) => i.severity === "warning").length;

  let summary: string;
  let summaryHe: string;

  if (issues.length === 0) {
    summary = `${componentName}: No RTL issues found. Component appears RTL-safe.`;
    summaryHe = `${componentName}: לא נמצאו בעיות RTL. הקומפוננטה נראית בטוחה ל-RTL.`;
  } else {
    summary = `${componentName}: Found ${issues.length} RTL issues (${errors} errors, ${warnings} warnings). Fix all errors before deployment.`;
    summaryHe = `${componentName}: נמצאו ${issues.length} בעיות RTL (${errors} שגיאות, ${warnings} אזהרות). תקן את כל השגיאות לפני הפריסה.`;
  }

  return {
    componentName,
    totalIssues: issues.length,
    errors,
    warnings,
    issues,
    summary,
    summaryHe,
  };
}
