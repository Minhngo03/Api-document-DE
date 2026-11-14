/* GENERATED từ .frontend/tokens/tokens.json — KHÔNG sửa tay. Sửa tokens.json rồi chạy: node scripts/build.mjs
 * Tailwind v3. Dùng: tailwind.config -> presets: [require("./.frontend/tokens/generated/tailwind.preset.cjs")]
 * Ghi đè (không extend) màu/cỡ chữ/spacing/radius => class ngoài chuẩn (text-sm, bg-blue-500, p-5...) không tồn tại.
 */
module.exports = {
  "theme": {
    "fontFamily": {
      "sans": [
        "var(--ds-font-sans)"
      ],
      "mono": [
        "var(--ds-font-mono)"
      ]
    },
    "fontSize": {
      "caption": [
        "var(--ds-text-caption-size)",
        {
          "lineHeight": "var(--ds-text-caption-lh)",
          "fontWeight": "var(--ds-weight-regular)"
        }
      ],
      "body": [
        "var(--ds-text-body-size)",
        {
          "lineHeight": "var(--ds-text-body-lh)",
          "fontWeight": "var(--ds-weight-regular)"
        }
      ],
      "lead": [
        "var(--ds-text-lead-size)",
        {
          "lineHeight": "var(--ds-text-lead-lh)",
          "fontWeight": "var(--ds-weight-regular)"
        }
      ],
      "h3": [
        "var(--ds-text-h3-size)",
        {
          "lineHeight": "var(--ds-text-h3-lh)",
          "fontWeight": "var(--ds-weight-semibold)"
        }
      ],
      "h2": [
        "var(--ds-text-h2-size)",
        {
          "lineHeight": "var(--ds-text-h2-lh)",
          "fontWeight": "var(--ds-weight-semibold)"
        }
      ],
      "h1": [
        "var(--ds-text-h1-size)",
        {
          "lineHeight": "var(--ds-text-h1-lh)",
          "fontWeight": "var(--ds-weight-semibold)"
        }
      ],
      "display": [
        "var(--ds-text-display-size)",
        {
          "lineHeight": "var(--ds-text-display-lh)",
          "fontWeight": "var(--ds-weight-semibold)"
        }
      ]
    },
    "fontWeight": {
      "regular": "var(--ds-weight-regular)",
      "medium": "var(--ds-weight-medium)",
      "semibold": "var(--ds-weight-semibold)"
    },
    "spacing": {
      "0": "0px",
      "1": "var(--ds-space-1)",
      "2": "var(--ds-space-2)",
      "3": "var(--ds-space-3)",
      "4": "var(--ds-space-4)",
      "6": "var(--ds-space-6)",
      "8": "var(--ds-space-8)",
      "12": "var(--ds-space-12)",
      "px": "1px",
      "control-sm": "var(--ds-control-sm)",
      "control-md": "var(--ds-control-md)",
      "control-lg": "var(--ds-control-lg)",
      "header": "var(--ds-header-height)",
      "sidebar": "var(--ds-sidebar-width)",
      "sidebar-collapsed": "var(--ds-sidebar-width-collapsed)"
    },
    "borderRadius": {
      "none": "0",
      "sm": "var(--ds-radius-sm)",
      "md": "var(--ds-radius-md)",
      "lg": "var(--ds-radius-lg)",
      "xl": "var(--ds-radius-xl)",
      "full": "var(--ds-radius-full)"
    },
    "boxShadow": {
      "none": "none",
      "sm": "var(--ds-shadow-sm)",
      "md": "var(--ds-shadow-md)",
      "lg": "var(--ds-shadow-lg)"
    },
    "height": {
      "0": "0px",
      "1": "var(--ds-space-1)",
      "2": "var(--ds-space-2)",
      "3": "var(--ds-space-3)",
      "4": "var(--ds-space-4)",
      "6": "var(--ds-space-6)",
      "8": "var(--ds-space-8)",
      "12": "var(--ds-space-12)",
      "px": "1px",
      "control-sm": "var(--ds-control-sm)",
      "control-md": "var(--ds-control-md)",
      "control-lg": "var(--ds-control-lg)",
      "header": "var(--ds-header-height)",
      "sidebar": "var(--ds-sidebar-width)",
      "sidebar-collapsed": "var(--ds-sidebar-width-collapsed)",
      "auto": "auto",
      "full": "100%",
      "screen": "100vh"
    },
    "maxWidth": {
      "content": "var(--ds-content-max-width)",
      "narrow": "var(--ds-content-max-width-narrow)",
      "auth": "var(--ds-content-max-width-auth)",
      "full": "100%"
    },
    "colors": {
      "transparent": "transparent",
      "current": "currentColor",
      "primary": {
        "DEFAULT": "var(--ds-color-primary)",
        "hover": "var(--ds-color-primary-hover)",
        "active": "var(--ds-color-primary-active)",
        "subtle": "var(--ds-color-primary-subtle)",
        "fg": "var(--ds-color-primary-fg)",
        "foreground": "var(--ds-color-primary-fg)"
      },
      "bg": {
        "DEFAULT": "var(--ds-color-bg)"
      },
      "surface": {
        "DEFAULT": "var(--ds-color-surface)",
        "hover": "var(--ds-color-surface-hover)"
      },
      "border": {
        "DEFAULT": "var(--ds-color-border)",
        "strong": "var(--ds-color-border-strong)"
      },
      "text": {
        "DEFAULT": "var(--ds-color-text)",
        "secondary": "var(--ds-color-text-secondary)",
        "muted": "var(--ds-color-text-muted)",
        "disabled": "var(--ds-color-text-disabled)"
      },
      "overlay": {
        "DEFAULT": "var(--ds-color-overlay)"
      },
      "focus": {
        "ring": "var(--ds-color-focus-ring)"
      },
      "success": {
        "DEFAULT": "var(--ds-color-success)",
        "subtle": "var(--ds-color-success-subtle)"
      },
      "warning": {
        "DEFAULT": "var(--ds-color-warning)",
        "subtle": "var(--ds-color-warning-subtle)"
      },
      "danger": {
        "DEFAULT": "var(--ds-color-danger)",
        "subtle": "var(--ds-color-danger-subtle)"
      },
      "info": {
        "DEFAULT": "var(--ds-color-info)",
        "subtle": "var(--ds-color-info-subtle)"
      },
      "background": {
        "DEFAULT": "var(--ds-color-bg)"
      },
      "foreground": {
        "DEFAULT": "var(--ds-color-text)"
      },
      "card": {
        "DEFAULT": "var(--ds-color-surface)",
        "foreground": "var(--ds-color-text)"
      },
      "popover": {
        "DEFAULT": "var(--ds-color-surface)",
        "foreground": "var(--ds-color-text)"
      },
      "muted": {
        "DEFAULT": "var(--ds-color-surface-hover)",
        "foreground": "var(--ds-color-text-muted)"
      },
      "accent": {
        "DEFAULT": "var(--ds-color-surface-hover)",
        "foreground": "var(--ds-color-text)"
      },
      "secondary": {
        "DEFAULT": "var(--ds-color-surface-hover)",
        "foreground": "var(--ds-color-text)"
      },
      "destructive": {
        "DEFAULT": "var(--ds-color-danger)",
        "foreground": "var(--ds-color-primary-fg)"
      },
      "input": {
        "DEFAULT": "var(--ds-color-border-strong)"
      },
      "ring": {
        "DEFAULT": "var(--ds-color-focus-ring)"
      }
    },
    "zIndex": {
      "sticky": "var(--ds-z-sticky)",
      "header": "var(--ds-z-header)",
      "sidebar": "var(--ds-z-sidebar)",
      "dropdown": "var(--ds-z-dropdown)",
      "modal": "var(--ds-z-modal)",
      "toast": "var(--ds-z-toast)"
    },
    "transitionDuration": {
      "DEFAULT": "var(--ds-duration-base)",
      "fast": "var(--ds-duration-fast)",
      "base": "var(--ds-duration-base)"
    },
    "screens": {
      "sm": "640px",
      "md": "768px",
      "lg": "1024px",
      "xl": "1280px"
    }
  }
};
