class ImageHandler {
  constructor(maxDimension = 800) {
    this.maxDimension = maxDimension;
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.imageData = null;
    this.metadata = null;
  }

  load(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('Invalid file type'));
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          try {
            this.processImage(img, file);
            resolve(this.getResult());
          } catch (err) {
            reject(err);
          }
        };
        img.onerror = () => reject(new Error('Failed to decode image'));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }

  processImage(img, file) {
    let { width, height } = img;
    const origW = width;
    const origH = height;

    if (width > this.maxDimension || height > this.maxDimension) {
      const scale = this.maxDimension / Math.max(width, height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }

    this.canvas.width = width;
    this.canvas.height = height;

    this.ctx.clearRect(0, 0, width, height);
    this.ctx.drawImage(img, 0, 0, width, height);
    this.imageData = this.ctx.getImageData(0, 0, width, height);

    this.metadata = {
      originalWidth: origW,
      originalHeight: origH,
      processedWidth: width,
      processedHeight: height,
      fileSize: file.size,
      fileName: file.name,
      fileType: file.type,
      totalPixels: width * height,
    };
  }

  getResult() {
    if (!this.imageData) return null;
    return {
      imageData: this.imageData,
      metadata: this.metadata,
      pixels: this.imageData.data,
      width: this.canvas.width,
      height: this.canvas.height,
    };
  }

  getImageDataURL() {
    return this.canvas.toDataURL('image/png');
  }

  destroy() {
    this.canvas.width = 0;
    this.canvas.height = 0;
    this.imageData = null;
    this.metadata = null;
  }
}
