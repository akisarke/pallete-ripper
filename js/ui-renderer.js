class UIRenderer {
  constructor() {
    this.elements = {
      dropzone: document.getElementById('dropzone'),
      dropzoneContent: document.getElementById('dropzoneContent'),
      dropzonePreview: document.getElementById('dropzonePreview'),
      imagePreview: document.getElementById('imagePreview'),
      fileInput: document.getElementById('fileInput'),
      browseLink: document.getElementById('browseLink'),
      imageMetadata: document.getElementById('imageMetadata'),
      metaDimensions: document.getElementById('metaDimensions'),
      metaFileSize: document.getElementById('metaFileSize'),
      metaTotalPixels: document.getElementById('metaTotalPixels'),
      processingBar: document.getElementById('processingBar'),
      processingBarFill: document.getElementById('processingBarFill'),
      processingText: document.getElementById('processingText'),
      palettePlaceholder: document.getElementById('palettePlaceholder'),
      paletteGrid: document.getElementById('paletteGrid'),
      rawColorsSection: document.getElementById('rawColorsSection'),
      rawColorsList: document.getElementById('rawColorsList'),
      copyAllBtn: document.getElementById('copyAllBtn'),
      copyAllMenu: document.getElementById('copyAllMenu'),
      exportBtn: document.getElementById('exportBtn'),
      exportMenu: document.getElementById('exportMenu'),
      paletteSize: document.getElementById('paletteSize'),
      toastContainer: document.getElementById('toastContainer'),
      copyCodeBtn: document.getElementById('copyCodeBtn'),
    };

    this.setupDropdown();
  }

  setupDropdown() {
    const closeAll = () => {
      this.elements.exportMenu.classList.add('hidden');
      this.elements.copyAllMenu.classList.add('hidden');
    };

    this.elements.exportBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.elements.copyAllMenu.classList.add('hidden');
      this.elements.exportMenu.classList.toggle('hidden');
    });

    this.elements.copyAllBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.elements.exportMenu.classList.add('hidden');
      this.elements.copyAllMenu.classList.toggle('hidden');
    });

    document.addEventListener('click', closeAll);
  }

  showPreview(url) {
    this.elements.dropzoneContent.classList.add('hidden');
    this.elements.dropzonePreview.classList.remove('hidden');
    this.elements.imagePreview.src = url;
  }

  resetDropzone() {
    this.elements.dropzoneContent.classList.remove('hidden');
    this.elements.dropzonePreview.classList.add('hidden');
    this.elements.imagePreview.src = '';
  }

  showMetadata(meta) {
    const { elements } = this;
    elements.metaDimensions.textContent = `${meta.originalWidth} × ${meta.originalHeight}`;
    elements.metaFileSize.textContent = formatFileSize(meta.fileSize);
    elements.metaTotalPixels.textContent = formatNumber(meta.totalPixels);
    elements.imageMetadata.classList.remove('hidden');
  }

  hideMetadata() {
    this.elements.imageMetadata.classList.add('hidden');
  }

  showProcessing(text = 'Processing pixels...') {
    this.elements.processingBar.classList.remove('hidden');
    this.elements.processingText.textContent = text;
    this.elements.processingBarFill.style.width = '0%';
  }

  updateProcessing(progress) {
    this.elements.processingBarFill.style.width = `${Math.min(progress, 100)}%`;
  }

  hideProcessing() {
    this.elements.processingBar.classList.add('hidden');
    this.elements.processingBarFill.style.width = '0%';
  }

  renderPalette(colors) {
    const { paletteGrid, palettePlaceholder } = this.elements;
    palettePlaceholder.classList.add('hidden');
    paletteGrid.classList.remove('hidden');
    paletteGrid.innerHTML = '';

    for (const c of colors) {
      const swatch = document.createElement('div');
      swatch.className = 'color-swatch';
      swatch.dataset.hex = c.hex;

      swatch.innerHTML = `
        <div class="color-preview" style="background:${c.hex}">
          <span class="color-preview-copy">Copy</span>
        </div>
        <div class="color-info">
          <span class="color-hex">${c.hex}</span>
          <span class="color-rgb">rgb(${c.rgb.r}, ${c.rgb.g}, ${c.rgb.b})</span>
          <span class="color-hsl">hsl(${c.hsl.h}°, ${c.hsl.s}%, ${c.hsl.l}%)</span>
        </div>
      `;

      swatch.addEventListener('click', () => {
        copyToClipboard(c.hex);
        swatch.classList.add('copied');
        const copyLabel = swatch.querySelector('.color-preview-copy');
        if (copyLabel) copyLabel.textContent = 'Copied';
        setTimeout(() => {
          swatch.classList.remove('copied');
          if (copyLabel) copyLabel.textContent = 'Copy';
        }, 800);
      });

      paletteGrid.appendChild(swatch);
    }

    this.elements.copyAllBtn.disabled = false;
    this.elements.exportBtn.disabled = false;
  }

  renderRawColors(colors) {
    const { rawColorsSection, rawColorsList } = this.elements;
    rawColorsSection.classList.remove('hidden');
    rawColorsList.innerHTML = '';

    for (const c of colors) {
      const chip = document.createElement('button');
      chip.className = 'raw-color-chip';
      chip.dataset.hex = c.hex;
      chip.innerHTML = `
        <span class="color-dot" style="background:${c.hex}"></span>
        ${c.hex}
        <span class="raw-count">×${c.count}</span>
      `;
      chip.addEventListener('click', () => {
        copyToClipboard(c.hex);
        this.showToast(`Copied ${c.hex}`);
      });
      rawColorsList.appendChild(chip);
    }
  }

  clearPalette() {
    this.elements.paletteGrid.classList.add('hidden');
    this.elements.palettePlaceholder.classList.remove('hidden');
    this.elements.paletteGrid.innerHTML = '';
    this.elements.rawColorsSection.classList.add('hidden');
    this.elements.rawColorsList.innerHTML = '';
    this.elements.copyAllBtn.disabled = true;
    this.elements.exportBtn.disabled = true;
  }

  showToast(message) {
    const container = this.elements.toastContainer;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 200ms ease';
      setTimeout(() => toast.remove(), 200);
    }, 2000);
  }

  getPaletteSize() {
    return parseInt(this.elements.paletteSize.value, 10);
  }
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

function formatNumber(n) {
  return n.toLocaleString();
}

function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => {
      fallbackCopy(text);
    });
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
}