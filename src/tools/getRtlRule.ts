/**
 * Tool: get_rtl_rule
 * Query the RTL rules knowledge base by topic.
 */

import { PROPERTY_MAP, SYMMETRIC_SAFE_PROPERTIES } from "../rules/propertyMap.js";
import { TEXT_RULES, UNICODE_MARKERS } from "../rules/textRules.js";
import { BLACKLIST } from "../rules/blacklist.js";

export type RuleTopic =
  | "property_mapping"
  | "absolute_positioning"
  | "text_input"
  | "mixed_content"
  | "icons"
  | "text_alignment"
  | "writing_direction"
  | "i18n_manager"
  | "safe_properties"
  | "blacklist"
  | "flexbox_rtl"
  | "flatlist_rtl"
  | "scrollview_rtl"
  | "unicode_markers"
  | "all";

export interface RuleQueryInput {
  topic: RuleTopic;
}

export interface RuleQueryResult {
  topic: string;
  content: string;
  contentHe: string;
  codeExample?: string;
}

const RULE_DATABASE: Record<RuleTopic, () => RuleQueryResult> = {
  property_mapping: () => ({
    topic: "Physical → Logical Property Mapping",
    content:
      "Complete mapping of forbidden physical properties to their required logical equivalents:\n\n" +
      PROPERTY_MAP.map(
        (m) => `• ${m.physical} → ${m.logical} (${m.descriptionEn})`
      ).join("\n"),
    contentHe:
      "מיפוי מלא של מאפיינים פיזיים אסורים לחלופות הלוגיות הנדרשות:\n\n" +
      PROPERTY_MAP.map(
        (m) => `• ${m.physical} → ${m.logical} (${m.descriptionHe})`
      ).join("\n"),
    codeExample: `// WRONG:
{ marginLeft: 16, paddingRight: 8 }

// CORRECT:
{ marginStart: 16, paddingEnd: 8 }`,
  }),

  absolute_positioning: () => ({
    topic: "Absolute Positioning in RTL",
    content:
      "The Yoga engine does NOT auto-flip left/right in absolute positioning (position: 'absolute'). " +
      "This is the most dangerous silent bug in RTL development. Elements will stay pinned to the " +
      "physical screen edge regardless of layout direction.\n\n" +
      "SOLUTION: Use I18nManager.isRTL conditional checks with 'undefined' to release opposing anchors.",
    contentHe:
      "מנוע Yoga לא מתהפך אוטומטית left/right במיצוב מוחלט (position: 'absolute'). " +
      "זהו הבאג השקט והמסוכן ביותר בפיתוח RTL. אלמנטים יישארו צמודים לצד הפיזי של המסך " +
      "ללא קשר לכיוון הפריסה.\n\n" +
      "פתרון: השתמש בבדיקת I18nManager.isRTL עם 'undefined' לשחרור עוגנים נגדיים.",
    codeExample: `import { StyleSheet, I18nManager } from 'react-native';

const isRTL = I18nManager.isRTL;

const styles = StyleSheet.create({
  floatingButton: {
    position: 'absolute',
    top: 16,
    // Gold Standard pattern:
    right: isRTL ? undefined : 16,
    left: isRTL ? 16 : undefined,
  }
});`,
  }),

  text_input: () => ({
    topic: "TextInput RTL Configuration",
    content:
      "Every TextInput MUST have:\n" +
      "1. writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr' — controls cursor position and character flow\n" +
      "2. textAlign: 'start' — logical alignment\n" +
      "3. textAlignVertical: 'top' (for multiline on Android) — fixes centered cursor bug\n\n" +
      "NEVER use writingDirection: 'auto' — it fails when input starts with numbers or Latin characters.",
    contentHe:
      "כל TextInput חייב לכלול:\n" +
      "1. writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr' — שולט במיקום הסמן וזרימת התווים\n" +
      "2. textAlign: 'start' — יישור לוגי\n" +
      "3. textAlignVertical: 'top' (למרובה שורות ב-Android) — מתקן באג סמן ממורכז\n\n" +
      "לעולם אל תשתמש ב-writingDirection: 'auto' — נכשל כשהקלט מתחיל במספרים או תווים לטיניים.",
    codeExample: `<TextInput
  writingDirection={I18nManager.isRTL ? 'rtl' : 'ltr'}
  style={{
    textAlign: 'start',
    textAlignVertical: 'top', // Android multiline fix
  }}
  multiline
/>`,
  }),

  mixed_content: () => ({
    topic: "Mixed Hebrew/English Content",
    content:
      "Mixed content (Hebrew + English + numbers in same string) is the hardest RTL challenge. " +
      "Android's auto-Bidi reads the first non-neutral character to determine direction. " +
      "If it's Latin or a digit, the ENTIRE paragraph is treated as LTR, destroying Hebrew layout.\n\n" +
      "TWO SOLUTIONS:\n" +
      "1. Stylistic enforcement: writingDirection: 'rtl' on the Text component\n" +
      "2. Unicode Direction Markers: Inject \\u200F (RTL mark) or \\u200E (LTR mark) at string start",
    contentHe:
      "תוכן מעורב (עברית + אנגלית + מספרים באותה מחרוזת) הוא האתגר הקשה ביותר ב-RTL. " +
      "אלגוריתם auto-Bidi של Android קורא את התו הראשון שאינו ניטרלי כדי לקבוע כיוון. " +
      "אם הוא לטיני או ספרה, כל הפסקה תטופל כ-LTR, מה שהורס את פריסת העברית.\n\n" +
      "שני פתרונות:\n" +
      "1. אכיפה סגנונית: writingDirection: 'rtl' על רכיב ה-Text\n" +
      "2. תווי בקרת כיוון: הזרקת \\u200F (סמן RTL) או \\u200E (סמן LTR) בתחילת המחרוזת",
    codeExample: UNICODE_MARKERS.usage,
  }),

  icons: () => ({
    topic: "Directional Icons in RTL",
    content:
      "The layout engine flips element ORDER but not GRAPHICS. A 'forward' arrow pointing right " +
      "stays pointing right in RTL — semantically wrong because 'forward' in RTL means left.\n\n" +
      "Solution: Wrap directional icons with scaleX transform:\n" +
      "transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }]\n\n" +
      "Only flip DIRECTIONAL icons (arrows, chevrons, navigation). " +
      "Do NOT flip symmetric icons (home, star, settings, search).",
    contentHe:
      "מנוע הפריסה הופך סדר אלמנטים אך לא גרפיקה. חץ 'קדימה' המצביע ימינה " +
      "יישאר מצביע ימינה ב-RTL — שגוי סמנטית כי 'קדימה' ב-RTL משמעותו שמאלה.\n\n" +
      "פתרון: עטוף אייקונים כיווניים עם טרנספורמציית scaleX:\n" +
      "transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }]\n\n" +
      "הפוך רק אייקונים כיווניים (חצים, שברונים, ניווט). " +
      "אל תהפוך אייקונים סימטריים (בית, כוכב, הגדרות, חיפוש).",
    codeExample: `<View style={{ transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }] }}>
  <Icon name="arrow-forward" size={24} />
</View>`,
  }),

  text_alignment: () => ({
    topic: "Text Alignment Rules",
    content: TEXT_RULES.textAlign.explanation,
    contentHe: TEXT_RULES.textAlign.explanationHe,
    codeExample: `// WRONG:
<Text style={{ textAlign: 'left' }}>Hello</Text>

// CORRECT:
<Text style={{ textAlign: 'start' }}>Hello</Text>

// Also valid for end-aligned text:
<Text style={{ textAlign: 'end' }}>Price: $99</Text>`,
  }),

  writing_direction: () => ({
    topic: "WritingDirection Rules",
    content: TEXT_RULES.writingDirection.explanation,
    contentHe: TEXT_RULES.writingDirection.explanationHe,
    codeExample: `// WRONG — will fail on mixed content:
<TextInput writingDirection="auto" />

// CORRECT:
<TextInput writingDirection={I18nManager.isRTL ? 'rtl' : 'ltr'} />

// For Text components:
<Text style={{ writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr' }}>
  {mixedContent}
</Text>`,
  }),

  i18n_manager: () => ({
    topic: "I18nManager Usage Rules",
    content:
      "I18nManager is the core RTL control module in React Native.\n\n" +
      "SAFE to use anywhere:\n" +
      "• I18nManager.isRTL — read-only boolean, check current direction\n\n" +
      "ONLY at app initialization (index.js):\n" +
      "• I18nManager.allowRTL(bool) — persisted, requires app restart\n" +
      "• I18nManager.forceRTL(bool) — for dev/testing, requires app restart\n" +
      "• I18nManager.swapLeftAndRightInRTL(bool) — DEPRECATED, avoid\n\n" +
      "NEVER call allowRTL/forceRTL inside component functions — causes crashes.",
    contentHe:
      "I18nManager הוא מודול השליטה המרכזי ב-RTL של React Native.\n\n" +
      "בטוח לשימוש בכל מקום:\n" +
      "• I18nManager.isRTL — בוליאני קריאה-בלבד, בדיקת כיוון נוכחי\n\n" +
      "רק באתחול האפליקציה (index.js):\n" +
      "• I18nManager.allowRTL(bool) — נשמר, דורש הפעלה מחדש\n" +
      "• I18nManager.forceRTL(bool) — לפיתוח/בדיקות, דורש הפעלה מחדש\n" +
      "• I18nManager.swapLeftAndRightInRTL(bool) — מיושן, הימנע\n\n" +
      "לעולם אל תקרא ל-allowRTL/forceRTL בתוך פונקציות קומפוננטה — גורם לקריסות.",
    codeExample: `// index.js — app entry point ONLY
import { I18nManager } from 'react-native';

I18nManager.allowRTL(true);
I18nManager.forceRTL(true); // For testing Hebrew

// Inside components — ONLY use isRTL:
const isRTL = I18nManager.isRTL;
const marginValue = isRTL ? { marginEnd: 8 } : { marginEnd: 8 }; // Same! Use logical props`,
  }),

  safe_properties: () => ({
    topic: "Safe (Symmetric) Properties",
    content:
      "These properties are safe to use as-is because they apply equally to both sides:\n\n" +
      SYMMETRIC_SAFE_PROPERTIES.map((p) => `• ${p}`).join("\n") +
      "\n\nAlso safe: flexDirection: 'row' — automatically reverses in RTL!",
    contentHe:
      "מאפיינים אלו בטוחים לשימוש כמות שהם כי הם מוחלים באופן שווה על שני הצדדים:\n\n" +
      SYMMETRIC_SAFE_PROPERTIES.map((p) => `• ${p}`).join("\n") +
      "\n\nגם בטוח: flexDirection: 'row' — מתהפך אוטומטית ב-RTL!",
  }),

  blacklist: () => ({
    topic: "Blacklisted Patterns (AI Hallucination Prevention)",
    content:
      "Common WRONG patterns that AI models generate from web training data:\n\n" +
      BLACKLIST.map(
        (b) => `❌ ${b.pattern}\n   Severity: ${b.severity}\n   ${b.descriptionEn}\n   ✅ Fix: ${b.correctAlternative}`
      ).join("\n\n"),
    contentHe:
      "דפוסים שגויים נפוצים שמודלי AI מייצרים מנתוני אימון רשתיים:\n\n" +
      BLACKLIST.map(
        (b) => `❌ ${b.pattern}\n   חומרה: ${b.severity}\n   ${b.descriptionHe}\n   ✅ תיקון: ${b.correctAlternative}`
      ).join("\n\n"),
  }),

  flexbox_rtl: () => ({
    topic: "Flexbox Behavior in RTL",
    content:
      "React Native's Yoga engine automatically handles flexbox direction in RTL:\n\n" +
      "• flexDirection: 'row' — automatically reverses to right-to-left in RTL. " +
      "This is the PREFERRED way to create mirrored row layouts.\n" +
      "• flexDirection: 'row-reverse' — also auto-adapts (becomes left-to-right in RTL)\n" +
      "• flexDirection: 'column' — unaffected by RTL (vertical axis)\n" +
      "• justifyContent: 'flex-start' — aligns to start edge (right in RTL)\n" +
      "• alignItems — unaffected by RTL direction\n\n" +
      "KEY INSIGHT: For mirrored row layouts, just use flexDirection: 'row' — " +
      "do NOT attempt manual padding/margin math to simulate mirroring.",
    contentHe:
      "מנוע Yoga מטפל אוטומטית בכיוון flexbox ב-RTL:\n\n" +
      "• flexDirection: 'row' — מתהפך אוטומטית מימין לשמאל ב-RTL. " +
      "זו הדרך המועדפת ליצירת פריסות שורה ממורות.\n" +
      "• flexDirection: 'row-reverse' — גם מותאם אוטומטית\n" +
      "• flexDirection: 'column' — לא מושפע מ-RTL (ציר אנכי)\n" +
      "• justifyContent: 'flex-start' — מיישר לצד ההתחלה (ימין ב-RTL)\n\n" +
      "תובנה מרכזית: לפריסות שורה ממורות, פשוט השתמש ב-flexDirection: 'row' — " +
      "אל תנסה חישובי padding/margin ידניים לסימולציית שיקוף.",
    codeExample: `// Row layout that auto-mirrors in RTL:
const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', // Automatically RTL-aware!
    alignItems: 'center',
    paddingHorizontal: 16, // Symmetric — safe
  }
});`,
  }),

  flatlist_rtl: () => ({
    topic: "FlatList and ScrollView in RTL",
    content:
      "FlatList with horizontal scroll needs special attention in RTL:\n\n" +
      "• Horizontal FlatList: inverted prop may behave unexpectedly in RTL. " +
      "Test thoroughly with both language directions.\n" +
      "• contentContainerStyle: Use paddingStart/paddingEnd, never paddingLeft/paddingRight\n" +
      "• ListHeaderComponent/ListFooterComponent: positions auto-swap in horizontal RTL FlatList\n" +
      "• getItemLayout: offset calculations remain left-to-right internally — " +
      "the engine handles visual direction",
    contentHe:
      "FlatList עם גלילה אופקית דורש תשומת לב מיוחדת ב-RTL:\n\n" +
      "• FlatList אופקי: מאפיין inverted עלול להתנהג באופן לא צפוי ב-RTL. " +
      "בדוק ביסודיות בשני כיווני השפה.\n" +
      "• contentContainerStyle: השתמש ב-paddingStart/paddingEnd\n" +
      "• ListHeaderComponent/ListFooterComponent: המיקומים מתחלפים אוטומטית ב-FlatList אופקי RTL\n" +
      "• getItemLayout: חישובי offset נשארים משמאל-לימין פנימית — המנוע מטפל בכיוון הוויזואלי",
    codeExample: `<FlatList
  horizontal
  data={items}
  renderItem={renderItem}
  contentContainerStyle={{
    paddingStart: 16,  // NOT paddingLeft
    paddingEnd: 16,    // NOT paddingRight
  }}
/>`,
  }),

  scrollview_rtl: () => ({
    topic: "ScrollView RTL Behavior",
    content:
      "Horizontal ScrollView automatically adjusts scroll direction in RTL. " +
      "Content starts from the right edge in RTL mode.\n\n" +
      "• contentContainerStyle: Use logical properties\n" +
      "• contentOffset: May need RTL-aware calculation for initial scroll position\n" +
      "• scrollTo: x values are physical — calculate based on I18nManager.isRTL if needed",
    contentHe:
      "ScrollView אופקי מותאם אוטומטית לכיוון הגלילה ב-RTL. " +
      "התוכן מתחיל מהקצה הימני במצב RTL.\n\n" +
      "• contentContainerStyle: השתמש במאפיינים לוגיים\n" +
      "• contentOffset: עשוי לדרוש חישוב מותאם RTL למיקום גלילה התחלתי\n" +
      "• scrollTo: ערכי x הם פיזיים — חשב לפי I18nManager.isRTL אם צריך",
  }),

  unicode_markers: () => ({
    topic: "Unicode Direction Markers",
    content: UNICODE_MARKERS.explanation,
    contentHe: UNICODE_MARKERS.explanationHe,
    codeExample: UNICODE_MARKERS.usage,
  }),

  all: () => ({
    topic: "Complete RTL Rules Summary",
    content:
      "=== CORE RULES ===\n" +
      "1. NEVER use physical properties (marginLeft, paddingRight, left, right)\n" +
      "2. ALWAYS use logical properties (marginStart, paddingEnd, start, end)\n" +
      "3. NEVER use writingDirection: 'auto'\n" +
      "4. ALWAYS set writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr' on TextInput\n" +
      "5. ALWAYS use textAlign: 'start' (not 'left')\n" +
      "6. ALWAYS use textAlignVertical: 'top' on multiline TextInput (Android fix)\n" +
      "7. NEVER use direction: 'rtl' in StyleSheet (web CSS, not supported)\n" +
      "8. NEVER call I18nManager.allowRTL/forceRTL inside components\n" +
      "9. ALWAYS flip directional icons with scaleX, not rotate\n" +
      "10. ALWAYS inject Unicode markers (\\u200F/\\u200E) for mixed content\n" +
      "11. Prefer flexDirection: 'row' for auto-mirroring, not manual math\n" +
      "12. Use StyleSheet.create() — inline styles only for dynamic RTL computations",
    contentHe:
      "=== חוקי ליבה ===\n" +
      "1. לעולם אל תשתמש במאפיינים פיזיים (marginLeft, paddingRight, left, right)\n" +
      "2. תמיד השתמש במאפיינים לוגיים (marginStart, paddingEnd, start, end)\n" +
      "3. לעולם אל תשתמש ב-writingDirection: 'auto'\n" +
      "4. תמיד הגדר writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr' על TextInput\n" +
      "5. תמיד השתמש ב-textAlign: 'start' (לא 'left')\n" +
      "6. תמיד השתמש ב-textAlignVertical: 'top' על TextInput מרובה שורות (תיקון Android)\n" +
      "7. לעולם אל תשתמש ב-direction: 'rtl' ב-StyleSheet (CSS רשתי, לא נתמך)\n" +
      "8. לעולם אל תקרא ל-I18nManager.allowRTL/forceRTL בתוך קומפוננטות\n" +
      "9. תמיד הפוך אייקונים כיווניים עם scaleX, לא rotate\n" +
      "10. תמיד הזריק תווי יוניקוד (\\u200F/\\u200E) לתוכן מעורב\n" +
      "11. העדף flexDirection: 'row' לשיקוף אוטומטי, לא חישוב ידני\n" +
      "12. השתמש ב-StyleSheet.create() — סטיילים מוטבעים רק לחישובי RTL דינמיים",
  }),
};

export function getRtlRule(input: RuleQueryInput): RuleQueryResult {
  const handler = RULE_DATABASE[input.topic];
  return handler();
}
