import React from 'react';
import './conversation-file-content.css';

const headingPattern = /^(#{1,6})[ \t]+(.+)$/;
const listPattern = /^(?:([-+*])|(\d+)[.)])[ \t]+(.+)$/;
const quotePattern = /^>[ \t]?/;

function inlineText(text) {
  const formatting = /`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
  const parts = [];
  let offset = 0;

  for (const match of text.matchAll(formatting)) {
    const [source, code, bold, label, href] = match;
    parts.push(text.slice(offset, match.index));
    if (code) parts.push(<code key={match.index}>{code}</code>);
    else if (bold) parts.push(<strong key={match.index}>{bold}</strong>);
    else parts.push(<a key={match.index} href={href} target="_blank" rel="noreferrer">{label}</a>);
    offset = match.index + source.length;
  }

  parts.push(text.slice(offset));
  return parts;
}

function tableCells(line) {
  return line.trim().replace(/^\||(?<!\\)\|$/g, '').split(/(?<!\\)\|/)
    .map(cell => cell.trim().replaceAll('\\|', '|'));
}

function isTableStart(line, divider) {
  if (!line?.includes('|') || !divider?.includes('|')) return false;
  const separators = tableCells(divider);
  return separators.length === tableCells(line).length &&
    separators.every(cell => /^:?-{3,}:?$/.test(cell));
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  let fieldStarted = false;

  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (quoted) {
      if (char !== '"') field += char;
      else if (text[index + 1] === '"') {
        field += '"';
        index++;
      } else quoted = false;
    } else if (char === '"' && !fieldStarted) {
      quoted = true;
      fieldStarted = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
      fieldStarted = false;
    } else if (char === '\r' || char === '\n') {
      rows.push([...row, field]);
      row = [];
      field = '';
      fieldStarted = false;
      if (char === '\r' && text[index + 1] === '\n') index++;
    } else {
      field += char;
      fieldStarted = true;
    }
  }

  if (row.length || fieldStarted) rows.push([...row, field]);
  return rows;
}

function FileTable({ headers, rows, csv = false }) {
  const width = rows.reduce((count, row) => Math.max(count, row.length), headers.length);
  const columns = Array.from({ length: width }, (_, index) => index);
  const renderCell = csv ? value => value : inlineText;

  return (
    <div className="ds-conversation-file-table-scroll" role="region"
      aria-label={csv ? 'CSV 表格' : '文档表格'} tabIndex={0}>
      <table className={csv ? 'ds-conversation-file-csv' : undefined}>
        <thead><tr>{columns.map(index => (
          <th key={index} scope="col"><span>{renderCell(headers[index] ?? '')}</span></th>
        ))}</tr></thead>
        <tbody>{rows.map((row, rowIndex) => (
          <tr key={rowIndex}>{columns.map(index => (
            <td key={index}><span>{renderCell(row[index] ?? '')}</span></td>
          ))}</tr>
        ))}</tbody>
      </table>
    </div>
  );
}

// The local Word export and the Markdown delivery both start from plain text.
function documentBlocks(text) {
  const lines = text.split(/\r\n?|\n/);
  const blocks = [];
  let index = 0;

  while (index < lines.length) {
    const start = index;
    const line = lines[index++];
    if (!line.trim()) continue;

    const heading = line.match(headingPattern);
    const listItem = line.match(listPattern);
    if (heading) {
      const Heading = `h${heading[1].length}`;
      blocks.push(<Heading key={start}>{inlineText(heading[2])}</Heading>);
    } else if (isTableStart(line, lines[index])) {
      index++;
      const rows = [];
      while (lines[index]?.includes('|')) rows.push(tableCells(lines[index++]));
      blocks.push(<FileTable key={start} headers={tableCells(line)} rows={rows}/>);
    } else if (listItem) {
      const ordered = Boolean(listItem[2]);
      const List = ordered ? 'ol' : 'ul';
      const items = [listItem[3]];
      while (index < lines.length) {
        let next = index;
        while (next < lines.length && !lines[next].trim()) next++;
        const item = lines[next]?.match(listPattern);
        if (!item || Boolean(item[2]) !== ordered) break;
        items.push(item[3]);
        index = next + 1;
      }
      blocks.push(<List key={start} start={ordered ? Number(listItem[2]) : undefined}>
        {items.map((item, itemIndex) => <li key={itemIndex}>{inlineText(item)}</li>)}
      </List>);
    } else if (quotePattern.test(line)) {
      const quote = [line.replace(quotePattern, '')];
      while (quotePattern.test(lines[index] ?? '')) quote.push(lines[index++].replace(quotePattern, ''));
      blocks.push(<blockquote key={start}>{inlineText(quote.join('\n'))}</blockquote>);
    } else {
      const paragraph = [line];
      while (lines[index]?.trim() && !headingPattern.test(lines[index]) &&
        !listPattern.test(lines[index]) && !quotePattern.test(lines[index]) &&
        !isTableStart(lines[index], lines[index + 1])) {
        paragraph.push(lines[index++]);
      }
      blocks.push(<p key={start}>{inlineText(paragraph.join('\n'))}</p>);
    }
  }

  return blocks;
}

export function ConversationFileContent({ file }) {
  const text = typeof file?.content === 'string' ? file.content.replace(/^\uFEFF/, '') : '';
  const csv = /^csv$/i.test(file?.type) || /\.csv$/i.test(file?.name);
  const markdown = /^(?:md|markdown)$/i.test(file?.type) || /\.(?:md|markdown)$/i.test(file?.name);
  let body = <p className="ds-conversation-file-empty">暂无可预览的内容</p>;

  if (text.trim()) {
    if (csv) {
      const [headers, ...rows] = parseCsv(text);
      body = <FileTable headers={headers} rows={rows} csv/>;
    } else {
      body = documentBlocks(text);
    }
  }

  return (
    <div key={file?.name} className="ds-conversation-file-content"
      role="region" aria-label={file?.name || '文件正文'} tabIndex={0}>
      <article className="ds-conversation-file-paper" data-format={markdown ? 'markdown' : undefined}>{body}</article>
    </div>
  );
}
