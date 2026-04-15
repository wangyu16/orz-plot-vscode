import * as jsonc from 'jsonc-parser';
import type { HostToWebviewMessage, SaveFormat, WebviewToHostMessage } from '../shared/messages';
import { setupMonaco } from './monaco';
import { setupRenderer } from './renderer';
import type { PlotlyFigure } from './renderer';
import * as monaco from 'monaco-editor';

// Must be set before monaco.editor.create() is called
// @ts-expect-error – global injected by extension host HTML
const g = window.__orzPlot as { monacoEditorWorkerUri: string; monacoJsonWorkerUri: string };
window.MonacoEnvironment = {
  getWorkerUrl(_moduleId: string, label: string): string {
    if (label === 'json') return g.monacoJsonWorkerUri;
    return g.monacoEditorWorkerUri;
  },
};

const vscode = acquireVsCodeApi();
const editorPane = document.getElementById('editor-pane')!;
const root = document.getElementById('root')!;
const splitter = document.getElementById('splitter') as HTMLDivElement;
const plotContainer = document.getElementById('plot-container')!;
const statusBar = document.getElementById('status-bar')!;
const saveButton = document.getElementById('save-btn') as HTMLButtonElement;
const exportButton = document.getElementById('export-btn') as HTMLButtonElement;
const zoomSelect = document.getElementById('zoom-select') as HTMLSelectElement;

let isHydration = false;
let saveFormat: SaveFormat = 'html';
let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let previewZoom = 100;

// Set up renderer and Monaco editor
const renderer = setupRenderer(plotContainer);
const editor = setupMonaco(editorPane, '');
const viewState = (vscode.getState() as { editorWidthPercent?: number; previewZoom?: number } | undefined) ?? {};

applyEditorWidthPercent(viewState.editorWidthPercent ?? 50);
applyPreviewZoom(viewState.previewZoom ?? 100);

// Debounced live preview on Monaco changes
editor.onDidChangeModelContent(() => {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => tryRender(editor.getValue()), 400);
});

// Ctrl+S / Cmd+S → save
window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 's') {
    e.preventDefault();
    triggerSave();
  }
});

saveButton.addEventListener('click', () => triggerSave());
exportButton.addEventListener('click', () => triggerSecondaryExport());
splitter.addEventListener('pointerdown', beginSplitDrag);
zoomSelect.addEventListener('change', () => {
  applyPreviewZoom(parseInt(zoomSelect.value, 10));
  tryRender(editor.getValue());
});

function triggerSave(): void {
  const parsed = parseCurrentFigure(editor.getValue());
  if (!parsed) {
    setStatus('Cannot save — JSON parse error.', true);
    return;
  }

  renderer.renderChart(parsed.figure, previewZoom).then((artifacts) => {
    const msg: WebviewToHostMessage = {
      type: 'saveDocument',
      jsonc: parsed.text,
      renderedHtml: artifacts.renderedHtml,
      svgText: artifacts.svgText,
    };
    vscode.postMessage(msg);
    setStatus('Saved.', false);
  }).catch((err: unknown) => {
    setStatus(`Save error: ${String(err)}`, true);
  });
}

function triggerExportSvg(): void {
  const parsed = parseCurrentFigure(editor.getValue());
  if (!parsed) {
    setStatus('Cannot export SVG — JSON parse error.', true);
    return;
  }

  setStatus('Preparing SVG export…', false);
  renderer.renderChart(parsed.figure, previewZoom).then((artifacts) => {
    const msg: WebviewToHostMessage = {
      type: 'exportSvg',
      jsonc: parsed.text,
      svgText: artifacts.svgText,
    };
    vscode.postMessage(msg);
    setStatus('SVG export ready.', false);
  }).catch((err: unknown) => {
    setStatus(`SVG export error: ${String(err)}`, true);
  });
}

function triggerExportHtml(): void {
  const parsed = parseCurrentFigure(editor.getValue());
  if (!parsed) {
    setStatus('Cannot export HTML — JSON parse error.', true);
    return;
  }

  setStatus('Preparing HTML export…', false);
  renderer.renderChart(parsed.figure, previewZoom).then((artifacts) => {
    const msg: WebviewToHostMessage = {
      type: 'exportHtml',
      jsonc: parsed.text,
      renderedHtml: artifacts.renderedHtml,
    };
    vscode.postMessage(msg);
    setStatus('HTML export ready.', false);
  }).catch((err: unknown) => {
    setStatus(`HTML export error: ${String(err)}`, true);
  });
}

function triggerSecondaryExport(): void {
  if (saveFormat === 'svg') {
    triggerExportHtml();
    return;
  }

  triggerExportSvg();
}

function tryRender(text: string): void {
  if (text.trim() === '') return;
  const parsed = parseCurrentFigure(text);
  if (!parsed) {
    const errors: jsonc.ParseError[] = [];
    jsonc.parse(text, errors);
    const msg = errors.length > 0
      ? `Parse error at offset ${errors[0].offset}: ${jsonc.printParseErrorCode(errors[0].error)}`
      : 'Missing required "data" array.';
    setStatus(msg, true);
    return;
  }
  setStatus('Rendering…', false);
  renderer.renderChart(parsed.figure, previewZoom).then((artifacts) => {
    setStatus('', false);
    if (isHydration) {
      isHydration = false;
      const msg: WebviewToHostMessage = {
        type: 'hydrationComplete',
        jsonc: parsed.text,
        renderedHtml: artifacts.renderedHtml,
        svgText: artifacts.svgText,
      };
      vscode.postMessage(msg);
    }
  }).catch((err: unknown) => {
    setStatus(`Render error: ${String(err)}`, true);
  });
}

function parseCurrentFigure(text: string): { text: string; figure: PlotlyFigure } | null {
  const errors: jsonc.ParseError[] = [];
  const figure = jsonc.parse(text, errors) as PlotlyFigure | null;
  if (errors.length > 0 || !figure || !Array.isArray(figure.data)) {
    return null;
  }
  return { text, figure };
}

function setStatus(text: string, isError: boolean): void {
  statusBar.textContent = text;
  statusBar.className = isError ? 'error' : '';
}

function beginSplitDrag(event: PointerEvent): void {
  event.preventDefault();
  splitter.setPointerCapture(event.pointerId);
  document.body.style.cursor = 'col-resize';

  const onMove = (moveEvent: PointerEvent) => {
    const rect = root.getBoundingClientRect();
    const rawPercent = ((moveEvent.clientX - rect.left) / rect.width) * 100;
    applyEditorWidthPercent(Math.max(20, Math.min(80, rawPercent)));
  };

  const onEnd = () => {
    splitter.releasePointerCapture(event.pointerId);
    splitter.removeEventListener('pointermove', onMove);
    splitter.removeEventListener('pointerup', onEnd);
    splitter.removeEventListener('pointercancel', onEnd);
    document.body.style.cursor = '';
  };

  splitter.addEventListener('pointermove', onMove);
  splitter.addEventListener('pointerup', onEnd);
  splitter.addEventListener('pointercancel', onEnd);
}

function applyEditorWidthPercent(percent: number): void {
  root.style.setProperty('--editor-width', `${percent}%`);
  vscode.setState({ ...(vscode.getState() as Record<string, unknown> | undefined), editorWidthPercent: percent });
}

function applyPreviewZoom(zoom: number): void {
  previewZoom = zoom;
  // Sync the select element to the stored value (needed on init)
  zoomSelect.value = String(zoom);
  vscode.setState({ ...(vscode.getState() as Record<string, unknown> | undefined), previewZoom: zoom });
}

// Messages from extension host
window.addEventListener('message', (event) => {
  const msg = event.data as HostToWebviewMessage;

  if (msg.type === 'init') {
    isHydration = msg.isHydration;
    saveFormat = msg.saveFormat;
    updateActionLabels(saveFormat);
    if (msg.jsonc.trim() === '') {
      showTemplateGallery(msg.templates, (selected) => {
        isHydration = false;
        editor.setValue(selected);
        tryRender(selected);
      });
    } else {
      editor.setValue(msg.jsonc);
      tryRender(msg.jsonc);
    }
  }

  if (msg.type === 'externalEdit') {
    const model = editor.getModel();
    if (model) {
      model.pushEditOperations(
        [],
        [{ range: model.getFullModelRange(), text: msg.jsonc }],
        () => null
      );
    }
    tryRender(msg.jsonc);
  }
});

// Signal to the extension host that scripts are loaded and the message listener is active
vscode.postMessage({ type: 'ready' } as WebviewToHostMessage);

function updateActionLabels(nextSaveFormat: SaveFormat): void {
  saveButton.textContent = nextSaveFormat === 'svg' ? 'Save .plot.svg' : 'Save .plot.html';
  exportButton.textContent = nextSaveFormat === 'svg' ? 'Export HTML' : 'Export SVG';
}

function showTemplateGallery(
  templates: { name: string; jsonc: string }[],
  onSelect: (selectedJsonc: string) => void
): void {
  const gallery = document.createElement('div');
  gallery.id = 'template-gallery';
  gallery.innerHTML = '<h2>New chart — choose a template</h2><div class="template-grid"></div>';
  const grid = gallery.querySelector('.template-grid')!;

  for (const t of templates) {
    const btn = document.createElement('button');
    btn.className = 'template-btn';
    btn.textContent = t.name;
    btn.addEventListener('click', () => {
      gallery.remove();
      onSelect(t.jsonc);
    });
    grid.appendChild(btn);
  }

  plotContainer.appendChild(gallery);
}

// VS Code API declaration
declare function acquireVsCodeApi(): {
  postMessage(msg: WebviewToHostMessage): void;
  getState(): unknown;
  setState(state: unknown): void;
};
