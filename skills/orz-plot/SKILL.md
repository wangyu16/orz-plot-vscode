---
name: orz-plot
description: >-
  Use when creating, editing, or generating Plotly chart specifications for
  .plot.html or .plot.svg files opened by the orz-plot VS Code extension.
  Provides the current JSONC source model, supported trace types (bar,
  scatter, pie, heatmap, histogram), required layout fields, text formatting
  syntax (LaTeX via $...$, HTML tags, Unicode, chemistry via \ce{...}), legend
  positioning rules, named style themes (Minimal, Dark, Scientific, Seaborn,
  Pastel, Colorful, Print), and the current wrapper formats for both HTML and
  SVG sources. Also use when asked to apply a theme, label axes, add math
  notation to chart text, position a legend, or generate any chart destined
  for orz-plot.
---

# orz-plot — Chart Specification Skill

## Output Format

Write the chart source as JSONC. Comments are welcome — they are preserved on save and invisible to Plotly.

Use one of these source forms depending on the task context.

**Preferred source: `.plot.html`**
```html
<!DOCTYPE html>
<html lang="en">
<body>
  <script id="orz-chart-meta" type="application/orz-plot+jsonc">
  {
    // author notes go here — preserved on save
    "data": [...],
    "layout": { "width": 800, "height": 500, ... }
  }
  </script>
  <div id="orz-chart-rendered"></div>
</body>
</html>
```

**Compatibility source: `.plot.svg`**
```xml
<svg xmlns="http://www.w3.org/2000/svg">
  <metadata id="orz-chart-meta">
    <![CDATA[
    {
      // author notes go here — preserved on save
      "data": [...],
      "layout": { "width": 800, "height": 500, ... }
    }
    ]]>
  </metadata>
</svg>
```

**Bare JSONC** (extension detects and wraps automatically):
```jsonc
{
  // data source: lab export 2026-04-14
  "data": [...],
  "layout": { "width": 800, "height": 500 }
}
```

## Save And Export Behavior

- If the opened source file is `.plot.html`, saving regenerates `.plot.html` and the export action produces SVG.
- If the opened source file is `.plot.svg`, saving regenerates `.plot.svg` and the export action produces HTML.
- Bare JSONC may be hydrated into either wrapper depending on the opened file context.

## Required Fields

Every figure must have:
- `data` — array of one or more trace objects, each with `type`
- `layout.title.text` — human-readable chart title
- `layout.width` and `layout.height` — always explicit (default 800 × 500)
- `layout.xaxis.title.text` and `layout.yaxis.title.text` — always label axes (omit for pie)

## Supported Trace Types (plotly-basic only)

`bar` · `scatter` · `pie` · `heatmap` · `histogram`

## Text Formatting in All Text Fields

Applies to `title.text`, `xaxis.title.text`, `yaxis.title.text`, `annotations[].text`, and any other text field.

| Need | Syntax | Example |
|------|--------|---------|
| Superscript | `<sup>…</sup>` | `"m/s<sup>2</sup>"` |
| Subscript | `<sub>…</sub>` | `"H<sub>2</sub>O"` |
| Bold / Italic | `<b>`, `<i>` | `"<b>Note</b>"` |
| Unicode | plain UTF-8 | `"α"`, `"μ"`, `"Δ"`, `"°C"`, `"→"`, `"≤"` |
| LaTeX inline | `$...$` | `"$k_{\\text{cat}}$"`, `"$\\Delta G^\\circ$"` |
| LaTeX display | `$$...$$` | `"$$\\frac{dC}{dt} = -kC^2$$"` |
| Chemistry (mhchem) | `$\\ce{...}$` | `"$\\ce{H2SO4}$"`, `"$\\ce{Fe^{2+} + 2e- -> Fe}$"` |
| Mixed | combine freely | `"$k$ (s<sup>-1</sup>)"` |

## Color Scales (heatmap / continuous color)

`"Viridis"` · `"Plasma"` · `"Inferno"` · `"Magma"` · `"Blues"` · `"Reds"` · `"Greens"` · `"RdBu"` · `"Picnic"` · `"Portland"` · `"Jet"` · `"YlOrRd"` · `"YlGnBu"` · `"Greys"`

## Key Layout Fields

| Field | Type | Purpose |
|-------|------|---------|
| `layout.paper_bgcolor` | color string | canvas background |
| `layout.plot_bgcolor` | color string | plot area background |
| `layout.font.family` | string | `"Arial, sans-serif"`, `"Times New Roman, serif"` |
| `layout.font.size` | number | base font size in px |
| `layout.font.color` | color string | base text color |
| `layout.xaxis.showgrid` | boolean | show/hide gridlines |
| `layout.xaxis.gridcolor` | color string | gridline color |
| `layout.xaxis.zeroline` | boolean | show/hide zero line |
| `layout.xaxis.tickformat` | string | d3 format: `".2f"`, `"%Y-%m"`, `","` |
| `layout.xaxis.mirror` | boolean | box the axes (journal style) |
| `layout.margin` | `{l,r,t,b}` | plot margins in px |
| `layout.showlegend` | boolean | show/hide legend |
| `layout.legend.orientation` | `"v"` or `"h"` | legend direction |
| `layout.barmode` | `"group"`, `"stack"`, `"overlay"` | bar grouping |

## Legend Positioning

`layout.legend.xanchor` defaults to `"left"`. With `x: 0.5`, Plotly places the legend's LEFT edge at 50 % of the plot domain, which appears right-shifted. **Always pair `x: 0.5` with `xanchor: "center"` for a centred horizontal legend.**

```jsonc
// Horizontal, centred below the chart (most common)
"legend": { "orientation": "h", "x": 0.5, "xanchor": "center", "y": -0.15, "yanchor": "top" }

// Inside top-left corner
"legend": { "x": 0.01, "y": 0.99, "xanchor": "left", "yanchor": "top" }

// Inside top-right corner
"legend": { "x": 0.99, "y": 0.99, "xanchor": "right", "yanchor": "top" }

// Hidden
"showlegend": false
```

Legend style fields: `bgcolor`, `bordercolor`, `borderwidth`, `font`, `title`, `itemsizing`, `itemwidth`, `traceorder`, `valign`.

## Preview Zoom

The extension's preview has a **Zoom selector** (25 % – 200 %, default 100 %). This is a preview-only UI control and does not affect the JSONC or the exported file dimensions. When writing specs, always define `layout.width` and `layout.height` explicitly — the export captures at those pixel counts regardless of zoom.

## Named Style Themes

Merge a theme's `layout` patch with the figure's `layout`. Themes are composable — apply a base then add overrides.

**Minimal** — white background, no grid, clean axes
```json
{
  "paper_bgcolor": "white", "plot_bgcolor": "white",
  "font": { "family": "Arial, sans-serif", "color": "#333333", "size": 13 },
  "xaxis": { "showgrid": false, "zeroline": false, "showline": true, "linecolor": "#cccccc", "ticks": "outside" },
  "yaxis": { "showgrid": false, "zeroline": false, "showline": true, "linecolor": "#cccccc", "ticks": "outside" }
}
```

**Dark** — near-black background, light text
```json
{
  "paper_bgcolor": "#1e1e1e", "plot_bgcolor": "#1e1e1e",
  "font": { "family": "Arial, sans-serif", "color": "#e0e0e0", "size": 13 },
  "xaxis": { "gridcolor": "#3a3a3a", "zerolinecolor": "#555555", "tickcolor": "#e0e0e0", "linecolor": "#555555" },
  "yaxis": { "gridcolor": "#3a3a3a", "zerolinecolor": "#555555", "tickcolor": "#e0e0e0", "linecolor": "#555555" }
}
```

**Scientific** — serif font, boxed axes, for journal figures and lab reports
```json
{
  "paper_bgcolor": "white", "plot_bgcolor": "white",
  "font": { "family": "Times New Roman, serif", "color": "black", "size": 14 },
  "xaxis": { "showgrid": true, "gridcolor": "#dddddd", "zeroline": false, "showline": true, "linecolor": "black", "ticks": "outside", "mirror": true },
  "yaxis": { "showgrid": true, "gridcolor": "#dddddd", "zeroline": false, "showline": true, "linecolor": "black", "ticks": "outside", "mirror": true }
}
```

**Seaborn** — gray background, white gridlines, exploratory analysis
```json
{
  "paper_bgcolor": "#eaeaf2", "plot_bgcolor": "#eaeaf2",
  "font": { "family": "Arial, sans-serif", "color": "#333333", "size": 13 },
  "xaxis": { "showgrid": true, "gridcolor": "white", "zeroline": false, "showline": false },
  "yaxis": { "showgrid": true, "gridcolor": "white", "zeroline": false, "showline": false }
}
```

**Pastel** — soft palette, reports and infographics
```json
{
  "paper_bgcolor": "#f8f9fa", "plot_bgcolor": "#f8f9fa",
  "font": { "family": "Georgia, serif", "color": "#555555", "size": 13 },
  "colorway": ["#ff9aa2", "#ffb7b2", "#ffdac1", "#e2f0cb", "#b5ead7", "#c7ceea"],
  "xaxis": { "showgrid": true, "gridcolor": "#e0e0e0", "zeroline": false },
  "yaxis": { "showgrid": true, "gridcolor": "#e0e0e0", "zeroline": false }
}
```

**Colorful** — bold saturated palette, presentations
```json
{
  "paper_bgcolor": "white", "plot_bgcolor": "white",
  "font": { "family": "Arial, sans-serif", "color": "#222222", "size": 13 },
  "colorway": ["#e41a1c", "#377eb8", "#4daf4a", "#984ea3", "#ff7f00", "#a65628", "#f781bf"]
}
```

**Print** — grayscale, high contrast, print/PDF output
```json
{
  "paper_bgcolor": "white", "plot_bgcolor": "white",
  "font": { "family": "Times New Roman, serif", "color": "black", "size": 13 },
  "colorway": ["#000000", "#555555", "#888888", "#bbbbbb"],
  "xaxis": { "showgrid": true, "gridcolor": "#cccccc", "zeroline": true, "zerolinecolor": "black", "showline": true, "linecolor": "black", "ticks": "outside" },
  "yaxis": { "showgrid": true, "gridcolor": "#cccccc", "zeroline": true, "zerolinecolor": "black", "showline": true, "linecolor": "black", "ticks": "outside" }
}
```

## Prohibited Patterns

- No `javascript:` strings anywhere in the JSON
- No function strings — use format strings (`"%Y-%m-%d"`) not callbacks
- No external URLs in `images` or `layout.mapbox`

## Complete Example

Scatter plot with Scientific theme, LaTeX title and axes, chemistry label:

```jsonc
{
  // second-order kinetics — data from experiment 2026-04-14
  "data": [
    {
      "type": "scatter",
      "mode": "markers",
      "x": [0.1, 0.5, 1.0, 2.0, 5.0],
      "y": [9.8, 1.9, 0.98, 0.49, 0.19],
      "name": "Measured",
      "marker": { "size": 8, "color": "black" }
    }
  ],
  "layout": {
    "title": { "text": "Second-Order Reaction: $[A]$ vs $t$" },
    "width": 800, "height": 500,
    "xaxis": {
      "title": { "text": "$t$ (s)" },
      "showgrid": true, "gridcolor": "#dddddd", "zeroline": false,
      "showline": true, "linecolor": "black", "ticks": "outside", "mirror": true
    },
    "yaxis": {
      "title": { "text": "$[\\ce{H2SO4}]$ (mol L<sup>-1</sup>)" },
      "showgrid": true, "gridcolor": "#dddddd", "zeroline": false,
      "showline": true, "linecolor": "black", "ticks": "outside", "mirror": true
    },
    "paper_bgcolor": "white", "plot_bgcolor": "white",
    "font": { "family": "Times New Roman, serif", "color": "black", "size": 14 }
  }
}
```

When the caller explicitly asks for a full source file, wrap the JSONC in `.plot.html` unless they specifically ask for `.plot.svg` or are editing an existing `.plot.svg` document.
