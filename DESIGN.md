---
name: SRV-01 HyperCard Stack
description: Route-scoped visual system for the managed IT support demo.
colors:
  ink: "#191919"
  ink-soft: "#454842"
  muted: "#596057"
  paper: "#f5f3ed"
  card: "#fffefa"
  card-back: "#dcd8ce"
  sage: "#718273"
  sage-pale: "#e8eee7"
  coral-action: "#c44734"
  green: "#2f704e"
  line: "#44443e"
  line-soft: "#d4d0c6"
typography:
  display:
    fontFamily: "Trebuchet MS, Segoe UI, Arial, sans-serif"
    fontSize: "clamp(30px, 4vw, 46px)"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Trebuchet MS, Segoe UI, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "Trebuchet MS, Segoe UI, Arial, sans-serif"
    fontSize: "9px"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.05em"
rounded:
  sm: "2px"
  md: "3px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "14px"
  lg: "21px"
  xl: "30px"
components:
  button-primary:
    backgroundColor: "{colors.coral-action}"
    textColor: "#ffffff"
    rounded: "{rounded.sm}"
    padding: "7px 11px"
  button-secondary:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "7px 11px"
  stack-card-active:
    backgroundColor: "{colors.sage-pale}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "7px 8px"
---

# Design System: SRV-01 HyperCard Stack

## Overview

**Creative North Star: "A Case You Can Hold"**

Every handoff is a selectable card in one navigable stack. The incident and its evidence remain visible while visitors compare agent patterns, inspect the route, and choose a service outcome. This route-specific system belongs only to `/servicios/`; the catalog and its other demos keep their independent identities.

The interface borrows the directness of HyperCard: compact, linked cards; plain controls; visible selection; and a page that behaves like an explorable stack rather than a dashboard skin. The signature moment is selecting a handoff card and seeing its corresponding agent highlighted in the topology.

**Key characteristics:**
- Paper-like surfaces, nearly square charcoal outlines, and layered offset shadows.
- Sage marks completed work; coral calls attention to the next action.
- Case facts, architecture, and Control Plane evidence remain distinguishable.
- Example data and cost are labeled; impact is a PoC hypothesis, not a result.

## Colors

The world uses a restrained, low-chroma palette for the working surface, then gives state and action two clear roles.

### Primary
- **Ink** (#191919): Text, outlines, and selected controls.
- **Paper** (#f5f3ed): Page canvas and topology surface.
- **Card** (#fffefa): Incident, route, and Control Plane work areas.

### State
- **Sage** (#718273): Stack selection and agent-service identity.
- **Sage Pale** (#e8eee7): Completed or active handoffs.
- **Coral Action** (#c44734): Primary actions and active-route signal.
- **Green** (#2f704e): Completed, verified states.

### Supporting
- **Ink Soft** (#454842): Supporting copy with clear contrast.
- **Muted** (#596057): Metadata and secondary labels.
- **Card Back** (#dcd8ce): Physical offset behind cards.
- **Line Soft** (#d4d0c6): Quiet dividers.

### Named rule
**The Card Carries the State.** A state is visible in the card surface and its text, not color alone.

## Typography

**Display and body:** Trebuchet MS, Segoe UI, Arial, sans-serif.
**Data and identifiers:** Courier New, only for case IDs and measured values.

The type system is compact and legible, with a large, direct incident statement and smaller control metadata. Headings do not need an eyebrow to carry hierarchy. Supporting copy uses a comfortable line height and short measure.

## Layout

At wide widths, the incident card anchors the left while the route workspace occupies the right. Pattern tabs, the horizontal handoff stack, topology, inspector, and controls remain together. Architecture and Control Plane provide two later reading beats. At tablet widths, the incident and route stack; at small widths, both stack vertically, pattern choices use two columns, and the topology preserves its legible width in a horizontal scroller.

## Elevation and shape

Thin charcoal outlines and restrained dual shadows give cards a tangible paper stack: one soft blur for separation and one small offset for depth. Corners stay nearly square (2–3px), not rounded dashboard tiles. Nested content uses rules and plain surfaces rather than cards inside cards.

## Components

### Handoff stack
- A horizontal, keyboard-accessible row of linked cards represents the request and its successive handoffs.
- Current, selected, and completed states remain distinct, with text plus surface treatment.
- Selecting a card highlights the matching topology node and updates the inspector.

### Pattern selector and route map
- Four compact selectors switch between sequential, orchestrated, autonomous-with-limits, and external-agent patterns.
- The route is a semantic, keyboard-operable SVG with channel, agent, control, external boundary, and action types.
- External-provider boundaries use a dashed line and explicit label; they do not imply an active integration.

### Incident and image
- Subject, email source, equipment, error, and service intent form one case card.
- The reference image can be opened at a larger size; its status as reference imagery remains visible.
- Manual and part evidence can be revealed without leaving the case.

### Controls and outcome
- Primary actions are coral with white text; secondary and pause controls are outlined paper buttons.
- Run, single-step, pause, evidence reveal, reset, and outcome decisions retain their existing behavior.
- Focus rings are visible; reduced-motion preferences suppress nonessential animation.

### Control Plane
- Trace, explicit quality criteria, reference cost, business hypotheses, and the PoC baseline appear together after the route.
- An unevaluated case stays pending; criteria are not presented as measured until an outcome is selected.
- Cost is clearly marked as a reference value, and no impact figures are invented.

## Do's and Don'ts

### Do
- Keep the support case visible beside the changing topology.
- Make the card stack the primary navigational metaphor, not decorative chrome.
- Show architecture requirements and tradeoffs for all four patterns.
- Preserve readable labels and horizontal map scrolling on small screens.

### Don't
- Restore the premium service-center/dashboard visual system or teletext styling.
- Claim that endpoints, models, tickets, contracts, dispatch, or Control Plane are connected.
- Present example case data, costs, or quality results as measured production outcomes.
- Apply this route's palette to the catalog or independent demos.
