/**
 * Rich File & Link Previewer Modal Controller
 */
(function (global) {
  'use strict';

  let activeObjectUrl = null;

  function revokeActiveUrl() {
    if (activeObjectUrl) {
      URL.revokeObjectURL(activeObjectUrl);
      activeObjectUrl = null;
    }
  }

  function extractYouTubeId(url) {
    if (!url) return null;
    const match = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
    return match ? match[1] : null;
  }

  function isTextLike(mime, fileName) {
    if (mime && (mime.startsWith('text/') || mime === 'application/json' || mime === 'application/xml')) {
      return true;
    }
    const ext = (fileName || '').split('.').pop().toLowerCase();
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
    revokeActiveUrl();
    containerEl.innerHTML = '<div class="preview-loading">Loading preview...</div>';
    actionsEl.innerHTML = '';

    const { escapeHtml, renderMarkdown } = global.VaultMarkdown;
    const { icon } = global.VaultIcons;

    // External URL link
    if (material.kind === 'link') {
      const ytId = extractYouTubeId(material.externalUrl);
      actionsEl.innerHTML = `
        <a class="btn btn-primary btn-sm" href="${escapeHtml(material.externalUrl)}" target="_blank" rel="noopener noreferrer">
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
          ${material.description ? `<p class="preview-desc">${escapeHtml(material.description)}</p>` : ''}
        `;
      } else {
        containerEl.innerHTML = `
          <div class="preview-link-card">
            <div class="preview-link-icon">${icon('link', 36)}</div>
            <h4>${escapeHtml(material.title)}</h4>
            <p class="muted-text">${escapeHtml(material.externalUrl)}</p>
            ${material.description ? `<p class="preview-desc">${escapeHtml(material.description)}</p>` : ''}
            <a class="btn btn-primary" href="${escapeHtml(material.externalUrl)}" target="_blank" rel="noopener noreferrer">
              ${icon('external', 16)} Visit External Resource
            </a>
          </div>
        `;
      }
      return;
    }

    // Stored File Blob
    const fileRecord = material.fileId ? await global.VaultStorage.getFileRecord(material.fileId) : null;
    if (!fileRecord || !fileRecord.blob) {
      containerEl.innerHTML = `
        <div class="preview-fallback">
          <p>File payload not found in local IndexedDB storage.</p>
        </div>
      `;
      return;
    }

    const blob = fileRecord.blob;
    const mime = fileRecord.mimeType || material.mimeType || '';
    const fileName = fileRecord.fileName || material.fileName || 'download';
    activeObjectUrl = URL.createObjectURL(blob);

    // Download button
    const dlBtn = document.createElement('a');
    dlBtn.className = 'btn btn-primary btn-sm';
    dlBtn.href = activeObjectUrl;
    dlBtn.download = fileName;
    dlBtn.innerHTML = `${icon('download', 15)} Download (${helpers.formatBytes(blob.size)})`;
    actionsEl.appendChild(dlBtn);

    // Open in new tab for PDF / image / video / text
    const openTabBtn = document.createElement('a');
    openTabBtn.className = 'btn btn-ghost btn-sm';
    openTabBtn.href = activeObjectUrl;
    openTabBtn.target = '_blank';
    openTabBtn.rel = 'noopener noreferrer';
    openTabBtn.innerHTML = `${icon('external', 15)} Open Tab`;
    actionsEl.appendChild(openTabBtn);

    // PDF
    if (mime === 'application/pdf' || fileName.toLowerCase().endsWith('.pdf')) {
      containerEl.innerHTML = `
        <iframe class="preview-pdf" src="${activeObjectUrl}" title="${escapeHtml(material.title)}"></iframe>
      `;
      return;
    }

    // Image
    if (mime.startsWith('image/')) {
      containerEl.innerHTML = `
        <div class="preview-image-wrap">
          <img src="${activeObjectUrl}" alt="${escapeHtml(material.title)}" />
        </div>
      `;
      return;
    }

    // Video
    if (mime.startsWith('video/')) {
      containerEl.innerHTML = `
        <div class="preview-media-wrap">
          <video controls src="${activeObjectUrl}"></video>
        </div>
      `;
      return;
    }

    // Audio
    if (mime.startsWith('audio/')) {
      containerEl.innerHTML = `
        <div class="preview-audio-wrap">
          <div class="preview-link-icon">${icon('music', 40)}</div>
          <h4>${escapeHtml(material.title)}</h4>
          <audio controls src="${activeObjectUrl}"></audio>
        </div>
      `;
      return;
    }

    // Markdown or Code/Text
    if (isTextLike(mime, fileName)) {
      const text = await blob.text();
      const isMd = mime === 'text/markdown' || fileName.toLowerCase().endsWith('.md');

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn btn-ghost btn-sm';
      copyBtn.innerHTML = `${icon('copy', 15)} Copy Text`;
      copyBtn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(text);
          helpers.toast('Copied content to clipboard!', 'success');
        } catch (_) {
          helpers.toast('Could not copy automatically.', 'warning');
        }
      };
      actionsEl.prepend(copyBtn);

      if (isMd) {
        containerEl.innerHTML = `<div class="md-body preview-md">${renderMarkdown(text)}</div>`;
      } else {
        containerEl.innerHTML = `<pre class="preview-code"><code>${escapeHtml(text)}</code></pre>`;
      }
      return;
    }

    // Other binary files (PPTX, DOCX, ZIP, etc.)
    containerEl.innerHTML = `
      <div class="preview-link-card">
        <div class="preview-link-icon">${icon('fileText', 40)}</div>
        <h4>${escapeHtml(fileName)}</h4>
        <p class="muted-text">
          ${escapeHtml(mime || 'Binary Document')} &bull; ${helpers.formatBytes(blob.size)}
        </p>
        ${material.description ? `<p class="preview-desc">${escapeHtml(material.description)}</p>` : ''}
        <p class="muted-text small">Direct inline preview isn't available for this file format, but your file is safely stored in your Vault.</p>
        <a class="btn btn-primary" href="${activeObjectUrl}" download="${escapeHtml(fileName)}">
          ${icon('download', 16)} Download File
        </a>
      </div>
    `;
  }

  global.VaultPreview = { renderPreview, revokeActiveUrl };
})(window);
