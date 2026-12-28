import { highlightSyntax } from './toast.js';

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function formatInline(raw) {
  let s = raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  return s;
}

export function renderMarkdown(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const html = [];
  const headings = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith('```')) {
      const lang = line.slice(3).trim() || 'text';
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      const rawCode = codeLines.join('\n');
      const highlighted = ['vyl', 'bash', 'toml'].includes(lang)
        ? highlightSyntax(rawCode, lang)
        : rawCode.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const encoded = encodeURIComponent(rawCode);
      const tryBtn = lang === 'vyl'
        ? `<button type="button" class="code-copy-btn md-try-btn" data-try-code="${encoded}">Try in Playground →</button>`
        : '';

      html.push(`
        <div class="code-panel">
          <div class="code-panel-header">
            <span class="badge badge-indigo">.${lang}</span>
            <div style="display:flex;gap:6px;">
              ${tryBtn}
              <button type="button" class="code-copy-btn md-copy-btn" data-copy-code="${encoded}">Copy</button>
            </div>
          </div>
          <pre class="code-panel-body"><code>${highlighted}</code></pre>
        </div>
      `);
      continue;
    }

    const hMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const text = hMatch[2].trim();
      const id = slugify(text);
      if (level >= 2) headings.push({ level, text, id });
      html.push(`<h${level} id="${id}" class="md-heading md-h${level}">${formatInline(text)}</h${level}>`);
      i += 1;
      continue;
    }

    if (line.startsWith('> ')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].startsWith('> ')) {
        quoteLines.push(formatInline(lines[i].slice(2)));
        i += 1;
      }
      html.push(`<blockquote class="md-callout">${quoteLines.join('<br>')}</blockquote>`);
      continue;
    }

    if (line.startsWith('|') && i + 1 < lines.length && lines[i + 1].startsWith('|---')) {
      const headers = line.split('|').slice(1, -1).map((c) => `<th>${formatInline(c.trim())}</th>`).join('');
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        const cells = lines[i].split('|').slice(1, -1).map((c) => `<td>${formatInline(c.trim())}</td>`).join('');
        rows.push(`<tr>${cells}</tr>`);
        i += 1;
      }
      html.push(`<div class="md-table-wrap"><table class="md-table"><thead><tr>${headers}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`);
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(`<li>${formatInline(lines[i].replace(/^[-*]\s+/, ''))}</li>`);
        i += 1;
      }
      html.push(`<ul class="md-list">${items.join('')}</ul>`);
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${formatInline(lines[i].replace(/^\d+\.\s+/, ''))}</li>`);
        i += 1;
      }
      html.push(`<ol class="md-list">${items.join('')}</ol>`);
      continue;
    }

    if (!line.trim()) { i += 1; continue; }

    const pLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].startsWith('#') &&
      !lines[i].startsWith('```') &&
      !lines[i].startsWith('> ') &&
      !lines[i].startsWith('|') &&
      !/^[-*]\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i])
    ) {
      pLines.push(formatInline(lines[i]));
      i += 1;
    }
    html.push(`<p class="md-p">${pLines.join(' ')}</p>`);
  }

  return { html: html.join('\n'), headings };
}
