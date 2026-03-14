# RTL MCP Server

שרת MCP (Model Context Protocol) עבור React Native RTL/LTR.
מספק כלים, חוקים והנחיות לסוכני AI לכתיבת קוד עיצוב דו-כיווני נכון — עברית ואנגלית.

## מה זה עושה

סוכני AI (כמו Claude) נוטים לייצר קוד React Native עם מאפיינים פיזיים (`marginLeft`, `paddingRight`) ודפוסים רשתיים (`direction: 'rtl'`) שנשברים בממשקים דו-כיווניים. השרת הזה מספק **כלים מדויקים** שהסוכן קורא להם במקום לנחש — ומקבל תשובות נכונות.

---

## התקנה

### דרישות מקדימות
- Node.js >= 18
- Claude Desktop

### בנייה
```bash
cd /Users/zvisegal/devlope/RtlMspServer
npm install
npm run build
```

### חיבור ל-Claude Desktop

עריכת קובץ הקונפיגורציה:
```
~/Library/Application Support/Claude/claude_desktop_config.json
```

הוספת השרת תחת `mcpServers`:
```json
{
  "mcpServers": {
    "rtl_mcp_server": {
      "command": "node",
      "args": [
        "/Users/zvisegal/devlope/RtlMspServer/dist/index.js"
      ]
    }
  }
}
```

לאחר השמירה — **יש לאתחל מחדש את Claude Desktop** כדי שהשרת ייטען.

### אימות חיבור

לאחר הפעלה מחדש של Claude Desktop, ניתן לבדוק שהשרת פעיל:
- פתח שיחה חדשה ב-Claude Desktop
- סמל ה-MCP (פטיש/כלים) צריך להראות את `rtl_mcp_server` ברשימת השרתים המחוברים
- בקש מ-Claude: "השתמש בכלי get_rtl_rule עם topic: all" — אם חוזרת תשובה מפורטת, השרת עובד

---

## Transport

השרת עובד ב-**stdio** — התקשורת מתבצעת דרך stdin/stdout בפרוטוקול JSON-RPC.
זהו ה-transport הסטנדרטי עבור Claude Desktop.

```
Claude Desktop  ──stdin/stdout──  node dist/index.js
                   (JSON-RPC)
```

---

## כלים (Tools)

השרת חושף 7 כלים ש-Claude קורא להם אוטומטית בעת הצורך:

---

### 1. `diagnose_rtl_style`

**מה עושה:** מקבל אובייקט סטייל של React Native, מזהה מאפיינים פיזיים אסורים, ומחזיר גרסה מתוקנת עם מאפיינים לוגיים.

**מתי להשתמש:** כשיש אובייקט סטייל קיים וצריך לבדוק אם הוא תואם RTL.

**פרמטרים:**
| שם | סוג | חובה | תיאור |
|----|------|------|-------|
| `styleObject` | `Record<string, any>` | כן | אובייקט הסטייל לניתוח |

**דוגמת קריאה:**
```json
{
  "name": "diagnose_rtl_style",
  "arguments": {
    "styleObject": {
      "marginLeft": 16,
      "paddingRight": 8,
      "position": "absolute",
      "right": 10,
      "backgroundColor": "#fff"
    }
  }
}
```

**דוגמת תשובה (מקוצרת):**
```json
{
  "totalProperties": 5,
  "issuesFound": 3,
  "issues": [
    {
      "property": "marginLeft",
      "replacement": "marginStart",
      "category": "margin"
    },
    {
      "property": "paddingRight",
      "replacement": "paddingEnd",
      "category": "padding"
    },
    {
      "property": "right",
      "replacement": "Requires I18nManager.isRTL conditional",
      "category": "position"
    }
  ],
  "fixedStyleObject": {
    "marginStart": 16,
    "paddingEnd": 8,
    "position": "absolute",
    "/* CONDITIONAL_RTL */ end": 10,
    "backgroundColor": "#fff"
  },
  "codeExample": "const styles = StyleSheet.create({...});"
}
```

---

### 2. `fix_absolute_position`

**מה עושה:** מייצר קוד Gold Standard למיצוב מוחלט (position: 'absolute') עם טיפול נכון ב-RTL. מנוע Yoga **לא** מתהפך אוטומטית left/right במיצוב מוחלט — זה הבאג השקט והמסוכן ביותר.

**מתי להשתמש:** בכל פעם שיש אלמנט עם `position: 'absolute'` ו-`left` או `right`.

**פרמטרים:**
| שם | סוג | חובה | תיאור |
|----|------|------|-------|
| `left` | `number` | לא | ערך עוגן שמאלי |
| `right` | `number` | לא | ערך עוגן ימני |
| `top` | `number` | לא | ערך עוגן עליון |
| `bottom` | `number` | לא | ערך עוגן תחתון |
| `additionalStyles` | `Record<string, any>` | לא | מאפייני סטייל נוספים |

**דוגמת קריאה:**
```json
{
  "name": "fix_absolute_position",
  "arguments": {
    "right": 16,
    "top": 8
  }
}
```

**תשובה — כוללת קוד מוכן:**
```javascript
import { StyleSheet, I18nManager } from 'react-native';

const isRTL = I18nManager.isRTL;

const styles = StyleSheet.create({
  absoluteElement: {
    position: 'absolute',
    top: 8,
    right: isRTL ? undefined : 16,
    left: isRTL ? 16 : undefined,
  }
});
```

---

### 3. `fix_text_input`

**מה עושה:** מייצר רכיב TextInput מלא עם כל ההגדרות הנדרשות לתמיכה דו-כיוונית — כולל תיקון באג הסמן הממורכז ב-Android.

**מתי להשתמש:** בכל יצירה או תיקון של רכיב TextInput.

**פרמטרים:**
| שם | סוג | חובה | תיאור |
|----|------|------|-------|
| `multiline` | `boolean` | לא | האם מרובה שורות (מפעיל תיקון Android) |
| `placeholder` | `string` | לא | טקסט placeholder |
| `isFormField` | `boolean` | לא | האם חלק מטופס |
| `hasNumericContent` | `boolean` | לא | האם המשתמש יקליד מספרים |
| `hasMixedContent` | `boolean` | לא | האם התוכן מעורב עברית/אנגלית |

**דוגמת קריאה:**
```json
{
  "name": "fix_text_input",
  "arguments": {
    "multiline": true,
    "placeholder": "הכנס טקסט כאן",
    "hasMixedContent": true
  }
}
```

---

### 4. `wrap_mixed_text`

**מה עושה:** מטפל בטקסט מעורב (עברית + אנגלית + מספרים) על ידי הזרקת Unicode Direction Markers. מונע מאלגוריתם ה-auto-Bidi של Android לנחש כיוון שגוי.

**מתי להשתמש:** כשיש טקסט שמערבב שפות, או כשמשפט בעברית מתחיל במספר/מילה באנגלית.

**פרמטרים:**
| שם | סוג | חובה | תיאור |
|----|------|------|-------|
| `text` | `string` | כן | הטקסט או מפתח תרגום |
| `isRTLContext` | `boolean` | כן | האם ההקשר הנוכחי הוא RTL |
| `isTranslationKey` | `boolean` | לא | האם הטקסט הוא מפתח i18n |

**דוגמת קריאה:**
```json
{
  "name": "wrap_mixed_text",
  "arguments": {
    "text": "John שלח לך הודעה",
    "isRTLContext": true
  }
}
```

**התשובה כוללת:**
- הטקסט עם הסמן המוזרק (`\u200F`)
- קוד inline לשימוש מיידי
- פונקציית helper לשימוש חוזר
- קומפוננטת RTLText מוכנה

---

### 5. `validate_component`

**מה עושה:** סורק קוד מקור של קומפוננטה שלמה ומזהה **כל** הפרות RTL — מאפיינים פיזיים, מיצוב מוחלט, יישור טקסט, writingDirection, שימוש לא נכון ב-I18nManager, ועוד. מחזיר בעיות שורה-שורה עם תיקונים מדויקים.

**מתי להשתמש:** לפני שליחת קוד, או כשצריך לבדוק קומפוננטה קיימת.

**פרמטרים:**
| שם | סוג | חובה | תיאור |
|----|------|------|-------|
| `code` | `string` | כן | קוד המקור של הקומפוננטה |
| `componentName` | `string` | לא | שם הקומפוננטה (עוזר לזהות הקשר) |

**דוגמת קריאה:**
```json
{
  "name": "validate_component",
  "arguments": {
    "code": "import { View, Text, StyleSheet } from 'react-native';\n\nconst MyCard = () => (\n  <View style={styles.card}>\n    <Text style={{ textAlign: 'left' }}>Hello</Text>\n  </View>\n);\n\nconst styles = StyleSheet.create({\n  card: {\n    marginLeft: 16,\n    paddingRight: 12,\n    position: 'absolute',\n    right: 8,\n  }\n});",
    "componentName": "MyCard"
  }
}
```

**דוגמת תשובה:**
```json
{
  "componentName": "MyCard",
  "totalIssues": 4,
  "errors": 3,
  "warnings": 1,
  "issues": [
    {
      "line": 5,
      "severity": "warning",
      "message": "textAlign: 'left' should be textAlign: 'start' for RTL support",
      "fix": "    <Text style={{ textAlign: 'start' }}>Hello</Text>"
    },
    {
      "line": 11,
      "severity": "error",
      "message": "Physical property 'marginLeft' must be replaced with logical 'marginStart'",
      "fix": "    marginStart: 16,"
    }
  ]
}
```

---

### 6. `get_directional_icon_wrapper`

**מה עושה:** מייצר קומפוננטת DirectionalIcon שמתהפכת אוטומטית ב-RTL עם `scaleX`. כולל רשימה של אייקונים כיווניים מוכרים (חצים, שברונים, ניווט).

**מתי להשתמש:** כשצריך להוסיף אייקונים לאפליקציה, או כשחץ מופיע הפוך בעברית.

**פרמטרים:**
| שם | סוג | חובה | תיאור |
|----|------|------|-------|
| `iconLibrary` | `string` | לא | נתיב ספריית האייקונים (ברירת מחדל: MaterialIcons) |
| `iconName` | `string` | לא | שם אייקון ספציפי לבדיקה |

**דוגמת קריאה:**
```json
{
  "name": "get_directional_icon_wrapper",
  "arguments": {
    "iconName": "arrow-forward"
  }
}
```

---

### 7. `get_rtl_rule`

**מה עושה:** שאילתת מאגר הידע של חוקי RTL לפי נושא. מחזיר חוקים מפורטים, הסברים בעברית ובאנגלית, ודוגמאות קוד.

**מתי להשתמש:** כשצריך לדעת חוק ספציפי, או כשרוצים סיכום של כל החוקים.

**פרמטרים:**
| שם | סוג | חובה | תיאור |
|----|------|------|-------|
| `topic` | `enum` | כן | הנושא לשאילתה |

**ערכים אפשריים ל-topic:**

| ערך | תיאור |
|-----|-------|
| `property_mapping` | טבלת המרה: מאפיינים פיזיים → לוגיים |
| `absolute_positioning` | חוקי מיצוב מוחלט |
| `text_input` | הגדרות TextInput נדרשות |
| `mixed_content` | טיפול בטקסט מעורב עברית/אנגלית |
| `icons` | היפוך אייקונים כיווניים |
| `text_alignment` | חוקי יישור טקסט |
| `writing_direction` | חוקי writingDirection |
| `i18n_manager` | שימוש נכון ב-I18nManager |
| `safe_properties` | מאפיינים סימטריים (בטוחים לשימוש) |
| `blacklist` | דפוסים אסורים (מניעת הזיות AI) |
| `flexbox_rtl` | התנהגות Flexbox ב-RTL |
| `flatlist_rtl` | FlatList ב-RTL |
| `scrollview_rtl` | ScrollView ב-RTL |
| `unicode_markers` | תווי בקרת כיוון יוניקוד |
| `all` | **סיכום כל 12 חוקי הליבה** |

**דוגמת קריאה:**
```json
{
  "name": "get_rtl_rule",
  "arguments": {
    "topic": "blacklist"
  }
}
```

---

## Prompts

השרת חושף 3 prompts מובנים — תבניות שיחה מוכנות:

### `rtl-review-component`
ביקורת RTL לקומפוננטה קיימת. מקבל קוד ומחזיר ביקורת מלאה לפי 9 קטגוריות.

### `rtl-new-component`
יצירת קומפוננטה חדשה עם תמיכת RTL מובנית מהשורה הראשונה.

### `rtl-migrate-code`
הגירת קוד ישן — מחליף את כל המאפיינים הפיזיים בלוגיים.

---

## דרך עבודה מומלצת

### תרחיש 1: תיקון קומפוננטה קיימת
```
משתמש: "תתקן את הקומפוננטה הזו ל-RTL"
     ↓
Claude קורא ל-validate_component עם הקוד
     ↓
מקבל רשימת בעיות שורה-שורה
     ↓
מתקן כל בעיה לפי ההמלצות
     ↓
מפעיל validate_component שוב לאימות — 0 issues
```

### תרחיש 2: בניית קומפוננטה חדשה
```
משתמש: "צור כרטיס משתמש עם שם, תיאור וכפתור"
     ↓
Claude קורא ל-get_rtl_rule(topic: "all") — מקבל כל החוקים
     ↓
כותב קוד עם marginStart/End, paddingStart/End
     ↓
קורא ל-fix_text_input אם יש שדות קלט
     ↓
קורא ל-get_directional_icon_wrapper אם יש אייקונים
     ↓
מפעיל validate_component על הקוד הסופי — אימות
```

### תרחיש 3: טיפול בטקסט מעורב
```
משתמש: "הטקסט '100 הודעות חדשות' מופיע הפוך"
     ↓
Claude קורא ל-wrap_mixed_text עם isRTLContext: true
     ↓
מקבל קוד עם Unicode Direction Marker
     ↓
מחיל את התיקון
```

### תרחיש 4: מיצוב מוחלט נשבר
```
משתמש: "כפתור ה-FAB מופיע בצד הלא נכון בעברית"
     ↓
Claude קורא ל-fix_absolute_position עם הערכים הנוכחיים
     ↓
מקבל קוד Gold Standard עם I18nManager.isRTL
     ↓
מחליף את הסטייל הישן
```

---

## הרשימה השחורה — מניעת הזיות AI

השרת מכיל מאגר של דפוסים שגויים שמודלי AI מייצרים בתדירות גבוהה:

| דפוס שגוי | למה שגוי | תיקון |
|-----------|----------|-------|
| `direction: 'rtl'` בסטייל | מאפיין CSS רשתי, לא נתמך ב-RN StyleSheet | `I18nManager.isRTL` |
| `writingDirection: 'auto'` | נכשל בתוכן מעורב (מספרים/אנגלית בתחילה) | `I18nManager.isRTL ? 'rtl' : 'ltr'` |
| `I18nManager.allowRTL()` בתוך קומפוננטה | דורש restart — קריאה בלולאה גורמת לקריסה | רק ב-index.js |
| `rotate: '180deg'` להיפוך | הופך שני צירים | `scaleX: -1` |
| `textAlign: 'left'` | לא מותאם RTL | `textAlign: 'start'` |
| Inline styles | פוגע בביצועי Bridge | `StyleSheet.create()` |

---

## מבנה הפרויקט

```
RtlMspServer/
├── src/
│   ├── index.ts                    # Entry point — MCP server + stdio transport
│   ├── tools/
│   │   ├── diagnoseStyle.ts        # diagnose_rtl_style
│   │   ├── fixAbsolutePosition.ts  # fix_absolute_position
│   │   ├── fixTextInput.ts         # fix_text_input
│   │   ├── wrapMixedText.ts        # wrap_mixed_text
│   │   ├── validateComponent.ts    # validate_component
│   │   ├── directionalIcon.ts      # get_directional_icon_wrapper
│   │   └── getRtlRule.ts           # get_rtl_rule (15 topics)
│   ├── rules/
│   │   ├── propertyMap.ts          # Physical → Logical property mapping table
│   │   ├── textRules.ts            # Text, TextInput, Unicode marker rules
│   │   └── blacklist.ts            # AI hallucination prevention patterns
│   └── prompts/
│       └── prompts.ts              # Pre-built review/create/migrate prompts
├── dist/                           # Compiled JavaScript (after npm run build)
├── package.json
├── tsconfig.json
└── README.md
```

---

## פקודות

```bash
npm run build    # קומפילציה של TypeScript ל-dist/
npm run start    # הרצת השרת (בד"כ לא נדרש — Claude Desktop מפעיל אוטומטית)
npm run dev      # מצב פיתוח — מאזין לשינויים ומקמפל מחדש
```
