import type {
  ComponentSpecification,
  ComponentCategory,
  ComponentLifecycle,
} from '@dso/schemas'

export interface ComponentCatalogFilter {
  category?: ComponentCategory
  namespace?: 'core' | 'extended'
  implementedOnly?: boolean
  query?: string
}

export interface CatalogStats {
  totalSpecifications: number
  coreCount: number
  extendedCount: number
  implementedCount: number
  productionReadyCount: number
  specificationOnlyCount: number
  stagedForNextVersionCount: number
  purgedCount: number
  consolidatedDuplicatesCount: number
}

/**
 * Authoritative Canonical Component Catalog (54 unique specifications: 26 Core, 28 Extended).
 * 29 Production implementations, 25 Staged roadmap contracts.
 * Synchronized with Component Variants & States Catalogue v1.0.
 */
export const CANONICAL_COMPONENTS: ComponentSpecification[] = [
  {
    "id": "core.button",
    "name": "Button",
    "category": "actions",
    "description": "Pure text action button triggering immediate workflows without icon adornments.",
    "variants": [
      "primary",
      "secondary",
      "outline",
      "ghost",
      "danger",
      "focus"
    ],
    "states": [
      "default",
      "hover",
      "pressed",
      "focused",
      "disabled",
      "loading"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "button",
      "action-btn",
      "btn"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 8,
        "paddingRight": 16,
        "paddingBottom": 8,
        "paddingLeft": 16,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "button",
      "ariaAttributes": {
        "aria-disabled": "true",
        "aria-busy": "true"
      },
      "keyboardInteractions": [
        "Enter",
        "Space"
      ],
      "keyboardNavigation": [
        "Enter",
        "Space"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Button() { return <div className=\"ds-button\">Button</div>; }",
      "html": "<div class=\"ds-button\">Button</div>",
      "css": ".ds-button { padding: 8px 16px; }",
      "types": "export interface ButtonProps { className?: string; }"
    }
  },
  {
    "id": "core.iconbutton",
    "name": "IconButton",
    "category": "actions",
    "description": "Interactive action button featuring an icon glyph paired with a text label.",
    "variants": [
      "primary",
      "secondary",
      "outline",
      "ghost",
      "danger",
      "focus"
    ],
    "states": [
      "default",
      "hover",
      "pressed",
      "focused",
      "disabled",
      "loading"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "icon-button",
      "icon-btn"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 8,
        "paddingRight": 8,
        "paddingBottom": 8,
        "paddingLeft": 8,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "button",
      "ariaAttributes": {
        "aria-label": "true",
        "aria-disabled": "true"
      },
      "keyboardInteractions": [
        "Enter",
        "Space"
      ],
      "keyboardNavigation": [
        "Enter",
        "Space"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function IconButton() { return <div className=\"ds-iconbutton\">IconButton</div>; }",
      "html": "<div class=\"ds-iconbutton\">IconButton</div>",
      "css": ".ds-iconbutton { padding: 8px 8px; }",
      "types": "export interface IconButtonProps { className?: string; }"
    }
  },
  {
    "id": "core.buttongroup",
    "name": "ButtonGroup",
    "category": "actions",
    "description": "Group of related action buttons rendered horizontally, vertically, or segmented.",
    "variants": [
      "horizontal",
      "vertical",
      "segmented",
      "attached",
      "spaced"
    ],
    "states": [
      "default",
      "item-hover",
      "item-pressed",
      "item-focused",
      "item-disabled",
      "item-selected"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "button-group",
      "btn-group"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 0,
        "paddingRight": 0,
        "paddingBottom": 0,
        "paddingLeft": 0,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "group",
      "ariaAttributes": {
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "ArrowLeft",
        "ArrowRight"
      ],
      "keyboardNavigation": [
        "ArrowLeft",
        "ArrowRight"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function ButtonGroup() { return <div className=\"ds-buttongroup\">ButtonGroup</div>; }",
      "html": "<div class=\"ds-buttongroup\">ButtonGroup</div>",
      "css": ".ds-buttongroup { padding: 0px 0px; }",
      "types": "export interface ButtonGroupProps { className?: string; }"
    }
  },
  {
    "id": "core.link",
    "name": "Link",
    "category": "actions",
    "description": "Navigation link for internal and external destinations.",
    "variants": [
      "default",
      "underline"
    ],
    "states": [
      "default",
      "hover"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "link",
      "anchor"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 4,
        "paddingRight": 4,
        "paddingBottom": 4,
        "paddingLeft": 4,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "link",
      "ariaAttributes": {
        "aria-current": "true"
      },
      "keyboardInteractions": [
        "Enter"
      ],
      "keyboardNavigation": [
        "Enter"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Link() { return <div className=\"ds-link\">Link</div>; }",
      "html": "<div class=\"ds-link\">Link</div>",
      "css": ".ds-link { padding: 4px 4px; }",
      "types": "export interface LinkProps { className?: string; }"
    }
  },
  {
    "id": "core.input",
    "name": "Input",
    "category": "forms",
    "description": "Single-line text entry field with icon and state support.",
    "variants": [
      "default",
      "filled",
      "underline",
      "focus",
      "error",
      "read-only"
    ],
    "states": [
      "default",
      "hover",
      "focused",
      "disabled",
      "error"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "input",
      "text-input",
      "textfield"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 8,
        "paddingRight": 12,
        "paddingBottom": 8,
        "paddingLeft": 12,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "textbox",
      "ariaAttributes": {
        "aria-invalid": "true",
        "aria-required": "true"
      },
      "keyboardInteractions": [
        "Tab"
      ],
      "keyboardNavigation": [
        "Tab"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Input() { return <div className=\"ds-input\">Input</div>; }",
      "html": "<div class=\"ds-input\">Input</div>",
      "css": ".ds-input { padding: 8px 12px; }",
      "types": "export interface InputProps { className?: string; }"
    }
  },
  {
    "id": "core.textarea",
    "name": "Textarea",
    "category": "forms",
    "description": "Multi-line text entry field for long-form user feedback and comments.",
    "variants": [
      "default",
      "filled",
      "focus",
      "error",
      "read-only"
    ],
    "states": [
      "default"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "textarea",
      "multiline-input"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 8,
        "paddingRight": 12,
        "paddingBottom": 8,
        "paddingLeft": 12,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "textbox",
      "ariaAttributes": {
        "aria-invalid": "true",
        "aria-multiline": "true"
      },
      "keyboardInteractions": [
        "Tab"
      ],
      "keyboardNavigation": [
        "Tab"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Textarea() { return <div className=\"ds-textarea\">Textarea</div>; }",
      "html": "<div class=\"ds-textarea\">Textarea</div>",
      "css": ".ds-textarea { padding: 8px 12px; }",
      "types": "export interface TextareaProps { className?: string; }"
    }
  },
  {
    "id": "core.searchinput",
    "name": "SearchInput",
    "category": "forms",
    "description": "Specialized input field with search icon adornment and clear trigger.",
    "variants": [
      "default",
      "filled",
      "with-shortcut",
      "focus",
      "error",
      "read-only"
    ],
    "states": [
      "default"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "search-input",
      "search-box",
      "search-bar"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 8,
        "paddingRight": 12,
        "paddingBottom": 8,
        "paddingLeft": 12,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "searchbox",
      "ariaAttributes": {
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "Enter",
        "Escape"
      ],
      "keyboardNavigation": [
        "Enter",
        "Escape"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function SearchInput() { return <div className=\"ds-searchinput\">SearchInput</div>; }",
      "html": "<div class=\"ds-searchinput\">SearchInput</div>",
      "css": ".ds-searchinput { padding: 8px 12px; }",
      "types": "export interface SearchInputProps { className?: string; }"
    }
  },
  {
    "id": "core.badge",
    "name": "Badge",
    "category": "feedback",
    "description": "Compact status descriptor displaying metadata, counts, or categorization.",
    "variants": [
      "solid",
      "outline",
      "with-icon",
      "without-icon",
      "hover"
    ],
    "states": [
      "default",
      "hover"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "badge",
      "label",
      "status-tag"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 2,
        "paddingRight": 8,
        "paddingBottom": 2,
        "paddingLeft": 8,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "status",
      "ariaAttributes": {
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "Tab"
      ],
      "keyboardNavigation": [
        "Tab"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Badge() { return <div className=\"ds-badge\">Badge</div>; }",
      "html": "<div class=\"ds-badge\">Badge</div>",
      "css": ".ds-badge { padding: 2px 8px; }",
      "types": "export interface BadgeProps { className?: string; }"
    }
  },
  {
    "id": "core.alert",
    "name": "Alert",
    "category": "feedback",
    "description": "Prominent contextual banner conveying critical system messages.",
    "variants": [
      "success",
      "error",
      "warning",
      "info"
    ],
    "states": [
      "default"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "alert",
      "alert-banner",
      "callout",
      "toast"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 12,
        "paddingRight": 16,
        "paddingBottom": 12,
        "paddingLeft": 16,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "alert",
      "ariaAttributes": {
        "aria-live": "true"
      },
      "keyboardInteractions": [
        "Escape"
      ],
      "keyboardNavigation": [
        "Escape"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Alert() { return <div className=\"ds-alert\">Alert</div>; }",
      "html": "<div class=\"ds-alert\">Alert</div>",
      "css": ".ds-alert { padding: 12px 16px; }",
      "types": "export interface AlertProps { className?: string; }"
    }
  },
  {
    "id": "core.spinner",
    "name": "Spinner",
    "category": "feedback",
    "description": "Animated circular glyph indicating indeterminate background computation.",
    "variants": [
      "small",
      "medium",
      "large"
    ],
    "states": [
      "spinning",
      "reduced-motion"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "spinner",
      "loader",
      "loading-indicator"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 4,
        "paddingRight": 4,
        "paddingBottom": 4,
        "paddingLeft": 4,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "status",
      "ariaAttributes": {
        "aria-live": "true",
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "Tab"
      ],
      "keyboardNavigation": [
        "Tab"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Spinner() { return <div className=\"ds-spinner\">Spinner</div>; }",
      "html": "<div class=\"ds-spinner\">Spinner</div>",
      "css": ".ds-spinner { padding: 4px 4px; }",
      "types": "export interface SpinnerProps { className?: string; }"
    }
  },
  {
    "id": "core.card",
    "name": "Card",
    "category": "surfaces",
    "description": "Structured content container featuring surface elevation variants.",
    "variants": [
      "elevated",
      "filled",
      "outlined"
    ],
    "states": [
      "default",
      "hover",
      "focused",
      "selected",
      "disabled"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "card",
      "surface-card",
      "box"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 16,
        "paddingRight": 16,
        "paddingBottom": 16,
        "paddingLeft": 16,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "region",
      "ariaAttributes": {
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "Enter",
        "Space"
      ],
      "keyboardNavigation": [
        "Enter",
        "Space"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Card() { return <div className=\"ds-card\">Card</div>; }",
      "html": "<div class=\"ds-card\">Card</div>",
      "css": ".ds-card { padding: 16px 16px; }",
      "types": "export interface CardProps { className?: string; }"
    }
  },
  {
    "id": "core.tooltip",
    "name": "Tooltip",
    "category": "overlays",
    "description": "Transient popup displaying informative text on hover or keyboard focus.",
    "variants": [
      "top",
      "bottom",
      "left",
      "right",
      "with-arrow",
      "rich-content"
    ],
    "states": [
      "hidden",
      "visible",
      "focus-triggered"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "tooltip",
      "hint",
      "balloon"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 4,
        "paddingRight": 8,
        "paddingBottom": 4,
        "paddingLeft": 8,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "tooltip",
      "ariaAttributes": {
        "aria-describedby": "true"
      },
      "keyboardInteractions": [
        "Escape"
      ],
      "keyboardNavigation": [
        "Escape"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Tooltip() { return <div className=\"ds-tooltip\">Tooltip</div>; }",
      "html": "<div class=\"ds-tooltip\">Tooltip</div>",
      "css": ".ds-tooltip { padding: 4px 8px; }",
      "types": "export interface TooltipProps { className?: string; }"
    }
  },
  {
    "id": "core.separator",
    "name": "Separator",
    "category": "layout",
    "description": "Structural visual divider between layout sections.",
    "variants": [
      "horizontal",
      "vertical",
      "solid",
      "dashed",
      "with-label"
    ],
    "states": [
      "default"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "separator",
      "divider",
      "hr"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 0,
        "paddingRight": 0,
        "paddingBottom": 0,
        "paddingLeft": 0,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "separator",
      "ariaAttributes": {
        "aria-orientation": "true"
      },
      "keyboardInteractions": [
        "Tab"
      ],
      "keyboardNavigation": [
        "Tab"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Separator() { return <div className=\"ds-separator\">Separator</div>; }",
      "html": "<div class=\"ds-separator\">Separator</div>",
      "css": ".ds-separator { padding: 0px 0px; }",
      "types": "export interface SeparatorProps { className?: string; }"
    }
  },
  {
    "id": "core.avatar",
    "name": "Avatar",
    "category": "data",
    "description": "Circular or rounded graphic representation of a user profile.",
    "variants": [
      "image",
      "initials",
      "icon",
      "placeholder",
      "avatar-group",
      "with-status-indicator"
    ],
    "states": [
      "loaded",
      "fallback",
      "loading",
      "online",
      "offline"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "avatar",
      "profile-pic",
      "user-image"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 0,
        "paddingRight": 0,
        "paddingBottom": 0,
        "paddingLeft": 0,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "img",
      "ariaAttributes": {
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "Tab"
      ],
      "keyboardNavigation": [
        "Tab"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Avatar() { return <div className=\"ds-avatar\">Avatar</div>; }",
      "html": "<div class=\"ds-avatar\">Avatar</div>",
      "css": ".ds-avatar { padding: 0px 0px; }",
      "types": "export interface AvatarProps { className?: string; }"
    }
  },
  {
    "id": "core.chartcontainer",
    "name": "ChartContainer",
    "category": "data",
    "description": "Responsive canvas enclosure managing aspect ratios and legends for data charts.",
    "variants": [
      "line-chart",
      "bar-chart",
      "area-chart",
      "pie-donut-chart",
      "mixed-chart",
      "compact-chart"
    ],
    "states": [
      "loaded",
      "loading",
      "empty",
      "error",
      "interactive-hovered-data-point"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "chart-container",
      "chart-wrapper"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 16,
        "paddingRight": 16,
        "paddingBottom": 16,
        "paddingLeft": 16,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "region",
      "ariaAttributes": {
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "Tab"
      ],
      "keyboardNavigation": [
        "Tab"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function ChartContainer() { return <div className=\"ds-chartcontainer\">ChartContainer</div>; }",
      "html": "<div class=\"ds-chartcontainer\">ChartContainer</div>",
      "css": ".ds-chartcontainer { padding: 16px 16px; }",
      "types": "export interface ChartContainerProps { className?: string; }"
    }
  },
  {
    "id": "core.tabs",
    "name": "Tabs",
    "category": "navigation",
    "description": "Segmented navigation control alternating between layered views within a single context.",
    "variants": [
      "underline",
      "enclosed",
      "pills",
      "vertical",
      "icon-label"
    ],
    "states": [
      "default",
      "active",
      "hover",
      "focused",
      "disabled"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "tabs",
      "tab-bar",
      "tab-list"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 8,
        "paddingRight": 16,
        "paddingBottom": 8,
        "paddingLeft": 16,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "tablist",
      "ariaAttributes": {
        "aria-selected": "true"
      },
      "keyboardInteractions": [
        "ArrowLeft",
        "ArrowRight"
      ],
      "keyboardNavigation": [
        "ArrowLeft",
        "ArrowRight"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Tabs() { return <div className=\"ds-tabs\">Tabs</div>; }",
      "html": "<div class=\"ds-tabs\">Tabs</div>",
      "css": ".ds-tabs { padding: 8px 16px; }",
      "types": "export interface TabsProps { className?: string; }"
    }
  },
  {
    "id": "core.breadcrumb",
    "name": "Breadcrumb",
    "category": "navigation",
    "description": "Linear navigational pathway illustrating hierarchy and parental relationships.",
    "variants": [
      "default",
      "with-icons",
      "compact",
      "collapsed",
      "with-dropdown"
    ],
    "states": [
      "default",
      "hover",
      "focused",
      "current-page"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "breadcrumb",
      "path-trail",
      "crumbs"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 4,
        "paddingRight": 4,
        "paddingBottom": 4,
        "paddingLeft": 4,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "navigation",
      "ariaAttributes": {
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "Enter"
      ],
      "keyboardNavigation": [
        "Enter"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Breadcrumb() { return <div className=\"ds-breadcrumb\">Breadcrumb</div>; }",
      "html": "<div class=\"ds-breadcrumb\">Breadcrumb</div>",
      "css": ".ds-breadcrumb { padding: 4px 4px; }",
      "types": "export interface BreadcrumbProps { className?: string; }"
    }
  },
  {
    "id": "core.sidebar",
    "name": "Sidebar",
    "category": "navigation",
    "description": "Vertical layout column housing primary navigation links and user account controls.",
    "variants": [
      "expanded",
      "collapsed",
      "icon-only",
      "with-groups",
      "with-nested-navigation",
      "with-footer"
    ],
    "states": [
      "expanded",
      "collapsed",
      "item-active",
      "item-hover",
      "item-focused",
      "item-disabled"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "sidebar",
      "nav-drawer",
      "aside"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 16,
        "paddingRight": 16,
        "paddingBottom": 16,
        "paddingLeft": 16,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "navigation",
      "ariaAttributes": {
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "Tab"
      ],
      "keyboardNavigation": [
        "Tab"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Sidebar() { return <div className=\"ds-sidebar\">Sidebar</div>; }",
      "html": "<div class=\"ds-sidebar\">Sidebar</div>",
      "css": ".ds-sidebar { padding: 16px 16px; }",
      "types": "export interface SidebarProps { className?: string; }"
    }
  },
  {
    "id": "core.navbar",
    "name": "Navbar",
    "category": "navigation",
    "description": "Horizontal masthead presenting branding, top-level links, and search trigger.",
    "variants": [
      "default",
      "with-logo",
      "with-search",
      "with-actions",
      "transparent",
      "sticky"
    ],
    "states": [
      "default",
      "scrolled",
      "menu-open",
      "search-open",
      "mobile-expanded"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "navbar",
      "header",
      "top-nav"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 12,
        "paddingRight": 24,
        "paddingBottom": 12,
        "paddingLeft": 24,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "navigation",
      "ariaAttributes": {
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "Tab"
      ],
      "keyboardNavigation": [
        "Tab"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Navbar() { return <div className=\"ds-navbar\">Navbar</div>; }",
      "html": "<div class=\"ds-navbar\">Navbar</div>",
      "css": ".ds-navbar { padding: 12px 24px; }",
      "types": "export interface NavbarProps { className?: string; }"
    }
  },
  {
    "id": "core.dropdownmenu",
    "name": "DropdownMenu",
    "category": "navigation",
    "description": "Contextual disclosure overlay listing hierarchical actions and navigation destinations.",
    "variants": [
      "default",
      "with-icons",
      "with-separators",
      "with-descriptions",
      "nested",
      "destructive-actions"
    ],
    "states": [
      "closed",
      "open",
      "item-hover",
      "item-focused",
      "item-disabled",
      "submenu-open"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "dropdown-menu",
      "menu-popover"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 4,
        "paddingRight": 4,
        "paddingBottom": 4,
        "paddingLeft": 4,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "menu",
      "ariaAttributes": {
        "aria-haspopup": "true",
        "aria-expanded": "true"
      },
      "keyboardInteractions": [
        "ArrowDown",
        "ArrowUp",
        "Escape"
      ],
      "keyboardNavigation": [
        "ArrowDown",
        "ArrowUp",
        "Escape"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function DropdownMenu() { return <div className=\"ds-dropdownmenu\">DropdownMenu</div>; }",
      "html": "<div class=\"ds-dropdownmenu\">DropdownMenu</div>",
      "css": ".ds-dropdownmenu { padding: 4px 4px; }",
      "types": "export interface DropdownMenuProps { className?: string; }"
    }
  },
  {
    "id": "core.commandpalette",
    "name": "CommandPalette",
    "category": "navigation",
    "description": "Modal command prompt offering fuzzy-search execution of system-wide workflows.",
    "variants": [
      "default",
      "with-categories",
      "with-recent-commands",
      "with-keyboard-shortcuts",
      "with-descriptions"
    ],
    "states": [
      "closed",
      "open",
      "searching",
      "results-available",
      "no-results",
      "command-executing"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "command-palette",
      "cmd-k",
      "spotlight"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 16,
        "paddingRight": 16,
        "paddingBottom": 16,
        "paddingLeft": 16,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "combobox",
      "ariaAttributes": {
        "aria-autocomplete": "true"
      },
      "keyboardInteractions": [
        "ArrowDown",
        "ArrowUp",
        "Enter",
        "Escape"
      ],
      "keyboardNavigation": [
        "ArrowDown",
        "ArrowUp",
        "Enter",
        "Escape"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function CommandPalette() { return <div className=\"ds-commandpalette\">CommandPalette</div>; }",
      "html": "<div class=\"ds-commandpalette\">CommandPalette</div>",
      "css": ".ds-commandpalette { padding: 16px 16px; }",
      "types": "export interface CommandPaletteProps { className?: string; }"
    }
  },
  {
    "id": "core.scrollarea",
    "name": "ScrollArea",
    "category": "layout",
    "description": "Custom scrollable container providing unified scrollbar styling across platforms.",
    "variants": [
      "vertical",
      "horizontal",
      "both-directions",
      "hidden-scrollbar",
      "custom-scrollbar"
    ],
    "states": [
      "idle",
      "scrolling",
      "at-start",
      "at-end"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "scroll-area",
      "scroll-container"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 0,
        "paddingRight": 0,
        "paddingBottom": 0,
        "paddingLeft": 0,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "region",
      "ariaAttributes": {
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "ArrowDown",
        "ArrowUp",
        "PageDown",
        "PageUp"
      ],
      "keyboardNavigation": [
        "ArrowDown",
        "ArrowUp",
        "PageDown",
        "PageUp"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function ScrollArea() { return <div className=\"ds-scrollarea\">ScrollArea</div>; }",
      "html": "<div class=\"ds-scrollarea\">ScrollArea</div>",
      "css": ".ds-scrollarea { padding: 0px 0px; }",
      "types": "export interface ScrollAreaProps { className?: string; }"
    }
  },
  {
    "id": "core.codeblock",
    "name": "CodeBlock",
    "category": "advanced",
    "description": "Monospace code presentation container with syntax highlighting and line indicators.",
    "variants": [
      "default",
      "with-line-numbers",
      "with-header",
      "with-language-label",
      "terminal",
      "diff"
    ],
    "states": [
      "default",
      "loading",
      "copied",
      "expanded",
      "error"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "code-block",
      "syntax-highlighter"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 16,
        "paddingRight": 16,
        "paddingBottom": 16,
        "paddingLeft": 16,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "region",
      "ariaAttributes": {
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "Tab"
      ],
      "keyboardNavigation": [
        "Tab"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function CodeBlock() { return <div className=\"ds-codeblock\">CodeBlock</div>; }",
      "html": "<div class=\"ds-codeblock\">CodeBlock</div>",
      "css": ".ds-codeblock { padding: 16px 16px; }",
      "types": "export interface CodeBlockProps { className?: string; }"
    }
  },
  {
    "id": "core.commandshortcut",
    "name": "CommandShortcut",
    "category": "advanced",
    "description": "Inline badge glyph portraying keyboard shortcut key combinations.",
    "variants": [
      "single-key",
      "key-combination",
      "platform-specific",
      "inline",
      "compact"
    ],
    "states": [
      "default",
      "active-pressed",
      "disabled"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "command-shortcut",
      "kbd",
      "hotkey"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 2,
        "paddingRight": 4,
        "paddingBottom": 2,
        "paddingLeft": 4,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "presentation",
      "ariaAttributes": {},
      "keyboardInteractions": [
        "Tab"
      ],
      "keyboardNavigation": [
        "Tab"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function CommandShortcut() { return <div className=\"ds-commandshortcut\">CommandShortcut</div>; }",
      "html": "<div class=\"ds-commandshortcut\">CommandShortcut</div>",
      "css": ".ds-commandshortcut { padding: 2px 4px; }",
      "types": "export interface CommandShortcutProps { className?: string; }"
    }
  },
  {
    "id": "core.copybutton",
    "name": "CopyButton",
    "category": "actions",
    "description": "Action icon button copying associated text content to system clipboard with success feedback.",
    "variants": [
      "icon-only",
      "text-only",
      "icon-text",
      "subtle",
      "outline"
    ],
    "states": [
      "default",
      "hover",
      "focused",
      "copying",
      "copied",
      "error"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "copy-button",
      "clipboard-btn"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 6,
        "paddingRight": 6,
        "paddingBottom": 6,
        "paddingLeft": 6,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "button",
      "ariaAttributes": {
        "aria-label": "true",
        "aria-live": "true"
      },
      "keyboardInteractions": [
        "Enter",
        "Space"
      ],
      "keyboardNavigation": [
        "Enter",
        "Space"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function CopyButton() { return <div className=\"ds-copybutton\">CopyButton</div>; }",
      "html": "<div class=\"ds-copybutton\">CopyButton</div>",
      "css": ".ds-copybutton { padding: 6px 6px; }",
      "types": "export interface CopyButtonProps { className?: string; }"
    }
  },
  {
    "id": "core.taginput",
    "name": "TagInput",
    "category": "forms",
    "description": "Tokenized text entry permitting entry, chip creation, and deletion of multiple keywords.",
    "variants": [
      "default",
      "with-suggestions",
      "compact",
      "with-leading-icon",
      "chip-based"
    ],
    "states": [
      "empty",
      "focused",
      "typing",
      "tag-added",
      "validation-error",
      "disabled"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "core",
    "aliases": [
      "tag-input",
      "chip-input",
      "tags-field"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 6,
        "paddingRight": 8,
        "paddingBottom": 6,
        "paddingLeft": 8,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "textbox",
      "ariaAttributes": {
        "aria-describedby": "true"
      },
      "keyboardInteractions": [
        "Enter",
        "Backspace",
        "Comma"
      ],
      "keyboardNavigation": [
        "Enter",
        "Backspace",
        "Comma"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function TagInput() { return <div className=\"ds-taginput\">TagInput</div>; }",
      "html": "<div class=\"ds-taginput\">TagInput</div>",
      "css": ".ds-taginput { padding: 6px 8px; }",
      "types": "export interface TagInputProps { className?: string; }"
    }
  },
  {
    "id": "extended.select",
    "name": "Select",
    "category": "selection",
    "description": "Accessible dropdown picker allowing selection from curated option sets.",
    "variants": [
      "default",
      "grouped",
      "with-icon"
    ],
    "states": [
      "closed",
      "open",
      "focused",
      "selected",
      "error",
      "disabled"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "select",
      "dropdown-select",
      "picker"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 8,
        "paddingRight": 12,
        "paddingBottom": 8,
        "paddingLeft": 12,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "combobox",
      "ariaAttributes": {
        "aria-expanded": "true",
        "aria-haspopup": "true"
      },
      "keyboardInteractions": [
        "ArrowDown",
        "ArrowUp",
        "Enter",
        "Escape"
      ],
      "keyboardNavigation": [
        "ArrowDown",
        "ArrowUp",
        "Enter",
        "Escape"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Select() { return <div className=\"ds-select\">Select</div>; }",
      "html": "<div class=\"ds-select\">Select</div>",
      "css": ".ds-select { padding: 8px 12px; }",
      "types": "export interface SelectProps { className?: string; }"
    }
  },
  {
    "id": "extended.numberinput",
    "name": "NumberInput",
    "category": "forms",
    "description": "Specialized numerical entry control with integrated increment and decrement steppers.",
    "variants": [
      "default",
      "with-steppers",
      "compact",
      "with-unit",
      "without-steppers"
    ],
    "states": [
      "empty",
      "focused",
      "value-entered",
      "minimum-maximum-reached",
      "error",
      "disabled"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "number-input",
      "numeric-input",
      "stepper-input"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 8,
        "paddingRight": 12,
        "paddingBottom": 8,
        "paddingLeft": 12,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "spinbutton",
      "ariaAttributes": {
        "aria-valuenow": "true",
        "aria-valuemin": "true",
        "aria-valuemax": "true"
      },
      "keyboardInteractions": [
        "ArrowUp",
        "ArrowDown"
      ],
      "keyboardNavigation": [
        "ArrowUp",
        "ArrowDown"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function NumberInput() { return <div className=\"ds-numberinput\">NumberInput</div>; }",
      "html": "<div class=\"ds-numberinput\">NumberInput</div>",
      "css": ".ds-numberinput { padding: 8px 12px; }",
      "types": "export interface NumberInputProps { className?: string; }"
    }
  },
  {
    "id": "extended.skeleton",
    "name": "Skeleton",
    "category": "feedback",
    "description": "Subtle placeholder wireframe mirroring component geometry during content fetch.",
    "variants": [
      "text",
      "circle",
      "rectangle",
      "card",
      "avatar",
      "list"
    ],
    "states": [
      "loading",
      "loaded-replaced"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "skeleton",
      "loading-placeholder"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 0,
        "paddingRight": 0,
        "paddingBottom": 0,
        "paddingLeft": 0,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "status",
      "ariaAttributes": {
        "aria-busy": "true",
        "aria-live": "true"
      },
      "keyboardInteractions": [
        "Tab"
      ],
      "keyboardNavigation": [
        "Tab"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Skeleton() { return <div className=\"ds-skeleton\">Skeleton</div>; }",
      "html": "<div class=\"ds-skeleton\">Skeleton</div>",
      "css": ".ds-skeleton { padding: 0px 0px; }",
      "types": "export interface SkeletonProps { className?: string; }"
    }
  },
  {
    "id": "extended.checkbox",
    "name": "Checkbox",
    "category": "selection",
    "description": "Square binary selection box toggling boolean parameters.",
    "variants": [
      "default",
      "checked"
    ],
    "states": [
      "unchecked",
      "checked",
      "indeterminate",
      "focused",
      "disabled",
      "error"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "checkbox",
      "check",
      "tick-box"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 2,
        "paddingRight": 2,
        "paddingBottom": 2,
        "paddingLeft": 2,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "checkbox",
      "ariaAttributes": {
        "aria-checked": "true"
      },
      "keyboardInteractions": [
        "Space"
      ],
      "keyboardNavigation": [
        "Space"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Checkbox() { return <div className=\"ds-checkbox\">Checkbox</div>; }",
      "html": "<div class=\"ds-checkbox\">Checkbox</div>",
      "css": ".ds-checkbox { padding: 2px 2px; }",
      "types": "export interface CheckboxProps { className?: string; }"
    }
  },
  {
    "id": "extended.radiogroup",
    "name": "RadioGroup",
    "category": "selection",
    "description": "Mutually exclusive set of circular selectors where picking one deselects others.",
    "variants": [
      "default",
      "selected"
    ],
    "states": [
      "unselected",
      "selected",
      "focused",
      "disabled",
      "error"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "radio-group",
      "radio-buttons"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 2,
        "paddingRight": 2,
        "paddingBottom": 2,
        "paddingLeft": 2,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "radiogroup",
      "ariaAttributes": {
        "aria-checked": "true"
      },
      "keyboardInteractions": [
        "ArrowDown",
        "ArrowUp",
        "ArrowRight",
        "ArrowLeft"
      ],
      "keyboardNavigation": [
        "ArrowDown",
        "ArrowUp",
        "ArrowRight",
        "ArrowLeft"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function RadioGroup() { return <div className=\"ds-radiogroup\">RadioGroup</div>; }",
      "html": "<div class=\"ds-radiogroup\">RadioGroup</div>",
      "css": ".ds-radiogroup { padding: 2px 2px; }",
      "types": "export interface RadioGroupProps { className?: string; }"
    }
  },
  {
    "id": "extended.switch",
    "name": "Switch",
    "category": "selection",
    "description": "Sliding toggle representing immediate on/off configuration state.",
    "variants": [
      "disabled",
      "enabled"
    ],
    "states": [
      "off",
      "on",
      "focused",
      "disabled",
      "loading"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "switch",
      "toggle",
      "toggle-switch"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 2,
        "paddingRight": 2,
        "paddingBottom": 2,
        "paddingLeft": 2,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "switch",
      "ariaAttributes": {
        "aria-checked": "true"
      },
      "keyboardInteractions": [
        "Space",
        "Enter"
      ],
      "keyboardNavigation": [
        "Space",
        "Enter"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Switch() { return <div className=\"ds-switch\">Switch</div>; }",
      "html": "<div class=\"ds-switch\">Switch</div>",
      "css": ".ds-switch { padding: 2px 2px; }",
      "types": "export interface SwitchProps { className?: string; }"
    }
  },
  {
    "id": "extended.slider",
    "name": "Slider",
    "category": "selection",
    "description": "Continuous or stepped track enabling scalar value selection along a range.",
    "variants": [
      "single-value",
      "range",
      "with-min-max-labels",
      "with-value-label",
      "with-steps"
    ],
    "states": [
      "default",
      "hover",
      "focused",
      "dragging",
      "disabled"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "slider",
      "range-input"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 6,
        "paddingRight": 0,
        "paddingBottom": 6,
        "paddingLeft": 0,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "slider",
      "ariaAttributes": {
        "aria-valuenow": "true",
        "aria-valuemin": "true",
        "aria-valuemax": "true"
      },
      "keyboardInteractions": [
        "ArrowRight",
        "ArrowLeft",
        "ArrowUp",
        "ArrowDown"
      ],
      "keyboardNavigation": [
        "ArrowRight",
        "ArrowLeft",
        "ArrowUp",
        "ArrowDown"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Slider() { return <div className=\"ds-slider\">Slider</div>; }",
      "html": "<div class=\"ds-slider\">Slider</div>",
      "css": ".ds-slider { padding: 6px 0px; }",
      "types": "export interface SliderProps { className?: string; }"
    }
  },
  {
    "id": "extended.passwordinput",
    "name": "PasswordInput",
    "category": "forms",
    "description": "Masked string entry field incorporating eye icon toggle for cleartext inspection.",
    "variants": [
      "default",
      "with-visibility-toggle",
      "with-strength-indicator",
      "with-requirements",
      "compact"
    ],
    "states": [
      "empty",
      "focused",
      "hidden-password",
      "visible-password",
      "error",
      "disabled"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "password-input",
      "secret-input"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 8,
        "paddingRight": 12,
        "paddingBottom": 8,
        "paddingLeft": 12,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "textbox",
      "ariaAttributes": {
        "aria-invalid": "true"
      },
      "keyboardInteractions": [
        "Tab"
      ],
      "keyboardNavigation": [
        "Tab"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function PasswordInput() { return <div className=\"ds-passwordinput\">PasswordInput</div>; }",
      "html": "<div class=\"ds-passwordinput\">PasswordInput</div>",
      "css": ".ds-passwordinput { padding: 8px 12px; }",
      "types": "export interface PasswordInputProps { className?: string; }"
    }
  },
  {
    "id": "extended.fileupload",
    "name": "FileUpload",
    "category": "forms",
    "description": "Drag-and-drop file staging zone supporting browser file system selection.",
    "variants": [
      "dropzone",
      "button-trigger",
      "compact",
      "single-file",
      "multiple-files"
    ],
    "states": [
      "empty",
      "drag-over",
      "uploading",
      "uploaded",
      "error",
      "disabled"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "file-upload",
      "dropzone"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 24,
        "paddingRight": 24,
        "paddingBottom": 24,
        "paddingLeft": 24,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "region",
      "ariaAttributes": {
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "Enter",
        "Space"
      ],
      "keyboardNavigation": [
        "Enter",
        "Space"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function FileUpload() { return <div className=\"ds-fileupload\">FileUpload</div>; }",
      "html": "<div class=\"ds-fileupload\">FileUpload</div>",
      "css": ".ds-fileupload { padding: 24px 24px; }",
      "types": "export interface FileUploadProps { className?: string; }"
    }
  },
  {
    "id": "extended.multiselect",
    "name": "MultiSelect",
    "category": "forms",
    "description": "Advanced dropdown accepting multi-tag query filtration and mass selection.",
    "variants": [
      "default",
      "with-search",
      "chip-based",
      "grouped-options",
      "compact"
    ],
    "states": [
      "empty",
      "open",
      "selected",
      "maximum-selections-reached",
      "error",
      "disabled"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "multi-select",
      "multiple-picker"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 6,
        "paddingRight": 8,
        "paddingBottom": 6,
        "paddingLeft": 8,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "combobox",
      "ariaAttributes": {
        "aria-expanded": "true"
      },
      "keyboardInteractions": [
        "ArrowDown",
        "ArrowUp",
        "Enter"
      ],
      "keyboardNavigation": [
        "ArrowDown",
        "ArrowUp",
        "Enter"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function MultiSelect() { return <div className=\"ds-multiselect\">MultiSelect</div>; }",
      "html": "<div class=\"ds-multiselect\">MultiSelect</div>",
      "css": ".ds-multiselect { padding: 6px 8px; }",
      "types": "export interface MultiSelectProps { className?: string; }"
    }
  },
  {
    "id": "extended.combobox",
    "name": "Combobox",
    "category": "forms",
    "description": "Integrated search input and select picker filtering suggestions dynamically.",
    "variants": [
      "default",
      "searchable",
      "async",
      "creatable",
      "grouped-options"
    ],
    "states": [
      "empty",
      "focused",
      "open",
      "option-selected",
      "no-results",
      "loading"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "combobox",
      "autocomplete"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 8,
        "paddingRight": 12,
        "paddingBottom": 8,
        "paddingLeft": 12,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "combobox",
      "ariaAttributes": {
        "aria-expanded": "true",
        "aria-autocomplete": "true"
      },
      "keyboardInteractions": [
        "ArrowDown",
        "ArrowUp",
        "Enter",
        "Escape"
      ],
      "keyboardNavigation": [
        "ArrowDown",
        "ArrowUp",
        "Enter",
        "Escape"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Combobox() { return <div className=\"ds-combobox\">Combobox</div>; }",
      "html": "<div class=\"ds-combobox\">Combobox</div>",
      "css": ".ds-combobox { padding: 8px 12px; }",
      "types": "export interface ComboboxProps { className?: string; }"
    }
  },
  {
    "id": "extended.segmentedcontrol",
    "name": "SegmentedControl",
    "category": "forms",
    "description": "Pill-style grouped toggle buttons selecting mutually exclusive view states.",
    "variants": [
      "both",
      "label",
      "icons"
    ],
    "states": [
      "default",
      "selected",
      "hover",
      "focused",
      "disabled"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "segmented-control",
      "tab-pills"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 4,
        "paddingRight": 4,
        "paddingBottom": 4,
        "paddingLeft": 4,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "radiogroup",
      "ariaAttributes": {
        "aria-checked": "true"
      },
      "keyboardInteractions": [
        "ArrowRight",
        "ArrowLeft"
      ],
      "keyboardNavigation": [
        "ArrowRight",
        "ArrowLeft"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function SegmentedControl() { return <div className=\"ds-segmentedcontrol\">SegmentedControl</div>; }",
      "html": "<div class=\"ds-segmentedcontrol\">SegmentedControl</div>",
      "css": ".ds-segmentedcontrol { padding: 4px 4px; }",
      "types": "export interface SegmentedControlProps { className?: string; }"
    }
  },
  {
    "id": "extended.progress",
    "name": "Progress",
    "category": "feedback",
    "description": "Visual status bar quantifying completion percentage of multi-step processes.",
    "variants": [
      "linear",
      "circular"
    ],
    "states": [
      "default"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "progress",
      "progress-bar"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 0,
        "paddingRight": 0,
        "paddingBottom": 0,
        "paddingLeft": 0,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "progressbar",
      "ariaAttributes": {
        "aria-valuenow": "true",
        "aria-valuemin": "true",
        "aria-valuemax": "true"
      },
      "keyboardInteractions": [
        "Tab"
      ],
      "keyboardNavigation": [
        "Tab"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Progress() { return <div className=\"ds-progress\">Progress</div>; }",
      "html": "<div class=\"ds-progress\">Progress</div>",
      "css": ".ds-progress { padding: 0px 0px; }",
      "types": "export interface ProgressProps { className?: string; }"
    }
  },
  {
    "id": "extended.dialog",
    "name": "Dialog",
    "category": "overlays",
    "description": "Accessible modal dialog interrupting user workflows for critical decisions.",
    "variants": [
      "small",
      "medium",
      "large",
      "full-screen",
      "form-dialog"
    ],
    "states": [
      "closed",
      "opening",
      "open",
      "closing",
      "submitting",
      "error"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "dialog",
      "modal"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 24,
        "paddingRight": 24,
        "paddingBottom": 24,
        "paddingLeft": 24,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "dialog",
      "ariaAttributes": {
        "aria-modal": "true",
        "aria-labelledby": "true"
      },
      "keyboardInteractions": [
        "Escape"
      ],
      "keyboardNavigation": [
        "Escape"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Dialog() { return <div className=\"ds-dialog\">Dialog</div>; }",
      "html": "<div class=\"ds-dialog\">Dialog</div>",
      "css": ".ds-dialog { padding: 24px 24px; }",
      "types": "export interface DialogProps { className?: string; }"
    }
  },
  {
    "id": "extended.drawer",
    "name": "Drawer",
    "category": "overlays",
    "description": "Edge-anchored sheet sliding out over page contents for detailed inspection.",
    "variants": [
      "left",
      "right",
      "top",
      "bottom",
      "full-height"
    ],
    "states": [
      "closed",
      "opening",
      "open",
      "closing",
      "dragging"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "drawer",
      "sheet",
      "slide-over"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 24,
        "paddingRight": 24,
        "paddingBottom": 24,
        "paddingLeft": 24,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "dialog",
      "ariaAttributes": {
        "aria-modal": "true"
      },
      "keyboardInteractions": [
        "Escape"
      ],
      "keyboardNavigation": [
        "Escape"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Drawer() { return <div className=\"ds-drawer\">Drawer</div>; }",
      "html": "<div class=\"ds-drawer\">Drawer</div>",
      "css": ".ds-drawer { padding: 24px 24px; }",
      "types": "export interface DrawerProps { className?: string; }"
    }
  },
  {
    "id": "extended.popover",
    "name": "Popover",
    "category": "overlays",
    "description": "Floating anchor-bound panel delivering contextual information or lightweight forms.",
    "variants": [
      "default",
      "with-header",
      "with-footer",
      "rich-content",
      "interactive-form"
    ],
    "states": [
      "closed",
      "opening",
      "open",
      "closing",
      "focused"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "popover",
      "floating-panel"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 12,
        "paddingRight": 12,
        "paddingBottom": 12,
        "paddingLeft": 12,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "dialog",
      "ariaAttributes": {
        "aria-expanded": "true"
      },
      "keyboardInteractions": [
        "Escape"
      ],
      "keyboardNavigation": [
        "Escape"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Popover() { return <div className=\"ds-popover\">Popover</div>; }",
      "html": "<div class=\"ds-popover\">Popover</div>",
      "css": ".ds-popover { padding: 12px 12px; }",
      "types": "export interface PopoverProps { className?: string; }"
    }
  },
  {
    "id": "extended.alertdialog",
    "name": "AlertDialog",
    "category": "overlays",
    "description": "High-severity confirmation modal halting workflows until acknowledged or canceled.",
    "variants": [
      "confirmation",
      "destructive-confirmation",
      "information",
      "warning",
      "custom-actions"
    ],
    "states": [
      "closed",
      "open",
      "confirming",
      "confirmed",
      "cancelled",
      "error"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "alert-dialog",
      "confirm-modal"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 20,
        "paddingRight": 20,
        "paddingBottom": 20,
        "paddingLeft": 20,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "alertdialog",
      "ariaAttributes": {
        "aria-modal": "true"
      },
      "keyboardInteractions": [
        "Escape"
      ],
      "keyboardNavigation": [
        "Escape"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function AlertDialog() { return <div className=\"ds-alertdialog\">AlertDialog</div>; }",
      "html": "<div class=\"ds-alertdialog\">AlertDialog</div>",
      "css": ".ds-alertdialog { padding: 20px 20px; }",
      "types": "export interface AlertDialogProps { className?: string; }"
    }
  },
  {
    "id": "extended.pagination",
    "name": "Pagination",
    "category": "navigation",
    "description": "Sequential page navigation controls for large tabular or card datasets.",
    "variants": [
      "numbered",
      "previous-next",
      "compact",
      "with-page-size",
      "cursor-based"
    ],
    "states": [
      "default",
      "first-page",
      "middle-page",
      "last-page",
      "loading",
      "disabled"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "pagination",
      "pager"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 8,
        "paddingRight": 12,
        "paddingBottom": 8,
        "paddingLeft": 12,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "navigation",
      "ariaAttributes": {
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "ArrowLeft",
        "ArrowRight"
      ],
      "keyboardNavigation": [
        "ArrowLeft",
        "ArrowRight"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Pagination() { return <div className=\"ds-pagination\">Pagination</div>; }",
      "html": "<div class=\"ds-pagination\">Pagination</div>",
      "css": ".ds-pagination { padding: 8px 12px; }",
      "types": "export interface PaginationProps { className?: string; }"
    }
  },
  {
    "id": "extended.accordion",
    "name": "Accordion",
    "category": "surfaces",
    "description": "Vertically stacked disclosure panels expanding and collapsing content sections.",
    "variants": [
      "single-expand",
      "multiple-expand",
      "bordered",
      "separated",
      "flush"
    ],
    "states": [
      "collapsed",
      "expanded",
      "hover",
      "focused",
      "disabled"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "accordion",
      "collapse"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 12,
        "paddingRight": 16,
        "paddingBottom": 12,
        "paddingLeft": 16,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "region",
      "ariaAttributes": {
        "aria-expanded": "true"
      },
      "keyboardInteractions": [
        "ArrowDown",
        "ArrowUp",
        "Enter"
      ],
      "keyboardNavigation": [
        "ArrowDown",
        "ArrowUp",
        "Enter"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Accordion() { return <div className=\"ds-accordion\">Accordion</div>; }",
      "html": "<div class=\"ds-accordion\">Accordion</div>",
      "css": ".ds-accordion { padding: 12px 16px; }",
      "types": "export interface AccordionProps { className?: string; }"
    }
  },
  {
    "id": "extended.table",
    "name": "Table",
    "category": "data",
    "description": "Structured tabular grid visualizing relational data records in columns and rows.",
    "variants": [
      "basic",
      "striped",
      "bordered",
      "compact",
      "with-selection",
      "with-expandable-rows"
    ],
    "states": [
      "default",
      "row-hover",
      "row-selected",
      "loading",
      "empty",
      "error"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "table",
      "data-grid"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 8,
        "paddingRight": 12,
        "paddingBottom": 8,
        "paddingLeft": 12,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "table",
      "ariaAttributes": {
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown"
      ],
      "keyboardNavigation": [
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Table() { return <div className=\"ds-table\">Table</div>; }",
      "html": "<div class=\"ds-table\">Table</div>",
      "css": ".ds-table { padding: 8px 12px; }",
      "types": "export interface TableProps { className?: string; }"
    }
  },
  {
    "id": "extended.tag",
    "name": "Tag",
    "category": "data",
    "description": "Read-only contextual keyword chip identifying categories, genres, or taxonomy.",
    "variants": [
      "assist",
      "filter",
      "input",
      "suggestion"
    ],
    "states": [
      "default",
      "hover",
      "focused",
      "disabled"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "tag",
      "taxonomy-pill"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 2,
        "paddingRight": 6,
        "paddingBottom": 2,
        "paddingLeft": 6,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "status",
      "ariaAttributes": {},
      "keyboardInteractions": [
        "Tab"
      ],
      "keyboardNavigation": [
        "Tab"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Tag() { return <div className=\"ds-tag\">Tag</div>; }",
      "html": "<div class=\"ds-tag\">Tag</div>",
      "css": ".ds-tag { padding: 2px 6px; }",
      "types": "export interface TagProps { className?: string; }"
    }
  },
  {
    "id": "extended.chip",
    "name": "Chip",
    "category": "data",
    "description": "Interactive compact token supporting selection, removal, or toggle behaviors.",
    "variants": [
      "assist",
      "filter",
      "input",
      "suggestion"
    ],
    "states": [
      "default",
      "hover",
      "focused",
      "disabled"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "chip",
      "interactive-pill"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 4,
        "paddingRight": 8,
        "paddingBottom": 4,
        "paddingLeft": 8,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "button",
      "ariaAttributes": {
        "aria-pressed": "true"
      },
      "keyboardInteractions": [
        "Enter",
        "Space",
        "Backspace"
      ],
      "keyboardNavigation": [
        "Enter",
        "Space",
        "Backspace"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Chip() { return <div className=\"ds-chip\">Chip</div>; }",
      "html": "<div class=\"ds-chip\">Chip</div>",
      "css": ".ds-chip { padding: 4px 8px; }",
      "types": "export interface ChipProps { className?: string; }"
    }
  },
  {
    "id": "extended.statcard",
    "name": "StatCard",
    "category": "data",
    "description": "Metric spotlight container highlighting a prominent KPI, label, and trend delta.",
    "variants": [
      "basic-metric",
      "with-trend",
      "with-icon",
      "with-chart",
      "comparative",
      "compact"
    ],
    "states": [
      "default",
      "loading",
      "positive-trend",
      "negative-trend",
      "no-data",
      "error"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "stat-card",
      "kpi-card",
      "metric-box"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 16,
        "paddingRight": 16,
        "paddingBottom": 16,
        "paddingLeft": 16,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "region",
      "ariaAttributes": {
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "Tab"
      ],
      "keyboardNavigation": [
        "Tab"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function StatCard() { return <div className=\"ds-statcard\">StatCard</div>; }",
      "html": "<div class=\"ds-statcard\">StatCard</div>",
      "css": ".ds-statcard { padding: 16px 16px; }",
      "types": "export interface StatCardProps { className?: string; }"
    }
  },
  {
    "id": "extended.list",
    "name": "List",
    "category": "data",
    "description": "Linear vertical series of content rows with leading media and trailing actions.",
    "variants": [
      "basic",
      "with-icons",
      "with-avatars",
      "with-descriptions",
      "interactive",
      "divided"
    ],
    "states": [
      "default",
      "item-hover",
      "item-selected",
      "item-focused",
      "loading",
      "empty"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "list",
      "list-view"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 8,
        "paddingRight": 12,
        "paddingBottom": 8,
        "paddingLeft": 12,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "list",
      "ariaAttributes": {
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "ArrowDown",
        "ArrowUp"
      ],
      "keyboardNavigation": [
        "ArrowDown",
        "ArrowUp"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function List() { return <div className=\"ds-list\">List</div>; }",
      "html": "<div class=\"ds-list\">List</div>",
      "css": ".ds-list { padding: 8px 12px; }",
      "types": "export interface ListProps { className?: string; }"
    }
  },
  {
    "id": "extended.timeline",
    "name": "Timeline",
    "category": "data",
    "description": "Chronological activity stream visualizing sequenced milestones and events.",
    "variants": [
      "vertical",
      "horizontal",
      "alternating",
      "with-icons",
      "with-timestamps",
      "compact"
    ],
    "states": [
      "upcoming",
      "current",
      "completed",
      "failed",
      "paused"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "timeline",
      "activity-feed"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 12,
        "paddingRight": 16,
        "paddingBottom": 12,
        "paddingLeft": 16,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "list",
      "ariaAttributes": {
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "Tab"
      ],
      "keyboardNavigation": [
        "Tab"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Timeline() { return <div className=\"ds-timeline\">Timeline</div>; }",
      "html": "<div class=\"ds-timeline\">Timeline</div>",
      "css": ".ds-timeline { padding: 12px 16px; }",
      "types": "export interface TimelineProps { className?: string; }"
    }
  },
  {
    "id": "extended.calendar",
    "name": "Calendar",
    "category": "advanced",
    "description": "Interactive monthly grid supporting date selection, ranges, and event indicators.",
    "variants": [
      "month",
      "week",
      "day",
      "date-range",
      "multi-month"
    ],
    "states": [
      "default",
      "selected",
      "today",
      "disabled-date",
      "range-start-end",
      "range-in-between"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "calendar",
      "date-picker-grid"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 12,
        "paddingRight": 12,
        "paddingBottom": 12,
        "paddingLeft": 12,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "grid",
      "ariaAttributes": {
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown"
      ],
      "keyboardNavigation": [
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Calendar() { return <div className=\"ds-calendar\">Calendar</div>; }",
      "html": "<div class=\"ds-calendar\">Calendar</div>",
      "css": ".ds-calendar { padding: 12px 12px; }",
      "types": "export interface CalendarProps { className?: string; }"
    }
  },
  {
    "id": "extended.rating",
    "name": "Rating",
    "category": "advanced",
    "description": "Interactive star rating control capturing quantitative user sentiment.",
    "variants": [
      "stars",
      "numeric",
      "hearts",
      "thumbs",
      "read-only"
    ],
    "states": [
      "empty",
      "hover-preview",
      "selected",
      "focused",
      "disabled"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "rating",
      "star-rating"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 4,
        "paddingRight": 4,
        "paddingBottom": 4,
        "paddingLeft": 4,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "slider",
      "ariaAttributes": {
        "aria-valuenow": "true",
        "aria-valuemin": "true",
        "aria-valuemax": "true"
      },
      "keyboardInteractions": [
        "ArrowRight",
        "ArrowLeft"
      ],
      "keyboardNavigation": [
        "ArrowRight",
        "ArrowLeft"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Rating() { return <div className=\"ds-rating\">Rating</div>; }",
      "html": "<div class=\"ds-rating\">Rating</div>",
      "css": ".ds-rating { padding: 4px 4px; }",
      "types": "export interface RatingProps { className?: string; }"
    }
  },
  {
    "id": "extended.stepper",
    "name": "Stepper",
    "category": "advanced",
    "description": "Multi-stage sequence indicator highlighting active, finished, and pending steps.",
    "variants": [
      "horizontal",
      "vertical",
      "numbered",
      "icon-based",
      "compact"
    ],
    "states": [
      "upcoming",
      "current",
      "completed",
      "error",
      "disabled"
    ],
    "sizes": [
      "md"
    ],
    "namespace": "extended",
    "aliases": [
      "stepper",
      "wizard-steps"
    ],
    "tokens": {
      "action": "color/action/primary",
      "bg": "color/surface/primary",
      "text": "color/text/primary",
      "border": "color/border/default",
      "focusRing": "color/focus/ring"
    },
    "anatomy": {
      "container": "root",
      "leadingElement": "Sparkles",
      "label": "Label"
    },
    "icon": {
      "size": 16,
      "gap": 8,
      "leading": true
    },
    "dimensions": {
      "md": {
        "height": 36,
        "paddingTop": 8,
        "paddingRight": 16,
        "paddingBottom": 8,
        "paddingLeft": 16,
        "touchTarget": 44
      }
    },
    "accessibility": {
      "role": "navigation",
      "ariaAttributes": {
        "aria-label": "true"
      },
      "keyboardInteractions": [
        "ArrowRight",
        "ArrowLeft"
      ],
      "keyboardNavigation": [
        "ArrowRight",
        "ArrowLeft"
      ],
      "minimumTargetSize": 44
    },
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "planned-next-release",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "export function Stepper() { return <div className=\"ds-stepper\">Stepper</div>; }",
      "html": "<div class=\"ds-stepper\">Stepper</div>",
      "css": ".ds-stepper { padding: 8px 16px; }",
      "types": "export interface StepperProps { className?: string; }"
    }
  }
];

export function getCanonicalComponents(filter?: ComponentCatalogFilter): ComponentSpecification[] {
  let list = [...CANONICAL_COMPONENTS];
  if (filter?.category) {
    list = list.filter((c) => c.category === filter.category);
  }
  if (filter?.namespace) {
    list = list.filter((c) => c.namespace === filter.namespace);
  }
  if (filter?.implementedOnly) {
    list = list.filter(
      (c) =>
        c.lifecycle?.reactStatus === 'production-ready' ||
        c.lifecycle?.reactStatus === 'implemented'
    );
  }
  if (filter?.query) {
    const q = filter.query.toLowerCase();
    list = list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q)
    );
  }
  return list;
}

export function findCanonicalComponent(name: string): ComponentSpecification | undefined {
  if (!name) return undefined;
  const q = name.toLowerCase().trim();
  if (q === 'toast' || q === 'confirmationdialog' || q === 'label' || q === 'alertbanner') {
    return undefined;
  }
  const baseName = q.split('.').pop() || q;
  return CANONICAL_COMPONENTS.find(
    (c) =>
      c.name.toLowerCase() === q ||
      c.id?.toLowerCase() === q ||
      `${c.namespace}.${c.name.toLowerCase()}` === q ||
      `${c.category}.${c.name.toLowerCase()}` === q ||
      c.aliases?.some((a) => a.toLowerCase() === q) ||
      c.name.toLowerCase() === baseName
  );
}

export function getCanonicalCatalogStats(): CatalogStats {
  const implemented = CANONICAL_COMPONENTS.filter(
    (c) =>
      c.lifecycle?.reactStatus === 'production-ready' ||
      c.lifecycle?.reactStatus === 'implemented'
  ).length;

  const specOnly = CANONICAL_COMPONENTS.filter(
    (c) =>
      c.lifecycle?.reactStatus !== 'production-ready' &&
      c.lifecycle?.reactStatus !== 'implemented'
  ).length;

  return {
    totalSpecifications: CANONICAL_COMPONENTS.length,
    coreCount: CANONICAL_COMPONENTS.filter((c) => c.namespace === 'core').length,
    extendedCount: CANONICAL_COMPONENTS.filter((c) => c.namespace === 'extended').length,
    implementedCount: implemented,
    productionReadyCount: CANONICAL_COMPONENTS.filter(
      (c) => c.lifecycle?.reactStatus === 'production-ready'
    ).length,
    specificationOnlyCount: specOnly,
    stagedForNextVersionCount: CANONICAL_COMPONENTS.filter(
      (c) => c.lifecycle?.reactStatus === 'planned-next-release'
    ).length,
    purgedCount: 13,
    consolidatedDuplicatesCount: 0,
  };
}

export function getComponentLifecycle(name: string): ComponentLifecycle | undefined {
  return findCanonicalComponent(name)?.lifecycle;
}

export function isComponentImplemented(name: string): boolean {
  const comp = findCanonicalComponent(name);
  return (
    comp?.lifecycle?.reactStatus === 'production-ready' ||
    comp?.lifecycle?.reactStatus === 'implemented'
  );
}
