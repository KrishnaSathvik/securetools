/**
 * Renders the small markdown subset used by the guides in src/content/guides:
 * headings, paragraphs, lists, tables, quotes, fenced code, links, bold,
 * italic and inline code. The guides are written in this repo, but text is
 * still escaped so that samples such as `<p>` show up as written.
 */
const escapeHtml = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const slugify = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[`*]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const formatInline = (text: string): string => {
  // Take inline code out first so nothing inside it is treated as markdown.
  const code: string[] = [];
  const rest = text.replace(/`([^`]+)`/g, (_, content: string) => `\uE000${code.push(content) - 1}\uE000`);
  return escapeHtml(rest)
    .replace(/\[([^\]]+)\]\(((?:\/|https:\/\/)[^)\s]*)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\uE000(\d+)\uE000/g, (_, index: string) => `<code>${escapeHtml(code[Number(index)])}</code>`);
};

/** Split a table row on pipes that are not inside inline code. */
const tableCells = (line: string): string[] =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/\|(?=(?:[^`]*`[^`]*`)*[^`]*$)/)
    .map((cell) => formatInline(cell.trim()));

const isTableRow = (line = ''): boolean => /^\s*\|.*\|\s*$/.test(line);
const isTableSeparator = (line = ''): boolean => isTableRow(line) && !/[^\s|:-]/.test(line);

const LIST_ITEM = /^(?:(-)|\d+\.)\s+(.*)$/;
const BLOCK_START = /^(?:#{2,4}\s|```|>\s?|-\s+|\d+\.\s+)/;

export function renderBlogMarkdown(markdown: string): string {
  const lines = markdown.split('\n');
  const html: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === '') {
      i++;
    } else if (line.startsWith('```')) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++]);
      i++;
      html.push(`<pre tabindex="0"><code>${escapeHtml(code.join('\n'))}</code></pre>`);
    } else if (/^#{2,4}\s/.test(line)) {
      const level = line.indexOf(' ');
      const text = line.slice(level + 1).trim();
      html.push(`<h${level} id="${slugify(text)}">${formatInline(text)}</h${level}>`);
      i++;
    } else if (isTableRow(line) && isTableSeparator(lines[i + 1])) {
      const head = tableCells(line).map((cell) => `<th scope="col">${cell}</th>`);
      const rows: string[] = [];
      i += 2;
      while (isTableRow(lines[i])) {
        rows.push(`<tr>${tableCells(lines[i++]).map((cell) => `<td>${cell}</td>`).join('')}</tr>`);
      }
      html.push(
        `<div class="table-wrap" tabindex="0"><table><thead><tr>${head.join('')}</tr></thead>` +
          `<tbody>${rows.join('')}</tbody></table></div>`
      );
    } else if (LIST_ITEM.test(line)) {
      const tag = line.startsWith('-') ? 'ul' : 'ol';
      const items: string[] = [];
      while (i < lines.length) {
        const match = LIST_ITEM.exec(lines[i]);
        if (!match || (match[1] ? 'ul' : 'ol') !== tag) break;
        items.push(`<li>${formatInline(match[2])}</li>`);
        i++;
      }
      html.push(`<${tag}>${items.join('')}</${tag}>`);
    } else if (line.startsWith('>')) {
      const quote: string[] = [];
      while (lines[i]?.startsWith('>')) quote.push(lines[i++].replace(/^>\s?/, ''));
      html.push(`<blockquote><p>${formatInline(quote.join(' '))}</p></blockquote>`);
    } else {
      const paragraph: string[] = [line.trim()];
      i++;
      while (i < lines.length && lines[i].trim() !== '' && !BLOCK_START.test(lines[i]) && !isTableRow(lines[i])) {
        paragraph.push(lines[i++].trim());
      }
      html.push(`<p>${formatInline(paragraph.join(' '))}</p>`);
    }
  }

  return html.join('\n');
}
