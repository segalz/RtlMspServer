/**
 * Blacklisted patterns that AI agents commonly hallucinate
 * when dealing with RTL in React Native.
 */

export interface BlacklistEntry {
  pattern: string;
  severity: "critical" | "warning";
  descriptionEn: string;
  descriptionHe: string;
  correctAlternative: string;
}

export const BLACKLIST: BlacklistEntry[] = [
  {
    pattern: "direction: 'rtl'",
    severity: "critical",
    descriptionEn:
      "CSS 'direction' property is NOT supported in React Native StyleSheet objects " +
      "at the component level. This is a web-only CSS property. " +
      "AI models frequently hallucinate this from web training data. " +
      "Use I18nManager.isRTL for conditional logic instead.",
    descriptionHe:
      "מאפיין CSS 'direction' אינו נתמך באובייקטי StyleSheet של React Native " +
      "ברמת הקומפוננטה. זהו מאפיין CSS רשתי בלבד. " +
      "מודלי AI מייצרים אותו בתדירות גבוהה מנתוני אימון רשתיים. " +
      "השתמש ב-I18nManager.isRTL לתנאים לוגיים.",
    correctAlternative:
      "Use I18nManager.isRTL boolean for conditional styling, " +
      "or set app-level direction via I18nManager.forceRTL() at startup.",
  },
  {
    pattern: "I18nManager.allowRTL() inside component",
    severity: "critical",
    descriptionEn:
      "Calling I18nManager.allowRTL() or I18nManager.forceRTL() inside a component " +
      "lifecycle function is DESTRUCTIVE. These methods require a full app restart " +
      "to take effect. Calling them in a render loop will cause crashes or freezes. " +
      "They should ONLY be called once at app initialization (e.g., in index.js or App root).",
    descriptionHe:
      "קריאה ל-I18nManager.allowRTL() או I18nManager.forceRTL() בתוך פונקציית " +
      "מחזור חיים של קומפוננטה היא הרסנית. מתודות אלו דורשות אתחול מלא של האפליקציה " +
      "כדי להשפיע. קריאה להן בלולאת רינדור תגרום לקריסות או תקיעות. " +
      "יש לקרוא להן פעם אחת בלבד בעת אתחול האפליקציה (למשל ב-index.js).",
    correctAlternative:
      "Use I18nManager.isRTL (read-only boolean) for runtime checks. " +
      "Call allowRTL/forceRTL only in index.js or App root before any rendering.",
  },
  {
    pattern: "transform: [{rotate: '180deg'}] for RTL flip",
    severity: "warning",
    descriptionEn:
      "Rotating 180 degrees to flip an element is wrong — it flips both X and Y axes. " +
      "For RTL mirroring, only the X axis should be flipped using scaleX: -1.",
    descriptionHe:
      "סיבוב ב-180 מעלות להיפוך אלמנט הוא שגוי — הוא הופך גם ציר X וגם ציר Y. " +
      "למראה RTL, רק ציר X צריך להתהפך באמצעות scaleX: -1.",
    correctAlternative:
      "transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }]",
  },
  {
    pattern: "writingDirection: 'auto'",
    severity: "critical",
    descriptionEn:
      "writingDirection: 'auto' relies on Android's Bidi algorithm which reads the first " +
      "non-neutral character to determine direction. Mixed content starting with numbers " +
      "or Latin characters will be misinterpreted as LTR, breaking Hebrew text layout.",
    descriptionHe:
      "writingDirection: 'auto' מסתמך על אלגוריתם ה-Bidi של Android שקורא את התו הראשון " +
      "שאינו ניטרלי כדי לקבוע כיוון. תוכן מעורב המתחיל במספרים או תווים לטיניים " +
      "יפורש בטעות כ-LTR, מה ששובר את סידור הטקסט בעברית.",
    correctAlternative:
      "writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr'",
  },
  {
    pattern: "textAlign: 'left'",
    severity: "warning",
    descriptionEn:
      "Physical text alignment 'left' does not adapt to RTL. " +
      "Use 'start' which automatically resolves to the correct side.",
    descriptionHe:
      "יישור טקסט פיזי 'left' אינו מותאם ל-RTL. " +
      "השתמש ב-'start' שמותאם אוטומטית לצד הנכון.",
    correctAlternative: "textAlign: 'start'",
  },
  {
    pattern: "textAlign: 'right'",
    severity: "warning",
    descriptionEn:
      "Physical text alignment 'right' does not adapt to RTL. " +
      "Use 'end' which automatically resolves to the correct side.",
    descriptionHe:
      "יישור טקסט פיזי 'right' אינו מותאם ל-RTL. " +
      "השתמש ב-'end' שמותאם אוטומטית לצד הנכון.",
    correctAlternative: "textAlign: 'end'",
  },
  {
    pattern: "Inline styles in components",
    severity: "warning",
    descriptionEn:
      "Inline styles bypass StyleSheet optimization and hurt bridge performance. " +
      "The only exception is dynamic RTL anchor computation via ternary operators.",
    descriptionHe:
      "סטיילים מוטבעים עוקפים את אופטימיזציית StyleSheet ופוגעים בביצועי הגשר. " +
      "היוצא מן הכלל היחיד הוא חישוב עוגנים דינמיים של RTL באמצעות אופרטור תנאי.",
    correctAlternative:
      "Use StyleSheet.create() for all styles. Use inline styles only for " +
      "dynamic RTL computations like: style={{ left: isRTL ? undefined : 0 }}",
  },
];

export const BLACKLIST_QUICK_LOOKUP = new Map(
  BLACKLIST.map((b) => [b.pattern, b])
);
