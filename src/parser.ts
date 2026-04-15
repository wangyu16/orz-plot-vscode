import * as jsonc from 'jsonc-parser';

const METADATA_ID = 'orz-chart-meta';
const SCRIPT_TYPE = 'application/orz-plot+jsonc';

/**
 * Extract the raw JSONC string verbatim from the saved chart document.
 * Primary format is .plot.html via <script id="orz-chart-meta" type="application/orz-plot+jsonc">.
 * Legacy .plot.svg metadata extraction is kept for migration/export compatibility.
 */
export function extractJsonc(documentText: string): string | null {
  const fromHtml = extractJsoncFromHtml(documentText);
  if (fromHtml !== null) {
    return fromHtml;
  }

  return extractJsoncFromLegacySvg(documentText);
}

function extractJsoncFromHtml(htmlText: string): string | null {
  const scriptRe = /<script[^>]*id=["']orz-chart-meta["'][^>]*type=["']application\/orz-plot\+jsonc["'][^>]*>([\s\S]*?)<\/script>/i;
  const altOrderRe = /<script[^>]*type=["']application\/orz-plot\+jsonc["'][^>]*id=["']orz-chart-meta["'][^>]*>([\s\S]*?)<\/script>/i;
  const match = htmlText.match(scriptRe) ?? htmlText.match(altOrderRe);
  if (!match) return null;

  return match[1].replace(/<\\\/script/gi, '</script').trim();
}

function extractJsoncFromLegacySvg(svgText: string): string | null {
  // Fast path: regex to pull CDATA from the metadata block, avoiding full XML parse.
  const metaRe = /<metadata[^>]*id=["']orz-chart-meta["'][^>]*>\s*<!\[CDATA\[([\s\S]*?)]]>\s*<\/metadata>/;
  const m = svgText.match(metaRe);
  if (m) return m[1];

  // Fallback: try with id attribute in different position
  const metaRe2 = /<metadata[^>]*>\s*<!\[CDATA\[([\s\S]*?)]]>\s*<\/metadata>/;
  const allMeta = [...svgText.matchAll(/<metadata([^>]*)>([\s\S]*?)<\/metadata>/g)];
  for (const match of allMeta) {
    if (match[1].includes(METADATA_ID)) {
      const inner = match[2];
      const cdataM = inner.match(/<!\[CDATA\[([\s\S]*?)]]>/);
      if (cdataM) return cdataM[1];
      return inner.trim() || null;
    }
  }
  void metaRe2; // silence unused warning
  return null;
}

/**
 * Assemble the final .plot.svg document.
 * - `jsoncStr`: the raw JSONC string (stored verbatim inside CDATA — never JSON.stringify'd)
 * - `svgNodes`: the exported SVG content used for explicit SVG export
 * - `width` / `height`: taken from parsed JSONC layout for the root <svg> attributes
 */
export function buildSvgDocument(jsoncStr: string, svgNodes: string): string {
  // Parse JSONC to read layout dimensions (comments stripped internally)
  let width = 800;
  let height = 500;
  try {
    const parsed = jsonc.parse(jsoncStr) as { layout?: { width?: number; height?: number } };
    width = parsed?.layout?.width ?? 800;
    height = parsed?.layout?.height ?? 500;
  } catch {
    // keep defaults
  }

  // Escape any ]]> sequences in the JSONC to avoid breaking CDATA
  const safeCdata = jsoncStr.replace(/]]>/g, ']]]]><![CDATA[>');
  const metadataBlock = `\n  <metadata id="${METADATA_ID}">\n    <![CDATA[${safeCdata}]]>\n  </metadata>`;

  return injectMetadataIntoSvgRoot(svgNodes, metadataBlock, width, height);
}

export function buildHtmlDocument(jsoncStr: string, renderedHtml: string): string {
  const { width, height, title } = parseChartDocumentMeta(jsoncStr);
  const safeScriptText = escapeScriptText(jsoncStr);
  const safeTitle = escapeHtml(title);
  const bodyMarkup = renderedHtml.trim() !== ''
    ? renderedHtml
    : `<div id="orz-chart-rendered" style="width:${width}px;height:${height}px;"></div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="generator" content="orz-plot">
  <title>${safeTitle}</title>
  <style>
    html, body { margin: 0; padding: 0; }
    body { background: #ffffff; }
    .orz-plot-frame { position: relative; overflow: visible; }
    .orz-plot-frame > svg { position: absolute; display: block; overflow: visible; }
  </style>
</head>
<body>
  <script id="${METADATA_ID}" type="${SCRIPT_TYPE}">
${safeScriptText}
  </script>
  ${bodyMarkup}
</body>
</html>`;
}

/**
 * Inject the metadata block directly into Plotly's captured root SVG.
 * This preserves the exact preview viewport and background instead of nesting
 * Plotly's <svg> inside another <svg>, which can change clipping behavior.
 */
function injectMetadataIntoSvgRoot(svgNodes: string, metadataBlock: string, width: number, height: number): string {
  if (!svgNodes || svgNodes.trim() === '') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" overflow="visible">${metadataBlock}\n  <rect width="${width}" height="${height}" fill="none"/>\n</svg>`;
  }

  const trimmed = svgNodes.trim();
  if (!trimmed.startsWith('<svg')) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" overflow="visible">${metadataBlock}\n  ${trimmed}\n</svg>`;
  }

  const openTagMatch = trimmed.match(/^<svg\b[^>]*>/i);
  if (!openTagMatch) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" overflow="visible">${metadataBlock}\n  ${trimmed}\n</svg>`;
  }

  const openTag = ensureRootSvgAttributes(openTagMatch[0], width, height);
  return `${openTag}${metadataBlock}\n  <!-- Rendered SVG nodes (auto-generated from JSON metadata — do not edit manually) -->${trimmed.slice(openTagMatch[0].length)}`;
}

function ensureRootSvgAttributes(openTag: string, width: number, height: number): string {
  let updated = openTag;

  if (!/\bxmlns=/.test(updated)) {
    updated = updated.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  if (!/\bwidth=/.test(updated)) {
    updated = updated.replace('<svg', `<svg width="${width}"`);
  }
  if (!/\bheight=/.test(updated)) {
    updated = updated.replace('<svg', `<svg height="${height}"`);
  }
  if (!/\bviewBox=/.test(updated)) {
    updated = updated.replace('<svg', `<svg viewBox="0 0 ${width} ${height}"`);
  }
  if (/\boverflow=/.test(updated)) {
    updated = updated.replace(/\boverflow=(['"]).*?\1/i, 'overflow="visible"');
  } else {
    updated = updated.replace('<svg', '<svg overflow="visible"');
  }

  return updated;
}

export type InputType = 'full-html' | 'legacy-svg' | 'bare-jsonc' | 'unknown';

/**
 * Determine whether the file is a full .plot.html, legacy .plot.svg, bare JSONC, or unrecognized.
 */
export function detectInputType(text: string): InputType {
  const trimmed = text.trim();

  if (trimmed.startsWith('<')) {
    if (/<html[\s>]/i.test(trimmed) || /<!doctype\s+html/i.test(trimmed)) {
      return extractJsoncFromHtml(trimmed) !== null ? 'full-html' : 'unknown';
    }

    if (/<svg[\s>]/i.test(trimmed)) {
      return 'legacy-svg';
    }

    return 'unknown';
  }

  // Try parsing as JSONC and check for a data array
  try {
    const errors: jsonc.ParseError[] = [];
    const parsed = jsonc.parse(trimmed, errors) as { data?: unknown };
    if (errors.length === 0 && parsed && Array.isArray(parsed.data)) {
      return 'bare-jsonc';
    }
  } catch {
    // fall through
  }

  return 'unknown';
}

function parseChartDocumentMeta(jsoncStr: string): { width: number; height: number; title: string } {
  let width = 800;
  let height = 500;
  let title = 'orz-plot chart';

  try {
    const parsed = jsonc.parse(jsoncStr) as {
      layout?: { width?: number; height?: number; title?: string | { text?: string } };
    };
    width = parsed?.layout?.width ?? width;
    height = parsed?.layout?.height ?? height;
    const rawTitle = typeof parsed?.layout?.title === 'string'
      ? parsed.layout.title
      : parsed?.layout?.title?.text;
    if (typeof rawTitle === 'string' && rawTitle.trim() !== '') {
      title = rawTitle;
    }
  } catch {
    // Keep defaults.
  }

  return { width, height, title };
}

function escapeScriptText(text: string): string {
  return text.replace(/<\/script/gi, '<\\/script');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
