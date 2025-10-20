# Mxserys Tweaks - Design Guidelines

## Design Approach

**Reference-Based Hybrid**: Drawing inspiration from Linear's clean tech aesthetic, Discord's community-focused dark mode, and GitHub's content organization. This creates a modern, performance-focused platform that appeals to tech enthusiasts while maintaining excellent usability.

**Core Principles**:
- Tech-forward minimalism with purposeful visual accents
- Performance and efficiency reflected in design choices
- Community-driven with social proof elements
- Dark-first design (light mode secondary)

---

## Color Palette

### Dark Mode (Primary)
- **Background**: 
  - Primary: 220 15% 8% (deep slate, almost black)
  - Secondary: 220 15% 12% (card backgrounds)
  - Tertiary: 220 15% 16% (hover states)
- **Primary Brand**: 210 100% 60% (electric blue - energy, technology, precision)
- **Accent**: 280 70% 65% (vibrant purple - premium, performance)
- **Success**: 142 76% 45% (green for positive results)
- **Warning**: 45 93% 55% (amber for caution)
- **Text**: 
  - Primary: 220 10% 95%
  - Secondary: 220 10% 70%
  - Tertiary: 220 10% 50%

### Light Mode
- **Background**: 
  - Primary: 0 0% 98%
  - Secondary: 220 15% 95%
- **Text**: Inverse of dark mode values

---

## Typography

**Font Families**:
- **Primary**: Inter (via Google Fonts) - clean, modern, tech-appropriate
- **Monospace**: JetBrains Mono (for code snippets, file names)

**Type Scale**:
- Hero/Display: text-5xl to text-6xl, font-bold
- Page Titles: text-3xl to text-4xl, font-bold
- Section Headers: text-2xl, font-semibold
- Card Titles: text-lg, font-semibold
- Body: text-base, font-normal
- Small/Meta: text-sm, font-normal

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16, 20, 24** consistently
- Component padding: p-4 to p-6
- Section spacing: py-12 to py-20
- Card gaps: gap-4 to gap-6
- Margins: m-2, m-4, m-8

**Grid System**:
- Container: max-w-7xl mx-auto px-4
- Tweak cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Feature sections: Two-column splits on desktop

---

## Component Library

### Navigation
- Sticky header with backdrop blur effect (bg-slate-900/80 backdrop-blur-lg)
- Logo left, navigation center, user profile/login right
- Subtle underline indicator for active nav items (border-b-2 border-blue-500)

### Hero Section
- Full-width with gradient overlay (from-slate-900 via-slate-900/95 to-transparent)
- Centered content with max-w-4xl
- Primary CTA button + secondary "Browse Tweaks" link
- Trust indicators below CTAs ("1000+ Active Users", "500+ Tweaks", "Open Source")

### Tweak Cards
- Elevated cards with border (border border-slate-700/50)
- Hover effect: translate-y-1 with shadow increase
- Top section: Category badge (small pill with accent color)
- Icon/thumbnail area (gradient background if no image)
- Title + short description
- Metadata row: downloads, rating stars, compatibility badges
- Footer: Download button + bookmark icon

### User Profiles
- Cover image area (gradient or user-uploaded)
- Avatar (rounded-full, -mt-16 overlap effect)
- Stats grid: Tweaks Submitted, Downloads, Reputation
- Bio section with markdown support
- Activity feed (recent submissions, comments)

### Tweak Detail Page
- Two-column layout: Main content left (2/3), sidebar right (1/3)
- Main: Title, author card, full description, installation steps (numbered list)
- Code blocks: Dark theme with syntax highlighting
- Download button (prominent, with file type indicator)
- Sidebar: Stats, compatibility, tags, related tweaks

### Category Pages
- Filter sidebar (checkboxes for tags, sliders for ratings)
- Sort dropdown (Most Popular, Newest, Highest Rated)
- Results grid with pagination

### Comments Section
- Threaded design with indentation (pl-6 for replies)
- User avatar + timestamp + helpful votes
- Rich text support with code block option

### Forms
- Input fields: Consistent border styling with focus:ring-2 ring-blue-500
- Dark mode: bg-slate-800 border-slate-600
- Labels above inputs (text-sm font-medium)
- Helper text below (text-xs text-slate-400)

### Buttons
- Primary: bg-blue-600 hover:bg-blue-700 with shadow
- Secondary: border border-slate-600 hover:border-slate-500
- Danger: bg-red-600 hover:bg-red-700
- All buttons: Rounded (rounded-lg), medium padding (px-6 py-3)

---

## Images

### Hero Section
**Large Hero Image**: Yes - abstract technology/circuit board pattern with blue/purple gradient overlay. Position: Background with overlay content centered.

### Additional Images
- **Profile Avatars**: User-uploaded or default gradient circles
- **Tweak Thumbnails**: Optional screenshots or gradient placeholders with category icons
- **Category Headers**: Subtle tech-themed patterns or gradients
- **Empty States**: Friendly illustrations for "No tweaks yet" states

### Image Treatment
- Rounded corners: rounded-lg for cards, rounded-xl for large images
- Aspect ratios: 16:9 for screenshots, 1:1 for avatars
- Overlays: Use gradient overlays for text readability

---

## Visual Enhancements

**Subtle Animations** (minimal):
- Hover lift on cards (transform transition)
- Button hover states (color transition only)
- Smooth page transitions

**Icons**: Heroicons (outline style for navigation, solid for actions)

**Special Effects**:
- Glassmorphism for modals (backdrop-blur-xl)
- Gradient accents on category badges
- Glow effect on primary CTAs (box-shadow with brand color)

---

## Accessibility

- Maintain WCAG AA contrast ratios in dark mode
- Focus indicators on all interactive elements (ring-2 ring-blue-500)
- Screen reader labels for icon-only buttons
- Keyboard navigation support throughout