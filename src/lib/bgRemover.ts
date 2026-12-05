/**
 * Fast, 100% client-side, zero-dependency background remover using
 * edge-seeded color-distance flood fill with soft alpha feathering.
 * Ideal for logos, emblems, and clean-backdrop speaker portraits.
 */
export async function removeImageBackground(
  imageSrc: string,
  tolerance = 42
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(imageSrc);
        return;
      }

      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;

      // Sample 4 corners to detect the dominant background color
      const corners = [
        0,
        (w - 1) * 4,
        (h - 1) * w * 4,
        ((h - 1) * w + (w - 1)) * 4,
      ];
      let bgR = 0;
      let bgG = 0;
      let bgB = 0;
      let count = 0;
      for (const idx of corners) {
        if (data[idx + 3] > 20) {
          bgR += data[idx];
          bgG += data[idx + 1];
          bgB += data[idx + 2];
          count++;
        }
      }
      if (count === 0) {
        resolve(imageSrc);
        return;
      }
      bgR = Math.round(bgR / count);
      bgG = Math.round(bgG / count);
      bgB = Math.round(bgB / count);

      const visited = new Uint8Array(w * h);
      const queue = new Int32Array(w * h);
      let head = 0;
      let tail = 0;

      const colorDist = (r: number, g: number, b: number) =>
        Math.sqrt((r - bgR) ** 2 + (g - bgG) ** 2 + (b - bgB) ** 2);

      const maxDist = tolerance * 1.65;
      const softBand = maxDist * 0.35;

      const enqueue = (x: number, y: number) => {
        const pos = y * w + x;
        if (visited[pos]) return;
        const p = pos * 4;
        const dist = colorDist(data[p], data[p + 1], data[p + 2]);
        if (dist <= maxDist) {
          visited[pos] = 1;
          queue[tail++] = pos;
        }
      };

      // Seed flood fill from all 4 edges
      for (let x = 0; x < w; x++) {
        enqueue(x, 0);
        enqueue(x, h - 1);
      }
      for (let y = 0; y < h; y++) {
        enqueue(0, y);
        enqueue(w - 1, y);
      }

      while (head < tail) {
        const pos = queue[head++];
        const x = pos % w;
        const y = (pos - x) / w;
        const p = pos * 4;

        const dist = colorDist(data[p], data[p + 1], data[p + 2]);
        if (dist <= maxDist - softBand) {
          data[p + 3] = 0;
        } else {
          const ratio = (dist - (maxDist - softBand)) / softBand;
          data[p + 3] = Math.round(data[p + 3] * Math.max(0, Math.min(1, ratio)));
        }

        if (x > 0) enqueue(x - 1, y);
        if (x < w - 1) enqueue(x + 1, y);
        if (y > 0) enqueue(x, y - 1);
        if (y < h - 1) enqueue(x, y + 1);
      }

      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => reject(new Error("ছবি লোড করা যায়নি।"));
    img.src = imageSrc;
  });
}
