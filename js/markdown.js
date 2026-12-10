/**
 * Lightweight, safe Markdown renderer for lecture notes & .md previews
 */
(function (global) {
  'use strict';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderInline(text) {
    let out = escapeHtml(text);
    // Inline code
    out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
    // Bold + italic
    out = out.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    // Links (only http/https/mailto)
    out = out.replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
    );
    return out;
  }

  function renderMarkdown(mdText) {
    if (!mdText) return '';
    const lines = String(mdText).replace(/\r\n/g, '\n').split('\n');
    const html = [];
    let inCodeBlock = false;
    let codeLang = '';
    let codeBuffer = [];
    let inUl = false;
    let inOl = false;

    const closeLists = () => {
      if (inUl) {
        html.push('</ul>');
        inUl = false;
      }
      if (inOl) {
        html.push('</ol>');
        inOl = false;
      }
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (line.trim().startsWith('```')) {
        if (!inCodeBlock) {
          closeLists();
          inCodeBlock = true;
          codeLang = line.trim().slice(3).trim();
          codeBuffer = [];
        } else {
          const langAttr = codeLang ? ` data-lang="${escapeHtml(codeLang)}"` : '';
          html.push(`<pre class="md-pre"${langAttr}><code>${escapeHtml(codeBuffer.join('\n'))}</code></pre>`);
          inCodeBlock = false;
          codeLang = '';
        }
        continue;
      }

      if (inCodeBlock) {
        codeBuffer.push(line);
        continue;
      }

      const trimmed = line.trim();
      if (!trimmed) {
        closeLists();
        continue;
      }

      // Headings
      const hMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
      if (hMatch) {
        closeLists();
        const level = hMatch[1].length;
        html.push(`<h${level}>${renderInline(hMatch[2])}</h${level}>`);
        continue;
      }

      // Horizontal rule
      if (/^([-*_]){3,}$/.test(trimmed)) {
        closeLists();
        html.push('<hr>');
        continue;
      }

      // Blockquote
      if (trimmed.startsWith('> ')) {
        closeLists();
        html.push(`<blockquote>${renderInline(trimmed.slice(2))}</blockquote>`);
        continue;
      }

      // Unordered list (including checkboxes)
      const ulMatch = trimmed.match(/^[-*+]\s+(.+)$/);
      if (ulMatch) {
        if (inOl) {
          html.push('</ol>');
          inOl = false;
        }
        if (!inUl) {
          html.push('<ul>');
          inUl = true;
        }
        let itemText = ulMatch[1];
        if (itemText.startsWith('[ ] ')) {
          itemText = `<input type="checkbox" disabled> ${renderInline(itemText.slice(4))}`;
        } else if (itemText.startsWith('[x] ') || itemText.startsWith('[X] ')) {
          itemText = `<input type="checkbox" checked disabled> ${renderInline(itemText.slice(4))}`;
        } else {
          itemText = renderInline(itemText);
        }
        html.push(`<li>${itemText}</li>`);
        continue;
      }

      // Ordered list
      const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
      if (olMatch) {
        if (inUl) {
          html.push('</ul>');
          inUl = false;
        }
        if (!inOl) {
          html.push('<ol>');
          inOl = true;
        }
        html.push(`<li>${renderInline(olMatch[1])}</li>`);
        continue;
      }

      closeLists();
      html.push(`<p>${renderInline(trimmed)}</p>`);
    }

    if (inCodeBlock) {
      html.push(`<pre class="md-pre"><code>${escapeHtml(codeBuffer.join('\n'))}</code></pre>`);
    }
    closeLists();
    return html.join('\n');
  }

  global.VaultMarkdown = { renderMarkdown, escapeHtml };
})(window);
