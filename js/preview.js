/**
 * Rich Static File & Link Previewer for Read-Only Vault
 */
(function (global) {
  'use strict';

  function extractYouTubeId(url) {
    if (!url) return null;
    const match = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
    return match ? match[1] : null;
  }

  function getExt(pathOrName) {
    if (!pathOrName) return '';
    const clean = pathOrName.split('?')[0].split('#')[0];
    return clean.includes('.') ? clean.split('.').pop().toLowerCase() : '';
  }

  function isTextExt(ext) {
    return [
      'md',
      'txt',
      'c',
      'cpp',
      'h',
      'hpp',
      'py',
      'java',
      'js',
      'ts',
      'jsx',
      'tsx',
      'html',
      'css',
      'json',
      'sql',
      'csv',
      'yml',
      'yaml',
      'xml',
      'sh',
    ].includes(ext);
  }

  async function renderPreview(material, course, containerEl, actionsEl, helpers) {
    containerEl.innerHTML = '<div class="preview-loading" style="padding:24px;">Loading preview...</div>';
    actionsEl.innerHTML = '';

    const { escapeHtml, renderMarkdown } = global.VaultMarkdown;
    const { icon } = global.VaultIcons;

    // 1. External URL (YouTube, Drive, GitHub, etc.)
    if (material.url && !material.filePath) {
      const ytId = extractYouTubeId(material.url);
      actionsEl.innerHTML = `
        <a class="btn btn-primary btn-sm" href="${escapeHtml(material.url)}" target="_blank" rel="noopener noreferrer">
          ${icon('external', 15)} Open Original Link
        </a>
      `;

      if (ytId) {
        containerEl.innerHTML = `
          <div class="preview-video-wrap">
            <iframe
              src="https://www.youtube.com/embed/${escapeHtml(ytId)}"
              title="${escapeHtml(material.title)}"
              frameborder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
            ></iframe>
          </div>
          ${material.description ? `<p class="preview-desc" style="padding:16px 20px;margin:0;">${escapeHtml(material.description)}</p>` : ''}
        `;
      } else {
        containerEl.innerHTML = `
          <div class="preview-link-card">
            <div class="preview-link-icon">${icon('link', 36)}</div>
            <h4>${escapeHtml(material.title)}</h4>
            <p class="muted-text">${escapeHtml(material.url)}</p>
            ${material.description ? `<p class="preview-desc">${escapeHtml(material.description)}</p>` : ''}
            <a class="btn btn-primary" href="${escapeHtml(material.url)}" target="_blank" rel="noopener noreferrer">
              ${icon('external', 16)} Visit Resource
            </a>
          </div>
        `;
      }
      return;
    }

    // 2. Inline Markdown Note (without separate file)
    if (material.inlineMarkdown && !material.filePath) {
      const blob = new Blob([material.inlineMarkdown], { type: 'text/markdown' });
      const dlUrl = URL.createObjectURL(blob);
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn btn-ghost btn-sm';
      copyBtn.innerHTML = `${icon('copy', 15)} Copy`;
      copyBtn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(material.inlineMarkdown);
          helpers.toast('Copied note to clipboard!');
        } catch (_) {
          helpers.toast('Could not copy automatically.', 'warning');
        }
      };
      actionsEl.appendChild(copyBtn);

      const dlBtn = document.createElement('a');
      dlBtn.className = 'btn btn-primary btn-sm';
      dlBtn.href = dlUrl;
      dlBtn.download = `${(material.title || 'note').replace(/[^a-z0-9]+/gi, '_')}.md`;
      dlBtn.innerHTML = `${icon('download', 15)} Download .md`;
      actionsEl.appendChild(dlBtn);

      containerEl.innerHTML = `<div class="md-body preview-md">${renderMarkdown(material.inlineMarkdown)}</div>`;
      return;
    }

    // 3. Repository File in `uploads/`
    const filePath = material.filePath || '';
    const fileName = material.fileName || filePath.split('/').pop() || 'file';
    const ext = getExt(filePath || fileName);

    const dlBtn = document.createElement('a');
    dlBtn.className = 'btn btn-primary btn-sm';
    dlBtn.href = filePath;
    dlBtn.download = fileName;
    dlBtn.innerHTML = `${icon('download', 15)} Download${material.fileSize ? ` (${material.fileSize})` : ''}`;
    actionsEl.appendChild(dlBtn);

    const openTabBtn = document.createElement('a');
    openTabBtn.className = 'btn btn-ghost btn-sm';
    openTabBtn.href = filePath;
    openTabBtn.target = '_blank';
    openTabBtn.rel = 'noopener noreferrer';
    openTabBtn.innerHTML = `${icon('external', 15)} Open Tab`;
    actionsEl.appendChild(openTabBtn);

    // PDF
    if (ext === 'pdf') {
      containerEl.innerHTML = `
        <iframe class="preview-pdf" src="${escapeHtml(filePath)}" title="${escapeHtml(material.title)}"></iframe>
      `;
      return;
    }

    // Images
    if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)) {
      containerEl.innerHTML = `
        <div class="preview-image-wrap">
          <img src="${escapeHtml(filePath)}" alt="${escapeHtml(material.title)}" />
        </div>
      `;
      return;
    }

    // Video
    if (['mp4', 'webm', 'mov', 'ogg'].includes(ext)) {
      containerEl.innerHTML = `
        <div class="preview-media-wrap">
          <video controls src="${escapeHtml(filePath)}"></video>
        </div>
      `;
      return;
    }

    // Audio
    if (['mp3', 'wav', 'm4a', 'aac'].includes(ext)) {
      containerEl.innerHTML = `
        <div class="preview-audio-wrap">
          <div class="preview-link-icon">${icon('music', 40)}</div>
          <h4>${escapeHtml(material.title)}</h4>
          <audio controls src="${escapeHtml(filePath)}"></audio>
        </div>
      `;
      return;
    }

    // Text / Markdown / Code
    if (isTextExt(ext)) {
      let text = null;
      if (window.location.protocol !== 'file:') {
        try {
          const resp = await fetch(filePath);
          if (resp.ok) text = await resp.text();
        } catch (_) {
          // fallback below
        }
      }
      if (text === null && material.inlineMarkdown) {
        text = material.inlineMarkdown;
      }

      if (text !== null) {
        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'btn btn-ghost btn-sm';
        copyBtn.innerHTML = `${icon('copy', 15)} Copy`;
        copyBtn.onclick = async () => {
          try {
            await navigator.clipboard.writeText(text);
            helpers.toast('Copied content to clipboard!');
          } catch (_) {
            helpers.toast('Could not copy automatically.', 'warning');
          }
        };
        actionsEl.prepend(copyBtn);

        if (ext === 'md') {
          containerEl.innerHTML = `<div class="md-body preview-md">${renderMarkdown(text)}</div>`;
        } else {
          containerEl.innerHTML = `<pre class="preview-code"><code>${escapeHtml(text)}</code></pre>`;
        }
        return;
      }
    }

    // Fallback for PPTX, DOCX, ZIP, or file:// text
    containerEl.innerHTML = `
      <div class="preview-link-card">
        <div class="preview-link-icon">${icon('fileText', 40)}</div>
        <h4>${escapeHtml(fileName)}</h4>
        <p class="muted-text">${escapeHtml(ext.toUpperCase() || 'FILE')}${material.fileSize ? ` &bull; ${escapeHtml(material.fileSize)}` : ''}</p>
        ${material.description ? `<p class="preview-desc">${escapeHtml(material.description)}</p>` : ''}
        <a class="btn btn-primary" href="${escapeHtml(filePath)}" download="${escapeHtml(fileName)}">
          ${icon('download', 16)} Download File
        </a>
      </div>
    `;
  }

  global.VaultPreview = { renderPreview, revokeActiveUrl: function () {} };
})(window);
