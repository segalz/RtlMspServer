/**
 * Physical → Logical property mapping for React Native RTL/LTR support.
 * Based on Yoga engine logical properties standard.
 */

export interface PropertyMapping {
  physical: string;
  logical: string;
  descriptionHe: string;
  descriptionEn: string;
  category: "margin" | "padding" | "border" | "position" | "borderRadius";
}

export const PROPERTY_MAP: PropertyMapping[] = [
  // Margins
  {
    physical: "marginLeft",
    logical: "marginStart",
    category: "margin",
    descriptionEn: "Applies margin to the start edge (left in LTR, right in RTL)",
    descriptionHe: "מחיל מרווח חיצוני בצד ההתחלה (שמאל ב-LTR, ימין ב-RTL)",
  },
  {
    physical: "marginRight",
    logical: "marginEnd",
    category: "margin",
    descriptionEn: "Applies margin to the end edge (right in LTR, left in RTL)",
    descriptionHe: "מחיל מרווח חיצוני בצד הסיום (ימין ב-LTR, שמאל ב-RTL)",
  },
  // Paddings
  {
    physical: "paddingLeft",
    logical: "paddingStart",
    category: "padding",
    descriptionEn: "Applies padding to the start edge (left in LTR, right in RTL)",
    descriptionHe: "מחיל ריפוד פנימי בצד ההתחלה (שמאל ב-LTR, ימין ב-RTL)",
  },
  {
    physical: "paddingRight",
    logical: "paddingEnd",
    category: "padding",
    descriptionEn: "Applies padding to the end edge (right in LTR, left in RTL)",
    descriptionHe: "מחיל ריפוד פנימי בצד הסיום (ימין ב-LTR, שמאל ב-RTL)",
  },
  // Borders
  {
    physical: "borderLeftWidth",
    logical: "borderStartWidth",
    category: "border",
    descriptionEn: "Sets border width on the start edge",
    descriptionHe: "קובע עובי גבול בצד ההתחלה",
  },
  {
    physical: "borderRightWidth",
    logical: "borderEndWidth",
    category: "border",
    descriptionEn: "Sets border width on the end edge",
    descriptionHe: "קובע עובי גבול בצד הסיום",
  },
  {
    physical: "borderLeftColor",
    logical: "borderStartColor",
    category: "border",
    descriptionEn: "Sets border color on the start edge",
    descriptionHe: "קובע צבע גבול בצד ההתחלה",
  },
  {
    physical: "borderRightColor",
    logical: "borderEndColor",
    category: "border",
    descriptionEn: "Sets border color on the end edge",
    descriptionHe: "קובע צבע גבול בצד הסיום",
  },
  // Border Radius
  {
    physical: "borderTopLeftRadius",
    logical: "borderTopStartRadius",
    category: "borderRadius",
    descriptionEn: "Rounds the top-start corner",
    descriptionHe: "מעגל את הפינה העליונה בצד ההתחלה",
  },
  {
    physical: "borderTopRightRadius",
    logical: "borderTopEndRadius",
    category: "borderRadius",
    descriptionEn: "Rounds the top-end corner",
    descriptionHe: "מעגל את הפינה העליונה בצד הסיום",
  },
  {
    physical: "borderBottomLeftRadius",
    logical: "borderBottomStartRadius",
    category: "borderRadius",
    descriptionEn: "Rounds the bottom-start corner",
    descriptionHe: "מעגל את הפינה התחתונה בצד ההתחלה",
  },
  {
    physical: "borderBottomRightRadius",
    logical: "borderBottomEndRadius",
    category: "borderRadius",
    descriptionEn: "Rounds the bottom-end corner",
    descriptionHe: "מעגל את הפינה התחתונה בצד הסיום",
  },
  // Position
  {
    physical: "left",
    logical: "start",
    category: "position",
    descriptionEn: "Anchor to start edge (requires conditional handling for absolute positioning)",
    descriptionHe: "עוגן לצד ההתחלה (דורש טיפול תנאי עבור מיצוב מוחלט)",
  },
  {
    physical: "right",
    logical: "end",
    category: "position",
    descriptionEn: "Anchor to end edge (requires conditional handling for absolute positioning)",
    descriptionHe: "עוגן לצד הסיום (דורש טיפול תנאי עבור מיצוב מוחלט)",
  },
];

/** Properties that are safe to use as-is (symmetric on both sides) */
export const SYMMETRIC_SAFE_PROPERTIES = [
  "marginHorizontal",
  "marginVertical",
  "paddingHorizontal",
  "paddingVertical",
  "marginTop",
  "marginBottom",
  "paddingTop",
  "paddingBottom",
  "borderTopWidth",
  "borderBottomWidth",
  "top",
  "bottom",
];

/** Build a quick lookup: physical name → mapping */
export const PHYSICAL_TO_LOGICAL = new Map(
  PROPERTY_MAP.map((m) => [m.physical, m])
);

/** Set of all forbidden physical property names */
export const FORBIDDEN_PHYSICAL = new Set(PROPERTY_MAP.map((m) => m.physical));
