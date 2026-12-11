import reportPage from '../content/fixtures/akk-review.html?raw';
import reportUrl from '../content/fixtures/akk-review.html?url&no-inline';
import { downloadText } from '../content/catalog.js';

export const akkDemoTitle = 'AKK_减脂减肥_循证文献综述.md';

// Only the authored article and its scoped styles belong inside the conversation pane.
const reportStyles = reportPage.match(/<style>body \{ margin: 0; \}([\s\S]*?)<\/style>/)[1];
const reportArticle = reportPage.match(/<article class="report">[\s\S]*?<\/article>/)[0];

export function akkDemoShareLink() {
  return new URL(reportUrl, window.location.origin).href;
}

export function downloadAkkDemoFile() {
  downloadText(akkDemoTitle.replace(/\.md$/, '.html'), reportPage, 'text/html;charset=utf-8');
}

function tableMarkdown(table) {
  const rows = Array.from(table.rows, row => Array.from(row.cells, cell =>
    cell.innerText.trim().replaceAll('|', '\\|').replaceAll('\n', '<br>')));
  rows.splice(1, 0, rows[0].map(() => '---'));
  return rows.map(cells => '| ' + cells.join(' | ') + ' |').join('\n');
}

export function AkkDemoFile({ onNotice }) {
  async function handleReportAction(event) {
    const button = event.target.closest('button[data-copy], button[data-download]');
    if (!button) return;
    const block = button.closest('[data-file]');
    const isTable = (button.dataset.copy || button.dataset.download) === 'table';
    const element = block.querySelector(isTable ? 'table' : 'pre');
    const text = isTable ? tableMarkdown(element) : element.textContent;
    if (button.dataset.download) {
      downloadText('AKK-' + (isTable ? '表格-' : '检索式-') + block.dataset.file, text);
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      onNotice('已复制');
    } catch {
      const range = document.createRange();
      range.selectNodeContents(element);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      onNotice('已选中文本，可手动复制');
    }
  }

  return <div className="ds-conversation-file-content">
    <style>{reportStyles}</style>
    <div id="akk-review" className="ds-akk-demo-paper" lang="zh-CN"
      onClick={handleReportAction} dangerouslySetInnerHTML={{ __html: reportArticle }}/>
  </div>;
}
