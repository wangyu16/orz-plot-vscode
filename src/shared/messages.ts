export type SaveFormat = 'html' | 'svg';

// Host → Webview messages
export interface InitMessage {
  type: 'init';
  jsonc: string;
  isHydration: boolean;
  saveFormat: SaveFormat;
  templates: TemplateEntry[];
}

export interface ExternalEditMessage {
  type: 'externalEdit';
  jsonc: string;
}

// Webview → Host messages
export interface SaveDocumentMessage {
  type: 'saveDocument';
  jsonc: string;
  renderedHtml: string;
  svgText: string;
}

export interface HydrationCompleteMessage {
  type: 'hydrationComplete';
  jsonc: string;
  renderedHtml: string;
  svgText: string;
}

export interface ExportSvgMessage {
  type: 'exportSvg';
  jsonc: string;
  svgText: string;
}

export interface ExportHtmlMessage {
  type: 'exportHtml';
  jsonc: string;
  renderedHtml: string;
}

export interface ErrorMessage {
  type: 'error';
  message: string;
}

export interface TemplateEntry {
  name: string;
  jsonc: string;
}

export interface ReadyMessage {
  type: 'ready';
}

export type HostToWebviewMessage = InitMessage | ExternalEditMessage;
export type WebviewToHostMessage =
  | SaveDocumentMessage
  | HydrationCompleteMessage
  | ExportSvgMessage
  | ExportHtmlMessage
  | ErrorMessage
  | ReadyMessage;
