(function () {
  const quantizer = new ColorQuantizer();
  const handler = new ImageHandler(800);
  const ui = new UIRenderer();

  let currentResult = null;
  let currentPalette = null;

  setupEventListeners();

  function setupEventListeners() {
    const dz = ui.elements.dropzone;
    const fi = ui.elements.fileInput;

    dz.addEventListener('click', (e) => {
      if (e.target.closest('.dropdown-menu')) return;
      fi.click();
    });

    ui.elements.browseLink.addEventListener('click', (e) => {
      e.stopPropagation();
      fi.click();
    });

    fi.addEventListener('change', () => {
      if (fi.files && fi.files[0]) {
        processFile(fi.files[0]);
      }
    });

    dz.addEventListener('dragover', (e) => {
      e.preventDefault();
      dz.classList.add('drag-over');
    });

    dz.addEventListener('dragleave', () => {
      dz.classList.remove('drag-over');
    });

    dz.addEventListener('drop', (e) => {
      e.preventDefault();
      dz.classList.remove('drag-over');
      const files = e.dataTransfer.files;
      if (files && files[0]) {
        processFile(files[0]);
      }
    });

    ui.elements.paletteSize.addEventListener('change', () => {
      if (currentResult) {
        runExtraction(currentResult);
      }
    });

    ui.elements.copyAllMenu.addEventListener('click', (e) => {
      const item = e.target.closest('.dropdown-item');
      if (!item || !currentPalette) return;
      const format = item.dataset.format;
      const text = currentPalette.map(c => {
        switch (format) {
          case 'rgb': return `rgb(${c.rgb.r}, ${c.rgb.g}, ${c.rgb.b})`;
          case 'hsl': return `hsl(${c.hsl.h}deg ${c.hsl.s}% ${c.hsl.l}%)`;
          default: return c.hex;
        }
      }).join(', ');
      copyToClipboard(text);
      ui.showToast(`Copied all as ${format.toUpperCase()}`);
      ui.elements.copyAllMenu.classList.add('hidden');
    });

    ui.elements.exportMenu.addEventListener('click', (e) => {
      const item = e.target.closest('.dropdown-item');
      if (!item || !currentPalette) return;
      const format = item.dataset.format;
      exportPalette(currentPalette, format);
      ui.elements.exportMenu.classList.add('hidden');
    });

    ui.elements.copyCodeBtn.addEventListener('click', () => {
      const code = `const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);\nconst pixels = imageData.data;\n\nfor (let i = 0; i < pixels.length; i += 4) {\n  const [r, g, b, a] = [pixels[i], pixels[i+1], pixels[i+2], pixels[i+3]];\n}`;
      copyToClipboard(code);
      ui.showToast('Copied code snippet');
    });
  }

  async function processFile(file) {
    if (!file.type.startsWith('image/')) {
      ui.showToast('Please select an image file');
      return;
    }

    ui.showProcessing('Reading image...');
    ui.clearPalette();
    ui.hideMetadata();

    try {
      const result = await handler.load(file);
      currentResult = result;

      ui.updateProcessing(30);
      ui.showPreview(handler.getImageDataURL());
      ui.showMetadata(result.metadata);
      ui.updateProcessing(50);

      runExtraction(result);
    } catch (err) {
      ui.hideProcessing();
      ui.showToast(`Error: ${err.message}`);
    }
  }

  function runExtraction(result) {
    setTimeout(() => {
      ui.showProcessing('Quantizing colors...');
      ui.updateProcessing(60);

      setTimeout(() => {
        const colorCount = ui.getPaletteSize();
        const palette = quantizer.quantize(result.pixels, colorCount);
        const raw = quantizer.getRawFrequencies(result.pixels, 12);

        currentPalette = palette;

        ui.updateProcessing(90);
        ui.renderPalette(palette);
        ui.renderRawColors(raw);
        ui.updateProcessing(100);

        setTimeout(() => ui.hideProcessing(), 300);
      }, 50);
    }, 100);
  }

  function exportPalette(colors, format) {
    let content = '';
    let mime = 'text/plain';
    let ext = 'txt';

    switch (format) {
      case 'json':
        content = JSON.stringify(colors.map(c => ({
          hex: c.hex,
          rgb: c.rgb,
          hsl: c.hsl,
          frequency: c.frequency,
        })), null, 2);
        mime = 'application/json';
        ext = 'json';
        break;

      case 'css':
        content = ':root {\n';
        colors.forEach((c, i) => {
          content += `  --color-${i + 1}: ${c.hex};\n`;
          content += `  --color-${i + 1}-rgb: ${c.rgb.r}, ${c.rgb.g}, ${c.rgb.b};\n`;
        });
        content += '}';
        ext = 'css';
        break;

      case 'tailwind':
        content = '// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: {\n';
        colors.forEach((c, i) => {
          const name = `extracted-${i + 1}`;
          content += `        '${name}': '${c.hex}',\n`;
        });
        content += '      },\n    },\n  },\n};';
        ext = 'js';
        break;
    }

    downloadFile(content, `palette-ripper-export.${ext}`, mime);
    ui.showToast(`Exported as ${format.toUpperCase()}`);
  }

  function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
})();
