class ColorQuantizer {
  quantize(pixelData, colorCount, threshold = 8) {
    const pixels = this.samplePixels(pixelData);
    if (pixels.length === 0) return [];

    const buckets = this.medianCut(pixels, colorCount, threshold);

    const palette = buckets.map(bucket => {
      const avg = this.averageColor(bucket);
      return {
        hex: this.rgbToHex(avg.r, avg.g, avg.b),
        rgb: { r: avg.r, g: avg.g, b: avg.b },
        hsl: this.rgbToHsl(avg.r, avg.g, avg.b),
        count: bucket.length,
        frequency: bucket.length / pixels.length,
      };
    });

    palette.sort((a, b) => b.count - a.count);
    return palette;
  }

  getRawFrequencies(pixelData, maxCount = 20) {
    const pixels = this.samplePixels(pixelData, 3);
    const map = new Map();

    for (const p of pixels) {
      const key = `${Math.round(p.r / 8) * 8},${Math.round(p.g / 8) * 8},${Math.round(p.b / 8) * 8}`;
      map.set(key, (map.get(key) || 0) + 1);
    }

    const sorted = [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, maxCount);

    return sorted.map(([key, count]) => {
      const [r, g, b] = key.split(',').map(Number);
      return {
        hex: this.rgbToHex(r, g, b),
        rgb: { r, g, b },
        count,
      };
    });
  }

  samplePixels(pixelData, stride = 1) {
    const pixels = [];
    for (let i = 0; i < pixelData.length; i += 4 * stride) {
      const a = pixelData[i + 3];
      if (a < 128) continue;
      pixels.push({
        r: pixelData[i],
        g: pixelData[i + 1],
        b: pixelData[i + 2],
      });
    }
    return pixels;
  }

  medianCut(pixels, targetCount, threshold) {
    let buckets = [pixels];

    while (buckets.length < targetCount) {
      let largestIdx = 0;
      let largestSize = 0;

      for (let i = 0; i < buckets.length; i++) {
        if (buckets[i].length > largestSize) {
          largestSize = buckets[i].length;
          largestIdx = i;
        }
      }

      const bucket = buckets[largestIdx];
      if (bucket.length < threshold) break;

      const split = this.splitBucket(bucket);
      if (!split) break;

      buckets.splice(largestIdx, 1, split.left, split.right);
    }

    return buckets;
  }

  splitBucket(pixels) {
    const rRange = this.getRange(pixels, 'r');
    const gRange = this.getRange(pixels, 'g');
    const bRange = this.getRange(pixels, 'b');

    let channel;
    if (rRange >= gRange && rRange >= bRange) channel = 'r';
    else if (gRange >= rRange && gRange >= bRange) channel = 'g';
    else channel = 'b';

    if (this.getRange(pixels, channel) < 4) return null;

    pixels.sort((a, b) => a[channel] - b[channel]);
    const median = Math.floor(pixels.length / 2);

    return {
      left: pixels.slice(0, median),
      right: pixels.slice(median),
    };
  }

  getRange(pixels, channel) {
    let min = 255, max = 0;
    for (const p of pixels) {
      if (p[channel] < min) min = p[channel];
      if (p[channel] > max) max = p[channel];
    }
    return max - min;
  }

  averageColor(pixels) {
    let r = 0, g = 0, b = 0;
    const len = pixels.length;
    for (const p of pixels) {
      r += p.r;
      g += p.g;
      b += p.b;
    }
    return {
      r: Math.round(r / len),
      g: Math.round(g / len),
      b: Math.round(b / len),
    };
  }

  rgbToHex(r, g, b) {
    const toHex = (v) => {
      const h = v.toString(16);
      return h.length === 1 ? '0' + h : h;
    };
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
  }

  rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
      }
    }

    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100),
    };
  }
}
