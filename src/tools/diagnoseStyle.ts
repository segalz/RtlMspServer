/**
 * Tool: diagnose_rtl_style
 * Analyzes a React Native style object and identifies physical properties
 * that must be replaced with logical equivalents for RTL support.
 */

import {
  PHYSICAL_TO_LOGICAL,
  SYMMETRIC_SAFE_PROPERTIES,
} from "../rules/propertyMap.js";

export interface DiagnoseInput {
  styleObject: Record<string, unknown>;
}

export interface StyleIssue {
  property: string;
  currentValue: unknown;
  replacement: string;
  category: string;
  descriptionHe: string;
  descriptionEn: string;
}

export interface DiagnoseResult {
  totalProperties: number;
  issuesFound: number;
  issues: StyleIssue[];
  fixedStyleObject: Record<string, unknown>;
  safeProperties: string[];
  codeExample: string;
}

export function diagnoseRtlStyle(input: DiagnoseInput): DiagnoseResult {
  const { styleObject } = input;
  const issues: StyleIssue[] = [];
  const fixedStyle: Record<string, unknown> = {};
  const safeProperties: string[] = [];

  for (const [key, value] of Object.entries(styleObject)) {
    const mapping = PHYSICAL_TO_LOGICAL.get(key);

    if (mapping) {
      // Physical property found — needs replacement
      if (mapping.category === "position" && styleObject["position"] === "absolute") {
        // Absolute positioning needs conditional handling, not simple replacement
        issues.push({
          property: key,
          currentValue: value,
          replacement: `Requires I18nManager.isRTL conditional (see fix_absolute_position tool)`,
          category: mapping.category,
          descriptionEn: `Absolute positioned '${key}' does NOT auto-flip in RTL. Use conditional: ${key === "left" ? "left: isRTL ? undefined : value, right: isRTL ? value : undefined" : "right: isRTL ? undefined : value, left: isRTL ? value : undefined"}`,
          descriptionHe: `'${key}' במיצוב מוחלט לא מתהפך אוטומטית ב-RTL. השתמש בתנאי: ${key === "left" ? "left: isRTL ? undefined : value, right: isRTL ? value : undefined" : "right: isRTL ? undefined : value, left: isRTL ? value : undefined"}`,
        });
        // For the fixed object, we keep the conditional pattern note
        fixedStyle[`/* CONDITIONAL_RTL */ ${mapping.logical}`] = value;
      } else {
        issues.push({
          property: key,
          currentValue: value,
          replacement: mapping.logical,
          category: mapping.category,
          descriptionEn: mapping.descriptionEn,
          descriptionHe: mapping.descriptionHe,
        });
        fixedStyle[mapping.logical] = value;
      }
    } else {
      // Check text alignment
      if (key === "textAlign" && (value === "left" || value === "right")) {
        const logicalValue = value === "left" ? "start" : "end";
        issues.push({
          property: key,
          currentValue: value,
          replacement: `textAlign: '${logicalValue}'`,
          category: "textAlign",
          descriptionEn: `Replace textAlign: '${value}' with textAlign: '${logicalValue}' for RTL compatibility`,
          descriptionHe: `החלף textAlign: '${value}' ב-textAlign: '${logicalValue}' לתאימות RTL`,
        });
        fixedStyle[key] = logicalValue;
      } else {
        // Property is safe
        fixedStyle[key] = value;
        if (SYMMETRIC_SAFE_PROPERTIES.includes(key)) {
          safeProperties.push(key);
        }
      }
    }
  }

  // Generate code example
  const codeLines = Object.entries(fixedStyle)
    .map(([k, v]) => {
      const val = typeof v === "string" ? `'${v}'` : v;
      return `  ${k}: ${val},`;
    })
    .join("\n");

  const codeExample = `const styles = StyleSheet.create({\n  container: {\n${codeLines}\n  }\n});`;

  return {
    totalProperties: Object.keys(styleObject).length,
    issuesFound: issues.length,
    issues,
    fixedStyleObject: fixedStyle,
    safeProperties,
    codeExample,
  };
}
