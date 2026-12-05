import { FileJson, FileText } from 'lucide-react';
export { LogOut as ConversationExportIcon } from 'lucide-react';

export function ExportFormatOptions({ onExport, role, tabIndex }) {
  return <>
    <button type="button" role={role} tabIndex={tabIndex} onClick={() => onExport('markdown')}>
      <FileText size={14} aria-hidden="true"/>导出为 Markdown
    </button>
    <button type="button" role={role} tabIndex={tabIndex} onClick={() => onExport('json')}>
      <FileJson size={14} aria-hidden="true"/>导出为 JSON
    </button>
  </>;
}
