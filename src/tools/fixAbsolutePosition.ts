/**
 * Tool: fix_absolute_position
 * Generates correct RTL-aware absolute positioning code.
 * The Yoga engine does NOT auto-flip left/right in absolute positioning.
 */

export interface AbsolutePositionInput {
  left?: number;
  right?: number;
  top?: number;
  bottom?: number;
  additionalStyles?: Record<string, unknown>;
}

export interface AbsolutePositionResult {
  explanation: string;
  explanationHe: string;
  codeExample: string;
  styleObject: string;
  importStatement: string;
}

export function fixAbsolutePosition(
  input: AbsolutePositionInput
): AbsolutePositionResult {
  const { left, right, top, bottom, additionalStyles } = input;
  const hasLeft = left !== undefined;
  const hasRight = right !== undefined;

  let conditionalParts: string[] = [];
  let staticParts: string[] = ["position: 'absolute',"];

  if (top !== undefined) staticParts.push(`top: ${top},`);
  if (bottom !== undefined) staticParts.push(`bottom: ${bottom},`);

  // Add any additional styles
  if (additionalStyles) {
    for (const [key, value] of Object.entries(additionalStyles)) {
      const val = typeof value === "string" ? `'${value}'` : value;
      staticParts.push(`${key}: ${val},`);
    }
  }

  if (hasLeft && hasRight) {
    // Both left and right specified — need full conditional
    conditionalParts.push(
      `left: isRTL ? ${right} : ${left},`,
      `right: isRTL ? ${left} : ${right},`
    );
  } else if (hasLeft && !hasRight) {
    // Only left — in RTL this should become right
    conditionalParts.push(
      `left: isRTL ? undefined : ${left},`,
      `right: isRTL ? ${left} : undefined,`
    );
  } else if (hasRight && !hasLeft) {
    // Only right — in RTL this should become left
    conditionalParts.push(
      `right: isRTL ? undefined : ${right},`,
      `left: isRTL ? ${right} : undefined,`
    );
  }

  const allParts = [...staticParts, ...conditionalParts];
  const styleBody = allParts.map((p) => `    ${p}`).join("\n");

  const importStatement = `import { StyleSheet, I18nManager } from 'react-native';`;
  const codeExample = `${importStatement}

const isRTL = I18nManager.isRTL;

const styles = StyleSheet.create({
  absoluteElement: {
${styleBody}
  }
});`;

  const explanationParts: string[] = [];
  if (hasLeft || hasRight) {
    explanationParts.push(
      "The React Native Yoga engine does NOT auto-flip left/right in absolute positioning.",
      "This code uses I18nManager.isRTL to conditionally swap anchor points.",
      "The 'undefined' value is critical — it releases the opposing anchor so the layout engine",
      "can compute position cleanly without conflicting anchors."
    );
  }

  return {
    explanation: explanationParts.join(" "),
    explanationHe:
      "מנוע Yoga של React Native לא מתהפך אוטומטית left/right במיצוב מוחלט. " +
      "הקוד משתמש ב-I18nManager.isRTL כדי להחליף עוגנים בתנאי. " +
      "ערך undefined קריטי — הוא משחרר את העוגן הנגדי ומאפשר למנוע הפריסה " +
      "לחשב מיקום נקי ללא התנגשויות.",
    codeExample,
    styleObject: `{\n${styleBody}\n}`,
    importStatement,
  };
}
