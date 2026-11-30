import fs from 'fs';
import zlib from 'zlib';

function createCRC32Table() {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c;
  }
  return table;
}

const crcTable = createCRC32Table();

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function writeChunk(type, data) {
  const len = data.length;
  const chunk = Buffer.alloc(12 + len);
  chunk.writeUInt32BE(len, 0);
  chunk.write(type, 4, 4, 'ascii');
  data.copy(chunk, 8);
  const typeAndData = chunk.subarray(4, 8 + len);
  const crc = crc32(typeAndData);
  chunk.writeUInt32BE(crc, 8 + len);
  return chunk;
}

function generatePNG(width, height, isMaskable = false) {
  const rawData = Buffer.alloc(height * (1 + width * 4));

  // Render high-tech industrial icon:
  // Background: slate-950 (#0a0f1d) to slate-900 (#0f172a)
  const cx = width / 2;
  const cy = height / 2;
  const scale = width / 512;
  const margin = isMaskable ? 0 : 0.08 * width;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * (1 + width * 4);
    rawData[rowOffset] = 0; // Filter type 0 (None)

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;

      // Distance from center
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const distRatio = dist / (width / 2);

      // Default background color: Deep industrial navy
      let r = 15;
      let g = 23;
      let b = 42;
      let a = 255;

      if (!isMaskable) {
        // Rounded squircle mask
        const cornerR = 0.22 * width;
        const qx = Math.max(0, Math.abs(dx) - (width / 2 - cornerR));
        const qy = Math.max(0, Math.abs(dy) - (height / 2 - cornerR));
        const cDist = Math.sqrt(qx * qx + qy * qy);
        if (cDist > cornerR) {
          a = 0;
        }
      }

      if (a > 0) {
        // Gradient base: darker at top, slightly blue towards bottom
        const gy = y / height;
        r = Math.floor(11 + gy * 10);
        g = Math.floor(18 + gy * 15);
        b = Math.floor(32 + gy * 30);

        // Motor stator ring outer (radius ~170 * scale)
        const statorR = (isMaskable ? 140 : 160) * scale;
        const statorInner = (isMaskable ? 110 : 130) * scale;
        const coreR = (isMaskable ? 85 : 100) * scale;

        // Draw stator ring
        if (dist >= statorInner && dist <= statorR) {
          // Teeth pattern based on angle
          const angle = Math.atan2(dy, dx);
          const teeth = Math.cos(angle * 12);
          if (teeth > -0.2) {
            // Electric cyan / blue
            r = 37;
            g = 99;
            b = 235;
          } else {
            r = 30;
            g = 41;
            b = 59;
          }
        } else if (dist < statorInner && dist >= coreR) {
          r = 15;
          g = 23;
          b = 42;
        } else if (dist < coreR) {
          // Inner core dark disc
          r = 10;
          g = 15;
          b = 28;
        }

        // Lightning bolt geometry in center:
        // Key points normalized to scale
        const boltScale = isMaskable ? 0.75 : 0.85;
        const bx = dx / (scale * boltScale);
        const by = dy / (scale * boltScale);

        // Approximate polygon test for lightning bolt
        // Top segment: from (10, -85) to (-40, 5) to (-5, 5)
        // Bottom segment: from (-20, 85) to (45, -10) to (10, -10)
        let inBolt = false;

        // Triangle 1: (-40, 5), (10, -85), (-5, 5)
        // Triangle 2: (-5, 5), (45, -10), (-20, 85)
        // Triangle 3: (10, -10), (45, -10), (-5, 5)
        const inPoly = (px, py) => {
          // Polygon vertices for the bolt:
          // [10, -85], [-45, 5], [-5, 5], [-20, 85], [50, -10], [10, -10]
          const poly = [
            [10, -85],
            [-45, 5],
            [-5, 5],
            [-20, 85],
            [50, -10],
            [10, -10],
          ];
          let inside = false;
          for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
            const xi = poly[i][0], yi = poly[i][1];
            const xj = poly[j][0], yj = poly[j][1];
            const intersect = ((yi > py) !== (yj > py)) &&
              (px < (xj - xi) * (py - yi) / (yj - yi) + xi);
            if (intersect) inside = !inside;
          }
          return inside;
        };

        if (inPoly(bx, by)) {
          // Amber / Electric gold gradient
          const byNorm = (by + 85) / 170;
          r = 245;
          g = Math.floor(158 + byNorm * 35);
          b = 11;
        }

        // Center shaft dot
        if (dist < 14 * scale) {
          r = 251;
          g = 191;
          b = 36;
        } else if (dist < 20 * scale && dist >= 14 * scale) {
          r = 15;
          g = 23;
          b = 42;
        }
      }

      rawData[pxOffset] = r;
      rawData[pxOffset + 1] = g;
      rawData[pxOffset + 2] = b;
      rawData[pxOffset + 3] = a;
    }
  }

  const header = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // 8 bits per channel
  ihdrData[9] = 6; // Color type 6: RGBA
  ihdrData[10] = 0; // Deflate
  ihdrData[11] = 0; // Filter
  ihdrData[12] = 0; // No interlace
  const ihdrChunk = writeChunk('IHDR', ihdrData);

  const compressed = zlib.deflateSync(rawData);
  const idatChunk = writeChunk('IDAT', compressed);

  const iendChunk = writeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([header, ihdrChunk, idatChunk, iendChunk]);
}

// Generate required sizes
fs.writeFileSync('public/pwa-192x192.png', generatePNG(192, 192, false));
fs.writeFileSync('public/pwa-512x512.png', generatePNG(512, 512, false));
fs.writeFileSync('public/pwa-maskable-512x512.png', generatePNG(512, 512, true));
fs.writeFileSync('public/apple-touch-icon.png', generatePNG(180, 180, false));
fs.writeFileSync('public/favicon.ico', generatePNG(64, 64, false));

console.log('Successfully generated all PWA icons!');
