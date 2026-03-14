#!/usr/bin/env node

/**
 * RTL MCP Server
 * MCP Server for React Native RTL/LTR styling guidance.
 * Provides tools, rules, and prompts to help AI agents write
 * correct bidirectional code for Hebrew/English React Native apps.
 *
 * Transport: stdio (for Claude Desktop)
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod/v4";

import { diagnoseRtlStyle } from "./tools/diagnoseStyle.js";
import { fixAbsolutePosition } from "./tools/fixAbsolutePosition.js";
import { fixTextInput } from "./tools/fixTextInput.js";
import { wrapMixedText } from "./tools/wrapMixedText.js";
import { validateComponent } from "./tools/validateComponent.js";
import { getDirectionalIconWrapper } from "./tools/directionalIcon.js";
import { getRtlRule } from "./tools/getRtlRule.js";
import type { RuleTopic } from "./tools/getRtlRule.js";
import { PROMPTS } from "./prompts/prompts.js";

// ─── Server Setup ────────────────────────────────────────────────

const server = new McpServer({
  name: "rtl-mcp-server",
  version: "1.0.0",
  description:
    "React Native RTL/LTR styling expert. Provides tools and rules " +
    "for writing correct bidirectional UI code supporting Hebrew and English.",
});

// ─── Tool: diagnose_rtl_style ────────────────────────────────────

server.tool(
  "diagnose_rtl_style",
  "Analyzes a React Native style object and identifies physical properties " +
    "that must be replaced with logical equivalents for RTL support. " +
    "Input: a style object (key-value pairs). Output: issues found and corrected style.",
  {
    styleObject: z.record(z.string(), z.any()).describe(
      "The React Native style object to analyze, e.g. { marginLeft: 16, paddingRight: 8, position: 'absolute', right: 10 }"
    ),
  },
  async ({ styleObject }) => {
    const result = diagnoseRtlStyle({ styleObject });
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  }
);

// ─── Tool: fix_absolute_position ──────────────────────────────────

server.tool(
  "fix_absolute_position",
  "Generates correct RTL-aware absolute positioning code. " +
    "The Yoga engine does NOT auto-flip left/right in absolute positioning. " +
    "This tool creates the Gold Standard conditional pattern with I18nManager.isRTL.",
  {
    left: z.number().optional().describe("Left offset value (if any)"),
    right: z.number().optional().describe("Right offset value (if any)"),
    top: z.number().optional().describe("Top offset value (if any)"),
    bottom: z.number().optional().describe("Bottom offset value (if any)"),
    additionalStyles: z
      .record(z.string(), z.any())
      .optional()
      .describe("Additional style properties to include"),
  },
  async (input) => {
    const result = fixAbsolutePosition(input);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  }
);

// ─── Tool: fix_text_input ─────────────────────────────────────────

server.tool(
  "fix_text_input",
  "Generates correct RTL-aware TextInput component with all required properties. " +
    "Handles: cursor positioning, writing direction, multiline Android bug, " +
    "mixed Hebrew/English content, and text alignment.",
  {
    multiline: z
      .boolean()
      .optional()
      .describe("Whether the TextInput is multiline (triggers Android cursor fix)"),
    placeholder: z.string().optional().describe("Placeholder text"),
    isFormField: z
      .boolean()
      .optional()
      .describe("Whether this is part of a form"),
    hasNumericContent: z
      .boolean()
      .optional()
      .describe("Whether users might enter numbers (triggers Bidi warning)"),
    hasMixedContent: z
      .boolean()
      .optional()
      .describe(
        "Whether content might mix Hebrew and English (triggers Unicode marker recommendation)"
      ),
  },
  async (input) => {
    const result = fixTextInput(input);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  }
);

// ─── Tool: wrap_mixed_text ────────────────────────────────────────

server.tool(
  "wrap_mixed_text",
  "Handles mixed Hebrew/English/numeric text by injecting Unicode Direction Markers " +
    "and providing correct Text component code. Essential for preventing " +
    "Android's auto-Bidi algorithm from misinterpreting text direction.",
  {
    text: z
      .string()
      .describe(
        "The mixed-language text string or translation key to wrap"
      ),
    isRTLContext: z
      .boolean()
      .describe(
        "Whether the current context is RTL (Hebrew/Arabic) — determines which marker to inject"
      ),
    isTranslationKey: z
      .boolean()
      .optional()
      .describe("If true, treats the text as an i18n translation key rather than literal text"),
  },
  async (input) => {
    const result = wrapMixedText(input);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  }
);

// ─── Tool: validate_component ─────────────────────────────────────

server.tool(
  "validate_component",
  "Scans React Native component source code for ALL RTL violations. " +
    "Checks: physical properties, absolute positioning, text alignment, " +
    "writingDirection, I18nManager misuse, icon mirroring, and more. " +
    "Returns line-by-line issues with exact fixes.",
  {
    code: z.string().describe("The full React Native component source code to validate"),
    componentName: z
      .string()
      .optional()
      .describe("Name of the component (helps detect I18nManager misuse context)"),
  },
  async (input) => {
    const result = validateComponent(input);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  }
);

// ─── Tool: get_directional_icon_wrapper ───────────────────────────

server.tool(
  "get_directional_icon_wrapper",
  "Generates a DirectionalIcon wrapper component that auto-flips " +
    "directional icons (arrows, chevrons, navigation) in RTL mode " +
    "using scaleX transform. Includes a list of known directional icons.",
  {
    iconLibrary: z
      .string()
      .optional()
      .describe(
        "Icon library import path (default: react-native-vector-icons/MaterialIcons)"
      ),
    iconName: z
      .string()
      .optional()
      .describe("Specific icon name to check if it's directional"),
  },
  async (input) => {
    const result = getDirectionalIconWrapper(input);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  }
);

// ─── Tool: get_rtl_rule ───────────────────────────────────────────

server.tool(
  "get_rtl_rule",
  "Query the RTL rules knowledge base by topic. Returns detailed rules, " +
    "explanations in English and Hebrew, and code examples. " +
    "Topics: property_mapping, absolute_positioning, text_input, mixed_content, " +
    "icons, text_alignment, writing_direction, i18n_manager, safe_properties, " +
    "blacklist, flexbox_rtl, flatlist_rtl, scrollview_rtl, unicode_markers, all.",
  {
    topic: z
      .enum([
        "property_mapping",
        "absolute_positioning",
        "text_input",
        "mixed_content",
        "icons",
        "text_alignment",
        "writing_direction",
        "i18n_manager",
        "safe_properties",
        "blacklist",
        "flexbox_rtl",
        "flatlist_rtl",
        "scrollview_rtl",
        "unicode_markers",
        "all",
      ] as const)
      .describe("The RTL topic to query"),
  },
  async ({ topic }) => {
    const result = getRtlRule({ topic: topic as RuleTopic });
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  }
);

// ─── Prompts ──────────────────────────────────────────────────────

// rtl-review-component
server.prompt(
  "rtl-review-component",
  "Review a React Native component for RTL/LTR compliance",
  {
    code: z.string().describe("The React Native component source code to review"),
    componentName: z.string().optional().describe("Name of the component being reviewed"),
  },
  async (args) => {
    const messages = PROMPTS["rtl-review-component"].getMessages(args as Record<string, string>);
    return { messages };
  }
);

// rtl-new-component
server.prompt(
  "rtl-new-component",
  "Generate a new React Native component with full RTL/LTR support",
  {
    description: z.string().describe("Description of the component to create"),
    hasTextInput: z.string().optional().describe("Whether the component includes text input fields (true/false)"),
    hasIcons: z.string().optional().describe("Whether the component includes directional icons (true/false)"),
    hasAbsolutePositioning: z.string().optional().describe("Whether the component requires absolute positioning (true/false)"),
  },
  async (args) => {
    const messages = PROMPTS["rtl-new-component"].getMessages(args as Record<string, string>);
    return { messages };
  }
);

// rtl-migrate-code
server.prompt(
  "rtl-migrate-code",
  "Migrate existing React Native code from physical properties to logical RTL-safe properties",
  {
    code: z.string().describe("The existing code to migrate"),
  },
  async (args) => {
    const messages = PROMPTS["rtl-migrate-code"].getMessages(args as Record<string, string>);
    return { messages };
  }
);

// ─── Start Server ─────────────────────────────────────────────────

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("RTL MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
