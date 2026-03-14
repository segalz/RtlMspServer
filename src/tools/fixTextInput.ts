/**
 * Tool: fix_text_input
 * Generates correct RTL-aware TextInput component code with all
 * required properties for bidirectional support.
 */

export interface TextInputFixInput {
  multiline?: boolean;
  placeholder?: string;
  isFormField?: boolean;
  hasNumericContent?: boolean;
  hasMixedContent?: boolean;
}

export interface TextInputFixResult {
  explanation: string;
  explanationHe: string;
  codeExample: string;
  requiredProps: string[];
  warnings: string[];
}

export function fixTextInput(input: TextInputFixInput): TextInputFixResult {
  const {
    multiline = false,
    placeholder,
    isFormField = false,
    hasNumericContent = false,
    hasMixedContent = false,
  } = input;

  const requiredProps: string[] = [];
  const warnings: string[] = [];
  const styleProps: string[] = [];
  const componentProps: string[] = [];

  // Core RTL props — always required
  componentProps.push(
    "writingDirection={I18nManager.isRTL ? 'rtl' : 'ltr'}"
  );
  requiredProps.push("writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr'");

  // Text alignment
  styleProps.push("textAlign: 'start'");
  requiredProps.push("textAlign: 'start'");

  // Multiline Android fix
  if (multiline) {
    styleProps.push("textAlignVertical: 'top'");
    componentProps.push("multiline={true}");
    requiredProps.push("textAlignVertical: 'top' (Android multiline cursor fix)");
    warnings.push(
      "Android has a known bug where multiline TextInput cursor centers vertically. " +
        "textAlignVertical: 'top' is mandatory."
    );
  }

  if (placeholder) {
    componentProps.push(`placeholder="${placeholder}"`);
  }

  if (hasNumericContent) {
    warnings.push(
      "Numeric content at the start of input will trigger Android's auto-Bidi to incorrectly " +
        "set LTR direction. writingDirection is critical here."
    );
  }

  if (hasMixedContent) {
    warnings.push(
      "Mixed Hebrew/English content requires explicit writingDirection. " +
        "Consider injecting Unicode Direction Markers (\\u200F/\\u200E) in displayed text."
    );
  }

  const styleBody = styleProps.map((p) => `    ${p},`).join("\n");
  const propsBody = componentProps.map((p) => `  ${p}`).join("\n");

  const codeExample = `import { TextInput, StyleSheet, I18nManager } from 'react-native';

const isRTL = I18nManager.isRTL;

const MyTextInput = () => (
  <TextInput
${propsBody}
    style={styles.input}
  />
);

const styles = StyleSheet.create({
  input: {
${styleBody}
    // Add your custom styles below
    borderWidth: 1,
    borderColor: '#ccc',
    paddingStart: 12,
    paddingEnd: 12,
    paddingVertical: 8,
    borderRadius: 8,
  }
});`;

  return {
    explanation:
      "TextInput requires explicit writingDirection to control cursor position and " +
      "character injection order. Without it, the cursor starts on the wrong side " +
      "in RTL locales, and backspace feels inverted. " +
      "textAlign: 'start' ensures consistent alignment across platforms. " +
      (multiline
        ? "textAlignVertical: 'top' fixes Android's multiline centered cursor bug."
        : ""),
    explanationHe:
      "TextInput דורש writingDirection מפורש כדי לשלוט במיקום הסמן וסדר הזרקת התווים. " +
      "בלעדיו, הסמן מתחיל בצד הלא נכון בשפות RTL, ופעולת המחיקה מרגישה הפוכה. " +
      "textAlign: 'start' מבטיח יישור עקבי בין פלטפורמות. " +
      (multiline
        ? "textAlignVertical: 'top' מתקן את באג הסמן הממורכז ב-Android במצב מרובה שורות."
        : ""),
    codeExample,
    requiredProps,
    warnings,
  };
}
