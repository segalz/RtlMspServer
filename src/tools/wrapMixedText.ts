/**
 * Tool: wrap_mixed_text
 * Handles mixed Hebrew/English/numeric content by injecting Unicode Direction Markers
 * and providing correct component code.
 */

export interface MixedTextInput {
  text: string;
  isRTLContext: boolean;
  isTranslationKey?: boolean;
}

export interface MixedTextResult {
  originalText: string;
  fixedText: string;
  markerUsed: string;
  markerCodePoint: string;
  explanation: string;
  explanationHe: string;
  codeExampleInline: string;
  codeExampleHelper: string;
  codeExampleComponent: string;
}

export function wrapMixedText(input: MixedTextInput): MixedTextResult {
  const { text, isRTLContext, isTranslationKey = false } = input;

  const RTL_MARK = "\u200F";
  const LTR_MARK = "\u200E";

  const marker = isRTLContext ? RTL_MARK : LTR_MARK;
  const markerName = isRTLContext ? "RLM (Right-to-Left Mark)" : "LRM (Left-to-Right Mark)";
  const markerCodePoint = isRTLContext ? "\\u200F" : "\\u200E";
  const fixedText = marker + text;

  const codeExampleInline = `// Direct usage with Unicode marker
<Text style={{ writingDirection: ${isRTLContext ? "'rtl'" : "'ltr'"}, textAlign: 'start' }}>
  {'${markerCodePoint}' + ${isTranslationKey ? `t('${text}')` : `'${text}'`}}
</Text>`;

  const codeExampleHelper = `// Recommended: Create a helper function in your i18n utils
const RTL_MARK = '\\u200F';
const LTR_MARK = '\\u200E';

export function withDirectionMarker(text: string, isRTL: boolean): string {
  return (isRTL ? RTL_MARK : LTR_MARK) + text;
}

// Usage in translation wrapper:
export function t(key: string): string {
  const translated = i18n.t(key);
  return withDirectionMarker(translated, I18nManager.isRTL);
}`;

  const codeExampleComponent = `// RTL-safe Text component wrapper
import { Text, TextProps, I18nManager, StyleSheet } from 'react-native';

interface RTLTextProps extends TextProps {
  children: string;
}

const RTLText = ({ children, style, ...props }: RTLTextProps) => {
  const isRTL = I18nManager.isRTL;
  const marker = isRTL ? '\\u200F' : '\\u200E';

  return (
    <Text
      {...props}
      style={[styles.base, style]}
    >
      {marker + children}
    </Text>
  );
};

const styles = StyleSheet.create({
  base: {
    textAlign: 'start',
    writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
  }
});`;

  return {
    originalText: text,
    fixedText,
    markerUsed: markerName,
    markerCodePoint,
    explanation:
      `The Unicode Direction Marker ${markerName} (${markerCodePoint}) is injected as an invisible ` +
      `character at the start of the string. This forces the rendering engine to treat ` +
      `the entire text block as ${isRTLContext ? "RTL" : "LTR"} regardless of whether it starts with ` +
      `numbers, punctuation, or ${isRTLContext ? "Latin" : "Hebrew"} characters. ` +
      `Without this marker, Android's auto-Bidi algorithm would guess the direction wrong ` +
      `for mixed content.`,
    explanationHe:
      `תו בקרת הכיוון ${markerName} (${markerCodePoint}) מוזרק כתו בלתי נראה ` +
      `בתחילת המחרוזת. זה מאלץ את מנוע הרינדור להתייחס לכל בלוק הטקסט ` +
      `כ-${isRTLContext ? "RTL" : "LTR"} ללא קשר לאם הוא מתחיל במספרים, סימני פיסוק, ` +
      `או תווים ${isRTLContext ? "לטיניים" : "עבריים"}. ` +
      `ללא סמן זה, אלגוריתם ה-auto-Bidi של Android ינחש את הכיוון בצורה שגויה ` +
      `עבור תוכן מעורב.`,
    codeExampleInline,
    codeExampleHelper,
    codeExampleComponent,
  };
}
