/**
 * MCP Prompts — pre-built system prompts that Claude can invoke
 * for specific RTL-related tasks.
 */

export const PROMPTS = {
  "rtl-review-component": {
    name: "rtl-review-component",
    description:
      "Review a React Native component for RTL/LTR compliance. " +
      "Paste the component code and get a detailed audit.",
    arguments: [
      {
        name: "code",
        description: "The React Native component source code to review",
        required: true,
      },
      {
        name: "componentName",
        description: "Name of the component being reviewed",
        required: false,
      },
    ],
    getMessages: (args: Record<string, string>) => [
      {
        role: "user" as const,
        content: {
          type: "text" as const,
          text: `You are a React Native RTL/LTR specialist. Review the following component for bidirectional support issues.

COMPONENT: ${args["componentName"] ?? "Unknown"}

CODE:
\`\`\`
${args["code"]}
\`\`\`

REVIEW CHECKLIST:
1. Physical properties (marginLeft, paddingRight, left, right) — must be logical (marginStart, paddingEnd, start, end)
2. Absolute positioning — must use I18nManager.isRTL conditional with undefined
3. Text alignment — must use 'start'/'end', not 'left'/'right'
4. writingDirection — must NOT be 'auto', must be I18nManager.isRTL ? 'rtl' : 'ltr'
5. TextInput multiline — must have textAlignVertical: 'top' (Android bug fix)
6. Directional icons — must use scaleX transform wrapper, not rotate
7. Mixed content — must inject Unicode Direction Markers or set explicit writingDirection
8. StyleSheet usage — inline styles forbidden except for dynamic RTL computations
9. I18nManager.allowRTL/forceRTL — must NOT be called inside component functions

For each issue found, provide:
- Line reference
- What's wrong (EN + HE)
- Exact fix with code

Respond in both English and Hebrew.`,
        },
      },
    ],
  },

  "rtl-new-component": {
    name: "rtl-new-component",
    description:
      "Generate a new React Native component with full RTL/LTR support built in from the start.",
    arguments: [
      {
        name: "description",
        description: "Description of the component to create",
        required: true,
      },
      {
        name: "hasTextInput",
        description: "Whether the component includes text input fields (true/false)",
        required: false,
      },
      {
        name: "hasIcons",
        description: "Whether the component includes directional icons (true/false)",
        required: false,
      },
      {
        name: "hasAbsolutePositioning",
        description:
          "Whether the component requires absolute positioning (true/false)",
        required: false,
      },
    ],
    getMessages: (args: Record<string, string>) => [
      {
        role: "user" as const,
        content: {
          type: "text" as const,
          text: `Generate a React Native component with FULL RTL/LTR support.

DESCRIPTION: ${args["description"]}
Has TextInput: ${args["hasTextInput"] ?? "unknown"}
Has Icons: ${args["hasIcons"] ?? "unknown"}
Has Absolute Positioning: ${args["hasAbsolutePositioning"] ?? "unknown"}

MANDATORY RULES:
- Use ONLY logical properties: marginStart/End, paddingStart/End, start/end
- Use StyleSheet.create() for all styles
- TextInput MUST have: writingDirection={I18nManager.isRTL ? 'rtl' : 'ltr'}, textAlign: 'start'
- Multiline TextInput MUST have: textAlignVertical: 'top'
- Directional icons MUST use: transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }]
- Absolute positioning MUST use I18nManager.isRTL conditional with undefined
- Mixed text MUST inject Unicode Direction Markers (\\u200F / \\u200E)
- NEVER use: marginLeft, paddingRight, left, right, textAlign: 'left', writingDirection: 'auto'
- NEVER use: direction: 'rtl' in styles (web CSS, not React Native)
- Prefer flexDirection: 'row' for auto-mirroring layouts

Generate clean, production-ready TypeScript code.`,
        },
      },
    ],
  },

  "rtl-migrate-code": {
    name: "rtl-migrate-code",
    description:
      "Migrate existing React Native code from physical properties to logical RTL-safe properties.",
    arguments: [
      {
        name: "code",
        description: "The existing code to migrate",
        required: true,
      },
    ],
    getMessages: (args: Record<string, string>) => [
      {
        role: "user" as const,
        content: {
          type: "text" as const,
          text: `Migrate the following React Native code to be fully RTL/LTR compatible.

CODE TO MIGRATE:
\`\`\`
${args["code"]}
\`\`\`

MIGRATION RULES:
- marginLeft → marginStart
- marginRight → marginEnd
- paddingLeft → paddingStart
- paddingRight → paddingEnd
- borderLeftWidth → borderStartWidth
- borderRightWidth → borderEndWidth
- borderTopLeftRadius → borderTopStartRadius
- borderTopRightRadius → borderTopEndRadius
- borderBottomLeftRadius → borderBottomStartRadius
- borderBottomRightRadius → borderBottomEndRadius
- left (in absolute) → conditional with I18nManager.isRTL
- right (in absolute) → conditional with I18nManager.isRTL
- textAlign: 'left' → textAlign: 'start'
- textAlign: 'right' → textAlign: 'end'
- writingDirection: 'auto' → I18nManager.isRTL ? 'rtl' : 'ltr'

Keep marginHorizontal, paddingHorizontal, marginVertical, paddingVertical as-is (symmetric).

Show the COMPLETE migrated code, not just the changes.
Add import { I18nManager } if needed for conditional logic.`,
        },
      },
    ],
  },
};
