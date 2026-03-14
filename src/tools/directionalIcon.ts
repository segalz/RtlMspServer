/**
 * Tool: get_directional_icon_wrapper
 * Generates a DirectionalIcon wrapper component that auto-flips
 * directional icons in RTL mode using scaleX transform.
 */

export interface DirectionalIconInput {
  iconLibrary?: string;
  iconName?: string;
}

export interface DirectionalIconResult {
  explanation: string;
  explanationHe: string;
  wrapperComponent: string;
  usageExample: string;
  directionalIconsList: string[];
}

const KNOWN_DIRECTIONAL_ICONS = [
  "arrow-back",
  "arrow-forward",
  "chevron-left",
  "chevron-right",
  "arrow-left",
  "arrow-right",
  "navigate-before",
  "navigate-next",
  "reply",
  "forward",
  "redo",
  "undo",
  "send",
  "exit-to-app",
  "launch",
  "open-in-new",
  "subdirectory-arrow-left",
  "subdirectory-arrow-right",
  "trending-flat",
  "call-made",
  "call-received",
  "keyboard-arrow-left",
  "keyboard-arrow-right",
  "keyboard-backspace",
  "keyboard-tab",
  "last-page",
  "first-page",
  "skip-next",
  "skip-previous",
  "fast-forward",
  "fast-rewind",
  "playlist-play",
  "queue-music",
  "format-indent-decrease",
  "format-indent-increase",
  "format-textdirection-l-to-r",
  "format-textdirection-r-to-l",
];

export function getDirectionalIconWrapper(
  input: DirectionalIconInput
): DirectionalIconResult {
  const { iconLibrary = "react-native-vector-icons/MaterialIcons", iconName } =
    input;

  const libraryName = iconLibrary.split("/").pop() ?? "MaterialIcons";

  const wrapperComponent = `import React from 'react';
import { View, I18nManager, StyleSheet } from 'react-native';
import Icon from '${iconLibrary}';

// List of icon names that have directional meaning and must be flipped in RTL
const DIRECTIONAL_ICONS = new Set([
${KNOWN_DIRECTIONAL_ICONS.map((i) => `  '${i}',`).join("\n")}
]);

interface DirectionalIconProps {
  name: string;
  size?: number;
  color?: string;
  /** Override: force this icon to be treated as directional */
  forceDirectional?: boolean;
}

const DirectionalIcon = ({
  name,
  size = 24,
  color = '#000',
  forceDirectional,
}: DirectionalIconProps) => {
  const isRTL = I18nManager.isRTL;
  const shouldFlip = forceDirectional ?? DIRECTIONAL_ICONS.has(name);

  return (
    <View style={shouldFlip && isRTL ? styles.flipped : undefined}>
      <Icon name={name} size={size} color={color} />
    </View>
  );
};

const styles = StyleSheet.create({
  flipped: {
    transform: [{ scaleX: -1 }],
  },
});

export default DirectionalIcon;`;

  const usageExample = `// Usage examples:
import DirectionalIcon from './DirectionalIcon';

// Auto-detected directional icon (in the DIRECTIONAL_ICONS set)
<DirectionalIcon name="arrow-forward" size={24} color="#333" />

// Force a custom icon to be directional
<DirectionalIcon name="my-custom-arrow" size={20} forceDirectional />

// Non-directional icon (won't flip) — icons like "home", "settings", "star"
<DirectionalIcon name="settings" size={24} color="#333" />
${iconName ? `\n// Your specific icon:\n<DirectionalIcon name="${iconName}" size={24} color="#333" ${KNOWN_DIRECTIONAL_ICONS.includes(iconName) ? "// Auto-detected as directional" : "forceDirectional // Not in default list, force if directional"} />` : ""}`;

  return {
    explanation:
      "The Yoga layout engine reverses element order in RTL but does NOT " +
      "graphically transform visual resources like icons. A 'forward' arrow pointing right " +
      "in English must point left in Hebrew, because 'forward' in RTL means leftward. " +
      "This wrapper uses scaleX: -1 to flip only the X axis (not rotate) for icons " +
      "that have directional meaning. Non-directional icons (home, star, settings) " +
      "should NOT be flipped.",
    explanationHe:
      "מנוע הפריסה Yoga הופך סדר אלמנטים ב-RTL אך לא מבצע טרנספורמציה גרפית " +
      "למשאבים ויזואליים כמו אייקונים. חץ 'קדימה' המצביע ימינה באנגלית חייב להצביע " +
      "שמאלה בעברית, כי 'קדימה' ב-RTL משמעותו שמאלה. העטיפה משתמשת ב-scaleX: -1 " +
      "להיפוך ציר X בלבד (לא סיבוב) עבור אייקונים בעלי משמעות כיוונית. " +
      "אייקונים לא-כיווניים (בית, כוכב, הגדרות) לא צריכים להתהפך.",
    wrapperComponent,
    usageExample,
    directionalIconsList: KNOWN_DIRECTIONAL_ICONS,
  };
}
