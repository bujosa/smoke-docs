# 04 · UI Component Catalog

Aether `render { ... }` blocks compile the same declarative tree to **Web (reactive DOM + CSS)** and **Mobile (React Native / Expo)**.

## Reactive View Primitives

- `state name: Type = initial` — Reactive component state (mutations auto-schedule DOM patching / React hook setters).
- `derived name = expr` — Computed value derived from state.
- `on_mount { ... }` — Runs once when the view mounts (inherits view effects).
- `bind state_var` — First-class two-way binding for `Input` and `Select`.
- Control flow inside `render`: `if cond { ... } else if cond2 { ... } else { ... }` and `for item in list { ... }`.

## Standard Components

| Component | Key Props | Web Output | Mobile Output |
|---|---|---|---|
| `Page` | `title` | `<main class="ae-page">` | `<SafeAreaView>` + `<ScrollView>` |
| `Column` | `gap`, `padding` | Vertical flex `<div>` | `<View style={styles.col}>` |
| `Row` | `gap`, `align`, `justify` (`start\|between\|end\|center`) | Horizontal flex `<div>` | `<View style={styles.row}>` |
| `Card` | `padding`, `variant` (`default\|elevated\|item`) | Glassmorphic surface card | `<View style={styles.card}>` |
| `Heading` / `Subheading` | positional or `text` | `<h1>` / `<p>` | `<Text>` |
| `Text` | positional/`text`, `strike`, `muted` | `<span>` | `<Text>` |
| `Badge` | `text`, `tone` (`neutral\|accent\|success\|warning\|danger`) | Pill badge | `<View><Text>` |
| `Stat` | `label`, `value`, `tone` | KPI stat card with glow dot | `<View style={styles.stat}>` |
| `ProgressBar` | `value`, `max`, `label` | Animated gradient bar + `%` | Progress card |
| `Input` | `value: bind x`, `placeholder`, `on_submit` | `<input>` (Enter triggers `on_submit`) | `<TextInput>` |
| `Select` | `value: bind x`, `options: [...]` | `<select>` | Interactive pill selector |
| `Button` | `label`, `variant` (`primary\|secondary\|ghost\|danger`), `active`, `on_click` | `<button>` | `<Pressable>` |
| `Checkbox` | `checked`, `on_change` | Custom animated `<input type="checkbox">` | `<Switch>` |
| `Banner` | `tone` (`error\|info\|success`), `text` | Alert banner | `<View style={styles.banner}>` |
| `EmptyState` | `title`, `subtitle` | Centered icon + copy | Centered empty card |
| `Divider` | — | `<hr>` | 1px divider `<View>` |
