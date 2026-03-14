/**
 * Rules for text, TextInput, and mixed-content handling in RTL/LTR environments.
 */

export const TEXT_RULES = {
  textAlign: {
    forbidden: ["left", "right"],
    required: "start",
    explanation:
      "Use textAlign: 'start' instead of 'left'/'right'. " +
      "'start' automatically aligns text to the correct side based on the current locale " +
      "(right in RTL, left in LTR) without conditional logic.",
    explanationHe:
      "השתמש ב-textAlign: 'start' במקום 'left'/'right'. " +
      "'start' מיישר טקסט אוטומטית לצד הנכון לפי השפה הנוכחית " +
      "(ימין ב-RTL, שמאל ב-LTR) ללא צורך בתנאים לוגיים.",
  },

  writingDirection: {
    forbidden: ["auto"],
    correct: "I18nManager.isRTL ? 'rtl' : 'ltr'",
    explanation:
      "NEVER use writingDirection: 'auto' — it fails when text starts with numbers, " +
      "Latin characters, or punctuation. Android's auto-Bidi algorithm reads the first " +
      "non-neutral character to determine direction, causing catastrophic misalignment " +
      "in mixed Hebrew/English content. Always use I18nManager.isRTL ? 'rtl' : 'ltr'.",
    explanationHe:
      "לעולם אל תשתמש ב-writingDirection: 'auto' — הוא נכשל כאשר הטקסט מתחיל במספרים, " +
      "אותיות לטיניות או סימני פיסוק. אלגוריתם ה-Bidi של Android קורא את התו הראשון שאינו " +
      "ניטרלי כדי לקבוע כיוון, וגורם לשיבוש הרסני בתוכן מעורב עברית/אנגלית. " +
      "תמיד השתמש ב-I18nManager.isRTL ? 'rtl' : 'ltr'.",
  },

  textInput: {
    multilineAndroid: {
      fix: "textAlignVertical: 'top'",
      explanation:
        "Android has a known bug where multiline TextInput cursor centers vertically. " +
        "Always set textAlignVertical: 'top' for multiline TextInputs.",
      explanationHe:
        "ל-Android יש באג ידוע שבו סמן ההקלדה ב-TextInput מרובה שורות ממורכז אנכית. " +
        "תמיד הגדר textAlignVertical: 'top' עבור TextInput מרובה שורות.",
    },
    requiredProps: [
      "textAlign: 'start'",
      "writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr'",
    ],
  },
};

export const UNICODE_MARKERS = {
  RTL_MARK: "\u200F",
  LTR_MARK: "\u200E",
  explanation:
    "Unicode Direction Markers are invisible characters injected at the start of strings " +
    "to force the rendering engine to treat the text block as RTL or LTR regardless of " +
    "the first visible character. This is the most robust solution for mixed content.",
  explanationHe:
    "תווי בקרת כיוון יוניקוד הם תווים בלתי נראים המוזרקים בתחילת מחרוזות " +
    "כדי לאלץ את מנוע הרינדור להתייחס לבלוק הטקסט כ-RTL או LTR ללא קשר " +
    "לתו הנראה הראשון. זהו הפתרון הרובוסטי ביותר לתוכן מעורב.",
  usage: `
// Wrapper helper for translation function
const rtlMark = '\\u200F';
const ltrMark = '\\u200E';

function localizedText(text: string, isRTL: boolean): string {
  const marker = isRTL ? rtlMark : ltrMark;
  return marker + text;
}
  `.trim(),
};
