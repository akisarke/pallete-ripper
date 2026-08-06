#  Palette Ripper

Palette Ripper is a web-based application for extracting color palettes from images. It analyzes an image's pixel data and selects the most dominant colors using the Median Cut algorithm. Everything happens entirely in your browser, so your images are never uploaded to any server.

[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=000)](#)
[![CSS](https://img.shields.io/badge/CSS-639?logo=css&logoColor=fff)](#)
![Status](https://img.shields.io/badge/status-active-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

## Features

- Easy image drag & drop
- Browse images from local storage
- Extract 3, 5, 8, 12, or 16 dominant colors
- Median Cut color quantization
- Copy colors in multiple formats:
  - HEX
  - RGB
  - HSL
- Color frequency display
- Copy individual color values
- Multiple export options
- Advanced image statistics:
  - Resolution
  - File size
  - Pixel count
- Modern responsive UI

## Tech Stack

HTML5, CSS3, JavaScript (ES6), HTML Canvas API, FileReader API

## Preview

Main Interface:

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/7e9f03c5-ebb7-41cf-8c30-c0bd09c6cc24" />


## Getting Started

Clone the repository:

```bash
git clone https://github.com/akisarke/palette-ripper.git
```

Open the project folder:

```bash
cd palette-ripper
```

To launch the app, open `index.html` directly in your browser or use a local server (for example):

```bash
python -m http.server
```

Then navigate to **http://localhost:8000**. <ins> **OR**</ins> visit [my site](ripper.akisarke.xyz)

## Project Structure

```text
palette-ripper/
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── color-quantizer.js
│   ├── image-handler.js
│   └── ui-renderer.js
├── index.html
└── README.md
```

## How It Works

1. The user uploads or drags an image into the application.
2. The image is loaded into an off-screen HTML Canvas.
3. Pixel data is extracted from the image.
4. Transparent pixels are ignored.
5. Large images are resized for better performance.
6. The Median Cut algorithm groups similar colors into buckets.
7. The average color of each bucket is calculated.
8. The generated palette, color frequencies, and image statistics are displayed.

## Color Quantization

Palette Ripper uses a custom implementation of the **Median Cut** algorithm.

The algorithm:

- Samples image pixels
- Finds the color channel with the largest range
- Recursively splits the color space
- Calculates the average color for each bucket
- Sorts the palette by color frequency

## Supported Formats

### Input

- PNG
- JPEG
- WebP

### Output

- HEX
- RGB
- HSL
- Exportable color palettes

## Performance

Large images are automatically resized (maximum dimension **800px**) before processing to improve performance while maintaining accurate color extraction.

## Privacy

All image processing happens locally in your browser.

- No uploads
- No servers
- No tracking
- No external processing

## AI Notice

AI was only used for code debugging.

## License

This project is licensed under the MIT License.
