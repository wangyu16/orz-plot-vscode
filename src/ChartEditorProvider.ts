import * as vscode from 'vscode';
import { extractJsonc, buildHtmlDocument, buildSvgDocument, detectInputType } from './parser';
import type { HostToWebviewMessage, SaveFormat, WebviewToHostMessage, TemplateEntry } from './shared/messages';

// Templates bundled via esbuild text loader
import barTemplate from './templates/bar.jsonc';
import lineTemplate from './templates/line.jsonc';
import scatterTemplate from './templates/scatter.jsonc';
import pieTemplate from './templates/pie.jsonc';
import heatmapTemplate from './templates/heatmap.jsonc';
import histogramTemplate from './templates/histogram.jsonc';
import areaTemplate from './templates/area.jsonc';

const TEMPLATES: TemplateEntry[] = [
  { name: 'Bar', jsonc: barTemplate },
  { name: 'Line', jsonc: lineTemplate },
  { name: 'Scatter', jsonc: scatterTemplate },
  { name: 'Pie', jsonc: pieTemplate },
  { name: 'Heatmap', jsonc: heatmapTemplate },
  { name: 'Histogram', jsonc: histogramTemplate },
  { name: 'Area', jsonc: areaTemplate },
];

export class ChartEditorProvider implements vscode.CustomTextEditorProvider {
  constructor(private readonly context: vscode.ExtensionContext) {}

  async resolveCustomTextEditor(
    document: vscode.TextDocument,
    webviewPanel: vscode.WebviewPanel,
    _token: vscode.CancellationToken
  ): Promise<void> {
    const webview = webviewPanel.webview;
    const distWebviewDir = vscode.Uri.joinPath(this.context.extensionUri, 'dist', 'webview');

    webview.options = {
      enableScripts: true,
      localResourceRoots: [distWebviewDir],
    };

    webview.html = this.getHtmlForWebview(webview);

    // Guard: suppress externalEdit echo after our own writes
    let suppressNextChange = false;

    // Determine initial content
    const text = document.getText().trim();
    const saveFormat = this.getSaveFormat(document.uri);
    const inputType = text === '' ? 'bare-jsonc' : detectInputType(text);
    let jsoncStr: string;
    let isHydration: boolean;

    if (inputType === 'full-html' || inputType === 'legacy-svg') {
      jsoncStr = extractJsonc(text) ?? '';
      isHydration = false;
    } else if (inputType === 'bare-jsonc') {
      jsoncStr = text === '' ? '' : text;
      isHydration = text !== '';
    } else {
      // Unknown — show error state but don't modify file
      jsoncStr = '';
      isHydration = false;
    }

    // Defer init until the webview signals it's ready (avoids race on VS Code restart)
    const initMsg: HostToWebviewMessage = {
      type: 'init',
      jsonc: jsoncStr,
      isHydration,
      saveFormat,
      templates: TEMPLATES,
    };
    let pendingInit: HostToWebviewMessage | null = initMsg;

    // Sync external edits (e.g. from AI agent writing to the file)
    const changeSubscription = vscode.workspace.onDidChangeTextDocument((e) => {
      if (e.document.uri.toString() !== document.uri.toString()) return;
      if (e.contentChanges.length === 0) return;
      if (suppressNextChange) { suppressNextChange = false; return; }

      const newText = document.getText().trim();
      const type = detectInputType(newText);
      let newJsonc: string;
      if (type === 'full-html' || type === 'legacy-svg') {
        newJsonc = extractJsonc(newText) ?? '';
      } else if (type === 'bare-jsonc') {
        newJsonc = newText;
      } else {
        return; // Don't sync unrecognized content
      }

      const msg: HostToWebviewMessage = { type: 'externalEdit', jsonc: newJsonc };
      webview.postMessage(msg);
    });

    // Handle messages from webview
    const messageSubscription = webview.onDidReceiveMessage(async (msg: WebviewToHostMessage) => {
      switch (msg.type) {
        case 'ready':
          // Webview scripts have loaded — now safe to send init
          if (pendingInit) { webview.postMessage(pendingInit); pendingInit = null; }
          break;

        case 'saveDocument':
          suppressNextChange = true;
          await this.applyEdit(document, msg.jsonc, msg.renderedHtml, msg.svgText);
          break;

        case 'hydrationComplete':
          suppressNextChange = true;
          await this.applyEdit(document, msg.jsonc, msg.renderedHtml, msg.svgText);
          vscode.window.showInformationMessage(
            `orz-plot: Hydrated bare JSON into a complete ${this.getSaveTargetLabel(document.uri)} file.`
          );
          break;

        case 'exportSvg':
          await this.exportSvg(document, msg.jsonc, msg.svgText);
          break;

        case 'exportHtml':
          await this.exportHtml(document, msg.jsonc, msg.renderedHtml);
          break;

        case 'error':
          vscode.window.showErrorMessage(`orz-plot: ${msg.message}`);
          break;
      }
    });

    webviewPanel.onDidDispose(() => {
      changeSubscription.dispose();
      messageSubscription.dispose();
    });
  }

  private async applyEdit(
    document: vscode.TextDocument,
    jsoncStr: string,
    renderedHtml: string,
    svgText: string
  ): Promise<void> {
    const nextText = this.getSaveFormat(document.uri) === 'svg'
      ? buildSvgDocument(jsoncStr, svgText)
      : buildHtmlDocument(jsoncStr, renderedHtml);
    const edit = new vscode.WorkspaceEdit();
    edit.replace(
      document.uri,
      new vscode.Range(0, 0, document.lineCount, 0),
      nextText
    );
    await vscode.workspace.applyEdit(edit);
    await document.save();
  }

  private async exportSvg(
    document: vscode.TextDocument,
    jsoncStr: string,
    svgText: string
  ): Promise<void> {
    const targetUri = await vscode.window.showSaveDialog({
      defaultUri: this.getExportUri(document.uri, 'svg'),
      filters: { 'SVG image': ['svg'] },
      saveLabel: 'Export SVG',
    });
    if (!targetUri) return;

    const fullSvg = buildSvgDocument(jsoncStr, svgText);
    await vscode.workspace.fs.writeFile(targetUri, new TextEncoder().encode(fullSvg));
    vscode.window.showInformationMessage(`orz-plot: Exported SVG to ${targetUri.fsPath}`);
  }

  private async exportHtml(
    document: vscode.TextDocument,
    jsoncStr: string,
    renderedHtml: string
  ): Promise<void> {
    const targetUri = await vscode.window.showSaveDialog({
      defaultUri: this.getExportUri(document.uri, 'html'),
      filters: { 'HTML document': ['html'] },
      saveLabel: 'Export HTML',
    });
    if (!targetUri) return;

    const fullHtml = buildHtmlDocument(jsoncStr, renderedHtml);
    await vscode.workspace.fs.writeFile(targetUri, new TextEncoder().encode(fullHtml));
    vscode.window.showInformationMessage(`orz-plot: Exported HTML to ${targetUri.fsPath}`);
  }

  private getExportUri(sourceUri: vscode.Uri, extension: 'svg' | 'html'): vscode.Uri {
    const sourcePath = sourceUri.fsPath;
    const nextPath = sourcePath.endsWith('.plot.html')
      ? sourcePath.replace(/\.plot\.html$/i, `.plot.${extension}`)
      : sourcePath.endsWith('.plot.svg')
        ? sourcePath.replace(/\.plot\.svg$/i, `.plot.${extension}`)
        : sourcePath.replace(/\.[^.]+$/i, `.${extension}`);
    return vscode.Uri.file(nextPath);
  }

  private getSaveFormat(uri: vscode.Uri): SaveFormat {
    return uri.fsPath.toLowerCase().endsWith('.plot.svg') ? 'svg' : 'html';
  }

  private getSaveTargetLabel(uri: vscode.Uri): '.plot.html' | '.plot.svg' {
    return this.getSaveFormat(uri) === 'svg' ? '.plot.svg' : '.plot.html';
  }

  private getHtmlForWebview(webview: vscode.Webview): string {
    const nonce = getNonce();
    const csp = webview.cspSource;
    const distWebviewDir = vscode.Uri.joinPath(this.context.extensionUri, 'dist', 'webview');

    const indexUri = webview.asWebviewUri(
      vscode.Uri.joinPath(distWebviewDir, 'index.js')
    );
    const indexCssUri = webview.asWebviewUri(
      vscode.Uri.joinPath(distWebviewDir, 'index.css')
    );
    const editorWorkerUri = webview.asWebviewUri(
      vscode.Uri.joinPath(distWebviewDir, 'editor.worker.js')
    );
    const jsonWorkerUri = webview.asWebviewUri(
      vscode.Uri.joinPath(distWebviewDir, 'json.worker.js')
    );
    const mathJaxUri = webview.asWebviewUri(
      vscode.Uri.joinPath(distWebviewDir, 'mathjax', 'tex-svg.js')
    );

    return `<!DOCTYPE html>
<html lang="en" data-vscode-theme-kind="">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="
    default-src 'none';
    script-src ${csp} 'nonce-${nonce}';
    style-src ${csp} 'unsafe-inline';
    font-src ${csp};
    img-src ${csp} data:;
    connect-src ${csp};
    worker-src ${csp} blob:;
  ">
  <title>Plot Chart Editor</title>
  <link rel="stylesheet" href="${indexCssUri}">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 100%; height: 100%; overflow: hidden; }
    #root { --editor-width: 50%; display: flex; width: 100%; height: 100%; }
    #editor-pane {
      flex: 0 0 var(--editor-width);
      min-width: 220px;
      height: 100%;
      border-right: 1px solid var(--vscode-editorWidget-border, #454545);
    }
    #splitter {
      flex: 0 0 6px;
      cursor: col-resize;
      background: var(--vscode-editorWidget-border, #454545);
      opacity: 0.45;
      transition: opacity 120ms ease;
    }
    #splitter:hover { opacity: 1; }
    #preview-pane { flex: 1; min-width: 260px; height: 100%; overflow: auto; display: flex; flex-direction: column; }
    #action-bar {
      display: flex; gap: 8px; align-items: center; padding: 8px;
      border-bottom: 1px solid var(--vscode-editorWidget-border, #454545);
      background: var(--vscode-sideBar-background);
    }
    .action-btn {
      border: 1px solid var(--vscode-button-border, transparent);
      background: var(--vscode-button-secondaryBackground);
      color: var(--vscode-button-secondaryForeground);
      padding: 4px 10px; border-radius: 4px; cursor: pointer;
      font-family: var(--vscode-font-family); font-size: 12px;
    }
    .action-btn:hover { background: var(--vscode-button-secondaryHoverBackground); }
    .zoom-select {
      border: 1px solid var(--vscode-button-border, transparent);
      background: var(--vscode-button-secondaryBackground);
      color: var(--vscode-button-secondaryForeground);
      padding: 4px 6px; border-radius: 4px; cursor: pointer;
      font-family: var(--vscode-font-family); font-size: 12px;
    }
    .zoom-label { font-size: 12px; color: var(--vscode-descriptionForeground); font-family: var(--vscode-font-family); }
    #plot-container { flex: 1; overflow: auto; }
    #status-bar { font-size: 12px; padding: 4px 8px; color: var(--vscode-descriptionForeground); font-family: var(--vscode-font-family); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    #status-bar.error { color: var(--vscode-errorForeground); }
    #template-gallery { padding: 16px; font-family: var(--vscode-font-family); }
    #template-gallery h2 { font-size: 14px; margin-bottom: 12px; color: var(--vscode-foreground); }
    .template-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 8px; }
    .template-btn {
      padding: 10px 8px; border: 1px solid var(--vscode-button-border, transparent);
      background: var(--vscode-button-secondaryBackground);
      color: var(--vscode-button-secondaryForeground);
      cursor: pointer; border-radius: 4px; font-size: 12px;
      font-family: var(--vscode-font-family);
    }
    .template-btn:hover { background: var(--vscode-button-secondaryHoverBackground); }
  </style>
</head>
<body>
  <div id="root">
    <div id="editor-pane"></div>
    <div id="splitter" aria-hidden="true"></div>
    <div id="preview-pane">
      <div id="action-bar">
        <button id="save-btn" class="action-btn">Save source file</button>
        <button id="export-btn" class="action-btn">Export</button>
        <span style="flex:1"></span>
        <label for="zoom-select" class="zoom-label">Zoom</label>
        <select id="zoom-select" class="zoom-select">
          <option value="25">25%</option>
          <option value="50">50%</option>
          <option value="75">75%</option>
          <option value="100" selected>100%</option>
          <option value="125">125%</option>
          <option value="150">150%</option>
          <option value="200">200%</option>
        </select>
      </div>
      <div id="plot-container"></div>
      <div id="status-bar"></div>
    </div>
  </div>

  <script nonce="${nonce}">
    // Pass worker URIs to the webview bundle (avoids inline JS for env setup)
    window.__orzPlot = {
      monacoEditorWorkerUri: ${JSON.stringify(editorWorkerUri.toString())},
      monacoJsonWorkerUri: ${JSON.stringify(jsonWorkerUri.toString())},
    };
    // MathJax config must be set before the MathJax bundle executes
    window.MathJax = {
      tex: {
        inlineMath: [['$', '$']],
        displayMath: [['$$', '$$']],
        packages: { '[+]': ['mhchem'] }
      },
      loader: { load: ['[tex]/mhchem'] },
      svg: { fontCache: 'none' },
      startup: { typeset: false }
    };
  </script>
  <script nonce="${nonce}" src="${mathJaxUri}"></script>
  <script nonce="${nonce}" src="${indexUri}"></script>
</body>
</html>`;
  }
}

function getNonce(): string {
  let text = '';
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < 32; i++) {
    text += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return text;
}

