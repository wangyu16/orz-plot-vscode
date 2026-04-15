import * as monaco from 'monaco-editor';
import plotlySchema from '../schemas/plotly-basic.schema.json';

export function setupMonaco(
  container: HTMLElement,
  initialValue: string
): monaco.editor.IStandaloneCodeEditor {
  // Detect VS Code theme
  const isDark =
    document.body.classList.contains('vscode-dark') ||
    document.body.classList.contains('vscode-high-contrast');

  // Register the Plotly schema for JSONC IntelliSense
  monaco.languages.json.jsonDefaults.setDiagnosticsOptions({
    validate: true,
    allowComments: true,
    trailingCommas: 'ignore',
    schemaValidation: 'warning',
    schemas: [
      {
        uri: 'https://orz-plot/plotly-basic.schema.json',
        // Apply to all json/jsonc editors in this webview
        fileMatch: ['*'],
        schema: plotlySchema,
      },
    ],
  });

  const editor = monaco.editor.create(container, {
    value: initialValue,
    language: 'jsonc',
    theme: isDark ? 'vs-dark' : 'vs',
    automaticLayout: true,
    fontSize: 13,
    lineNumbers: 'on',
    wordWrap: 'on',
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    tabSize: 2,
    formatOnPaste: true,
    renderWhitespace: 'none',
  });

  return editor;
}
