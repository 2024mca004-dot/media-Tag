# MediaTag Design Guidelines

## Design Approach

**Selected Approach:** Design System with Material Design foundation, enhanced with modern productivity tool aesthetics inspired by Linear and Notion.

**Rationale:** MediaTag is a utility-focused productivity tool requiring efficiency, clarity, and professional polish. The interface prioritizes workflow efficiency over visual showmanship, with clean information architecture that guides non-technical users through the tagging process seamlessly.

**Core Design Principles:**
1. Clarity over decoration - every element serves the workflow
2. Progressive disclosure - reveal complexity only when needed
3. Instant feedback - users always know system status
4. Trustworthy professionalism - media teams need confidence in the tool

---

## Typography

**Font Families:**
- Primary: Inter (via Google Fonts) - clean, modern, excellent readability
- Monospace: JetBrains Mono - for API documentation, JSON/CSV previews

**Type Scale:**
- Headings: 
  - H1: text-4xl (36px) font-bold - page titles
  - H2: text-2xl (24px) font-semibold - section headers
  - H3: text-xl (20px) font-semibold - card titles
- Body:
  - Large: text-lg (18px) font-normal - primary content
  - Base: text-base (16px) font-normal - standard text
  - Small: text-sm (14px) font-normal - labels, captions
  - XSmall: text-xs (12px) font-medium - tags, metadata

**Line Heights:** Leading-relaxed for body text, leading-tight for headings

---

## Layout System

**Spacing Primitives:** 
Primary units: 2, 4, 6, 8, 12, 16 (e.g., p-4, gap-6, mt-8)

**Container Strategy:**
- Max width: max-w-6xl for main content areas
- Page padding: px-6 md:px-8 lg:px-12
- Section spacing: py-8 md:py-12 between major sections
- Card padding: p-6 for content cards
- Tight spacing: gap-4 for related elements
- Generous spacing: gap-8 for distinct sections

**Grid System:**
- Single column mobile (base)
- Two-column tablet (md:grid-cols-2) for comparison views
- Three-column desktop (lg:grid-cols-3) for tag display grids

---

## Component Library

### Core UI Elements

**Cards:**
- Upload area: Large dashed border card with rounded-xl corners
- Tag suggestion container: Solid border, rounded-lg, shadow-sm
- File preview cards: Compact with rounded-lg, subtle shadow
- Elevation: shadow-sm for resting, shadow-md for active/hover states

**Buttons:**
- Primary: Filled, rounded-lg, px-6 py-3, font-medium
- Secondary: Outlined, rounded-lg, px-6 py-3
- Tertiary: Ghost/text-only for less critical actions
- Icon buttons: Square (40x40), rounded-lg for actions
- Sizes: Large (primary actions), Medium (standard), Small (inline actions)

**Tags (Content Tags):**
- Pill-shaped: rounded-full, px-4 py-2
- Removable: Include × icon on right side
- Editable: Click to edit inline
- Size: text-sm with medium font weight
- Interactive states: Subtle background change on hover
- Grouped display: flex-wrap with gap-2

**Input Fields:**
- Text inputs: Bordered, rounded-lg, px-4 py-3, focus:ring-2
- File upload: Drag-drop zone with centered icon and text
- Tag input: Inline text field with enter-to-add functionality
- All inputs include clear labels above with text-sm font-medium

### Navigation

**Top Navigation Bar:**
- Fixed header: Sticky positioning
- Height: h-16
- Logo left, primary actions right
- Clean horizontal layout with max-w-6xl container
- Subtle bottom border for definition

**Breadcrumbs:**
- Show workflow progress: Upload → Generate → Edit → Export
- Small text (text-sm) with separator chevrons
- Current step emphasized with font-semibold

### Forms

**File Upload Interface:**
- Large central drop zone (min-h-64)
- Dashed border (border-dashed border-2)
- Upload icon (48x48 size) centered above text
- "Drag and drop or click to browse" instruction
- Supported formats listed below in text-xs
- Active drop state: emphasized border and background

**Tag Editor:**
- Grid layout for displaying generated tags
- Add tag button prominently placed
- Each tag has edit (pencil icon) and delete (× icon) actions
- Inline editing with auto-focus and enter-to-save

### Data Display

**Tag Suggestion View:**
- Header showing file name and metadata (size, type)
- Confidence indicator for AI suggestions (if applicable)
- Tag grid: flex-wrap layout with gap-3
- Generated tags appear with subtle animation (fade-in)

**Export Preview:**
- Code block style for JSON/CSV preview
- Syntax highlighting with monospace font
- Copy button positioned top-right
- Download buttons below preview (CSV and JSON variants)

### Overlays

**Loading States:**
- Skeleton screens for tag generation (pulsing gray rectangles)
- Spinner overlay for file processing
- Progress indicator for video transcription
- Text feedback: "Analyzing content..." / "Generating tags..."

**Modals:**
- API documentation modal: max-w-4xl, scrollable content
- Confirmation dialogs: max-w-md, centered
- Backdrop: semi-transparent overlay (bg-black/50)
- Close button: top-right corner

**Notifications/Toasts:**
- Top-right positioning
- Success: checkmark icon with message
- Error: alert icon with message
- Auto-dismiss after 4 seconds, manual close option

---

## Page-Specific Layouts

### Upload Page
- Centered layout with max-w-2xl
- Hero area: Large heading explaining purpose (text-3xl)
- Upload zone: Dominant visual element
- Recent uploads sidebar (optional): shows last 3 processed files

### Tag Editing Page
- Two-column desktop layout (file info left, tags right)
- File preview/metadata card: w-full md:w-2/5
- Tag workspace: w-full md:w-3/5
- Sticky action bar at bottom with Save and Export buttons

### API Documentation
- Split view: Navigation sidebar (w-64) and content area
- Code examples with syntax highlighting
- Try-it-out interactive sections
- Endpoint cards with method badges (POST badge in distinct styling)

---

## Images

**Hero Section:**
MediaTag does not require a large hero image. The upload interface itself serves as the visual centerpiece.

**Iconography:**
- Use Heroicons (outline style) via CDN for all interface icons
- Upload: cloud-arrow-up (48px in drop zone)
- Tags: tag icon (16px inline with labels)
- Edit: pencil-square (16px)
- Delete: x-mark (16px)
- Download: arrow-down-tray (20px)
- API: code-bracket (20px)

**Illustrations:**
- Empty state illustration for "No files uploaded yet" (simple, minimal line art)
- Success state illustration after successful tag generation (optional, keep minimal)

---

## Animations

Use very sparingly:

**Essential Only:**
- Tag fade-in: 200ms ease when generated
- Button press feedback: Scale 0.98 transform on active
- Modal enter/exit: 150ms fade with slight scale
- Loading spinner: Smooth rotation

**Avoid:**
- Page transitions
- Scroll-triggered animations
- Complex hover effects
- Decorative animations

---

## Accessibility

- All interactive elements have focus states (ring-2 ring-offset-2)
- Keyboard navigation fully supported (tab order logical)
- ARIA labels for icon-only buttons
- Sufficient contrast ratios (WCAG AA minimum)
- Form inputs have associated labels (never placeholders alone)
- Error messages clearly associated with fields
- Loading states announced to screen readers