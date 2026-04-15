import Plotly from 'plotly.js';

export interface PlotlyFigure {
  data: Plotly.Data[];
  layout?: Partial<Plotly.Layout>;
  config?: Partial<Plotly.Config>;
}

export interface RenderArtifacts {
  renderedHtml: string;
  svgText: string;
  width: number;
  height: number;
}

export interface Renderer {
  renderChart(figure: PlotlyFigure, zoomPercent?: number): Promise<RenderArtifacts>;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

export function setupRenderer(container: HTMLElement): Renderer {
  // Persistent plot div inside the container
  const plotDiv = document.createElement('div');
  plotDiv.style.cssText = 'width: 100%;';  // height set per-render in renderChart
  container.appendChild(plotDiv);

  // Offscreen container for fixed-dimension export captures (when layout specifies explicit size)
  const captureWrapper = document.createElement('div');
  captureWrapper.style.cssText = 'position:fixed;left:-99999px;top:0;visibility:hidden;pointer-events:none;overflow:visible;';
  document.body.appendChild(captureWrapper);
  const captureDiv = document.createElement('div');
  captureWrapper.appendChild(captureDiv);
  let captureInitialized = false;

  let initialized = false;
  let resizeQueued = false;
  // True when the current figure has explicit layout dimensions.
  // The ResizeObserver only drives responsive resize for figures without fixed dims.
  let hasExplicitDims = false;

  const resizeObserver = new ResizeObserver(() => {
    if (!initialized || resizeQueued || hasExplicitDims) return;
    resizeQueued = true;
    requestAnimationFrame(() => {
      resizeQueued = false;
      (Plotly.Plots.resize(plotDiv) as unknown as Promise<void>).catch(() => {
        // Ignore transient resize failures while the plot is still initializing.
      });
    });
  });
  resizeObserver.observe(container);

  async function renderChart(figure: PlotlyFigure, zoomPercent = 100): Promise<RenderArtifacts> {
    const config: Partial<Plotly.Config> = {
      responsive: true,
      displayModeBar: false,
      ...figure.config,
    };

    // Pre-process: fix mixed LaTeX+text strings before Plotly sees them
    const processed = preprocessFigure(figure);

    const exportWidth = figure.layout?.width as number | undefined;
    const exportHeight = figure.layout?.height as number | undefined;

    hasExplicitDims = exportWidth !== undefined && exportHeight !== undefined;

    if (hasExplicitDims) {
      // Scale the preview to the requested zoom level; the container scrolls for overflow.
      const scale = zoomPercent / 100;
      const previewW = Math.round(exportWidth! * scale);
      const previewH = Math.round(exportHeight! * scale);
      plotDiv.style.width = `${previewW}px`;
      plotDiv.style.height = `${previewH}px`;
      const previewLayout = { ...processed.layout, width: previewW, height: previewH };

      if (!initialized) {
        await Plotly.newPlot(plotDiv, processed.data, previewLayout, config);
        initialized = true;
      } else {
        await Plotly.react(plotDiv, processed.data, previewLayout, config);
      }
    } else {
      // No explicit dimensions — fill the container responsively.
      plotDiv.style.width = '100%';
      plotDiv.style.height = '100%';
      const previewLayout: Partial<Plotly.Layout> = { ...processed.layout };
      delete previewLayout.width;
      delete previewLayout.height;

      if (!initialized) {
        await Plotly.newPlot(plotDiv, processed.data, previewLayout, config);
        initialized = true;
      } else {
        await Plotly.react(plotDiv, processed.data, previewLayout, config);
      }
    }

    // Plotly may populate the infolayer (title, legend, annotations) in deferred
    // microtasks / animation frames AFTER the Promise resolves.
    // Wait up to ~500 ms for the infolayer to gain children, then fall back.
    await waitForInfolayer(plotDiv);
    await ensureMathLayers(plotDiv);

    // If the figure has explicit layout dimensions, capture from an offscreen
    // render at those dimensions so the exported SVG/HTML matches the intended size.
    if (exportWidth !== undefined || exportHeight !== undefined) {
      const w = exportWidth ?? Math.round(container.clientWidth);
      const h = exportHeight ?? Math.round(container.clientHeight);
      captureDiv.style.width = `${w}px`;
      captureDiv.style.height = `${h}px`;

      const captureConfig: Partial<Plotly.Config> = { displayModeBar: false, ...figure.config };
      if (!captureInitialized) {
        await Plotly.newPlot(captureDiv, processed.data, processed.layout ?? {}, captureConfig);
        captureInitialized = true;
      } else {
        await Plotly.react(captureDiv, processed.data, processed.layout ?? {}, captureConfig);
      }
      await waitForInfolayer(captureDiv);
      await ensureMathLayers(captureDiv);
      return captureRenderArtifacts(captureDiv);
    }

    return captureRenderArtifacts(plotDiv);
  }

  return { renderChart };
}

/**
 * Poll until the infolayer (title, legend, annotations) has children, indicating
 * Plotly has completed its deferred post-render work. Falls back after ~500 ms.
 */
async function waitForInfolayer(plotDiv: HTMLElement): Promise<void> {
  for (let i = 0; i < 30; i++) {
    const infoLayer = plotDiv.querySelector('.infolayer');
    if (infoLayer && infoLayer.children.length > 0) return;
    await new Promise<void>(r => requestAnimationFrame(() => r()));
  }
}

async function ensureMathLayers(plotDiv: HTMLElement): Promise<void> {
  if (!containsMathText(plotDiv)) return;

  if (!hasRenderedMath(plotDiv)) {
    const mathJax = (window as Window & { MathJax?: { typesetPromise?: (nodes?: Element[]) => Promise<void> } }).MathJax;
    if (mathJax?.typesetPromise) {
      await mathJax.typesetPromise([plotDiv]);
    }
  }

  for (let i = 0; i < 20; i++) {
    if (hasRenderedMath(plotDiv)) return;
    await new Promise<void>(r => requestAnimationFrame(() => r()));
  }
}

function containsMathText(plotDiv: HTMLElement): boolean {
  return Array.from(plotDiv.querySelectorAll<SVGTextElement>('text[data-unformatted]')).some((node) => {
    const raw = node.getAttribute('data-unformatted') ?? '';
    return raw.includes('$');
  });
}

function hasRenderedMath(plotDiv: HTMLElement): boolean {
  return plotDiv.querySelector('[class$="-math-group"] svg, .legendtext-math-group svg') !== null;
}

function captureRenderArtifacts(plotDiv: HTMLElement): RenderArtifacts {
  const mainSvg = plotDiv.querySelector<SVGSVGElement>('.main-svg');
  if (!mainSvg) {
    throw new Error('Plotly did not produce a .main-svg element.');
  }

  const width = parseSvgDimension(mainSvg.getAttribute('width')) ?? Math.round(plotDiv.clientWidth) ?? 800;
  const height = parseSvgDimension(mainSvg.getAttribute('height')) ?? Math.round(plotDiv.clientHeight) ?? 500;

  const staticFrame = buildStaticPlotFrame(plotDiv, width, height);
  const renderedHtml = staticFrame.outerHTML;
  const exportedWidth = (parsePixelSize(staticFrame.style.width) ?? staticFrame.offsetWidth) || width;
  const exportedHeight = (parsePixelSize(staticFrame.style.height) ?? staticFrame.offsetHeight) || height;
  const svgText = buildExportSvg(staticFrame, exportedWidth, exportedHeight);

  return {
    renderedHtml,
    svgText,
    width: exportedWidth,
    height: exportedHeight,
  };
}

function buildStaticPlotFrame(plotDiv: HTMLElement, width: number, height: number): HTMLElement {
  const svgContainer = plotDiv.querySelector<HTMLElement>('.svg-container');
  if (!svgContainer) {
    throw new Error('Plotly did not produce a .svg-container element.');
  }

  const frame = document.createElement('div');
  frame.id = 'orz-chart-rendered';
  frame.className = 'orz-plot-frame';
  frame.style.overflow = 'visible';

  const bounds = measureStaticBounds(svgContainer, width, height);
  frame.style.width = `${bounds.width}px`;
  frame.style.height = `${bounds.height}px`;

  for (const child of Array.from(svgContainer.children)) {
    if (!(child instanceof SVGSVGElement)) continue;
    if (!shouldKeepSvgLayer(child)) continue;

    const clone = child.cloneNode(true) as SVGSVGElement;
    sanitizeSvgLayer(clone, bounds.offsetX, bounds.offsetY);
    frame.appendChild(clone);
  }

  if (frame.children.length === 0) {
    throw new Error('No static SVG layers were available for export.');
  }

  return frame;
}

function measureStaticBounds(svgContainer: HTMLElement, width: number, height: number): {
  width: number;
  height: number;
  offsetX: number;
  offsetY: number;
} {
  const containerRect = svgContainer.getBoundingClientRect();
  let minLeft = 0;
  let minTop = 0;
  let maxRight = width;
  let maxBottom = height;

  for (const node of Array.from(svgContainer.querySelectorAll<SVGGraphicsElement>('*'))) {
    if (!(node instanceof SVGGraphicsElement)) continue;
    const computed = window.getComputedStyle(node);
    if (computed.display === 'none' || computed.visibility === 'hidden') continue;

    const rect = node.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) continue;

    minLeft = Math.min(minLeft, rect.left - containerRect.left);
    minTop = Math.min(minTop, rect.top - containerRect.top);
    maxRight = Math.max(maxRight, rect.right - containerRect.left);
    maxBottom = Math.max(maxBottom, rect.bottom - containerRect.top);
  }

  const padding = 4;
  minLeft -= padding;
  minTop -= padding;
  maxRight += padding;
  maxBottom += padding;

  return {
    width: Math.ceil(maxRight - minLeft),
    height: Math.ceil(maxBottom - minTop),
    offsetX: Math.ceil(-minLeft),
    offsetY: Math.ceil(-minTop),
  };
}

function shouldKeepSvgLayer(svg: SVGSVGElement): boolean {
  return svg.querySelector(
    '.cartesianlayer, .polarlayer, .ternarylayer, .geolayer, .pielayer, .funnelarealayer, .sunburstlayer, .treemaplayer, .iciclelayer, .infolayer, .indicatorlayer, .bglayer, .glimages'
  ) !== null;
}

function sanitizeSvgLayer(svg: SVGSVGElement, offsetX: number, offsetY: number): void {
  svg.setAttribute('overflow', 'visible');
  svg.setAttribute(
    'style',
    mergeInlineStyle(
      svg.getAttribute('style'),
      `position:absolute;left:${offsetX}px;top:${offsetY}px;display:block;overflow:visible;`
    )
  );

  for (const selector of ['.draglayer', '.hoverlayer', '.zoomlayer', '.selectionlayer', '.menulayer']) {
    for (const node of Array.from(svg.querySelectorAll(selector))) {
      node.remove();
    }
  }
}

function buildExportSvg(staticFrame: HTMLElement, width: number, height: number): string {
  const root = document.createElementNS(SVG_NS, 'svg');
  root.setAttribute('xmlns', SVG_NS);
  root.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  root.setAttribute('width', String(width));
  root.setAttribute('height', String(height));
  root.setAttribute('viewBox', `0 0 ${width} ${height}`);
  root.setAttribute('overflow', 'visible');

  for (const child of Array.from(staticFrame.children)) {
    if (!(child instanceof SVGSVGElement)) continue;
    const clone = child.cloneNode(true) as SVGSVGElement;
    prepareSvgLayerForExport(clone);
    root.appendChild(clone);
  }

  return new XMLSerializer().serializeToString(root);
}

function prepareSvgLayerForExport(svg: SVGSVGElement): void {
  const style = svg.getAttribute('style') ?? '';
  const left = extractPixelFromStyle(style, 'left');
  const top = extractPixelFromStyle(style, 'top');

  if (left !== null) {
    svg.setAttribute('x', String(left));
  }
  if (top !== null) {
    svg.setAttribute('y', String(top));
  }
  svg.setAttribute('overflow', 'visible');

  const remainingStyle = stripPositioningStyle(style);
  if (remainingStyle) {
    svg.setAttribute('style', remainingStyle);
  } else {
    svg.removeAttribute('style');
  }
}

function mergeInlineStyle(existing: string | null, computed: string): string {
  if (!existing || existing.trim() === '') return computed;
  return `${existing.trim().replace(/;?$/, ';')}${computed}`;
}

function parseSvgDimension(value: string | null): number | null {
  if (!value) return null;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function parsePixelSize(value: string | null): number | null {
  if (!value) return null;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function extractPixelFromStyle(style: string, property: 'left' | 'top'): number | null {
  const match = style.match(new RegExp(`${property}\\s*:\\s*(-?\\d+(?:\\.\\d+)?)px`, 'i'));
  if (!match) return null;
  const parsed = Number.parseFloat(match[1]);
  return Number.isFinite(parsed) ? parsed : null;
}

function stripPositioningStyle(style: string): string {
  const cleaned = style
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .filter((part) => !/^(position|left|top|display|overflow)\s*:/i.test(part));

  return cleaned.join(';');
}

/**
 * Plotly's MathJax integration passes the entire text string to tex2svg(),
 * which is a direct LaTeX converter — it renders $...$ blocks and silently
 * discards any text that sits outside them. For example "$t$ (s)" renders
 * only the "t" and drops the " (s)".
 *
 * Fix: when a string mixes LaTeX blocks with surrounding plain text, rewrite
 * it as a single LaTeX expression with the text portions wrapped in \text{}.
 *
 *   "$t$ (s)"             →  "$t\text{ (s)}$"
 *   "$[A]$ (mol L⁻¹)"    →  "$[A]\text{ (mol L⁻¹)}$"
 *   "Conc. $[A]$ at $t$" →  "$\text{Conc. }[A]\text{ at }t$"
 *   "$k_{cat}$"           →  "$k_{cat}$"    (pure math — unchanged)
 *   "Temperature (°C)"    →  "Temperature (°C)"   (no LaTeX — unchanged)
 *   "$$\frac{dC}{dt}$$"  →  unchanged (display math left alone)
 */
export function normalizeMathText(str: string): string {
  // No dollar signs → no LaTeX, return as-is
  if (!str.includes('$')) return str;

  // Display math $$...$$ is always used standalone; don't rewrite it
  if (str.includes('$$')) return str;

  type Seg = { math: boolean; content: string };
  const segments: Seg[] = [];
  let i = 0;

  while (i < str.length) {
    const dollarPos = str.indexOf('$', i);
    if (dollarPos === -1) {
      // Trailing text after the last math block
      segments.push({ math: false, content: str.slice(i) });
      break;
    }
    // Text before this math block
    if (dollarPos > i) {
      segments.push({ math: false, content: str.slice(i, dollarPos) });
    }
    // Find the closing $
    const closePos = str.indexOf('$', dollarPos + 1);
    if (closePos === -1) {
      // Unclosed $ — treat remainder as plain text
      segments.push({ math: false, content: str.slice(dollarPos) });
      break;
    }
    segments.push({ math: true, content: str.slice(dollarPos + 1, closePos) });
    i = closePos + 1;
  }

  // Only rewrite if there is non-whitespace text alongside math
  const hasOuterText = segments.some(s => !s.math && s.content.trim() !== '');
  const hasMath = segments.some(s => s.math);
  if (!hasMath || !hasOuterText) return str;

  // Build one unified LaTeX expression: math stays as-is, text wrapped in \text{}
  const parts = segments.map(s => {
    if (s.math) return s.content;
    if (!s.content) return '';
    // Escape LaTeX special characters that would break \text{}: { } \
    const escaped = s.content
      .replace(/\\/g, '\\backslash ')
      .replace(/\{/g, '\\{')
      .replace(/\}/g, '\\}');
    return `\\text{${escaped}}`;
  });

  return `$${parts.join('')}$`;
}

/** Recursively walk a figure object and apply normalizeMathText to all strings. */
function preprocessFigure(figure: PlotlyFigure): PlotlyFigure {
  return walkStrings(figure, normalizeMathText) as PlotlyFigure;
}

function walkStrings(value: unknown, fn: (s: string) => string): unknown {
  if (typeof value === 'string') return fn(value);
  if (Array.isArray(value)) return value.map(v => walkStrings(v, fn));
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = walkStrings(v, fn);
    }
    return out;
  }
  return value;
}
