/**
 * Processa a foto de uma peça no navegador usando Canvas:
 * - Opcionalmente remove fundos claros uniformes a partir das bordas (flood-fill suave)
 *   e recorta automaticamente o espaço vazio ao redor da peça.
 * - Centraliza a peça em um quadrado branco limpo (padrão de catálogo).
 */
export async function processPieceImageToWhiteSquare(
  file: File,
  options?: { removeLightBackground?: boolean; size?: number },
): Promise<File> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return file;
  }

  const size = options?.size ?? 800;
  const removeLightBackground = options?.removeLightBackground ?? true;
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Falha ao carregar imagem no canvas."));
      el.src = objectUrl;
    });

    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) return file;

    // Redimensiona a origem se for muito grande para manter o processamento instantâneo
    const maxSrc = 1000;
    const scaleDown = Math.min(1, maxSrc / Math.max(srcW, srcH));
    const workW = Math.max(1, Math.round(srcW * scaleDown));
    const workH = Math.max(1, Math.round(srcH * scaleDown));

    const workCanvas = document.createElement("canvas");
    workCanvas.width = workW;
    workCanvas.height = workH;
    const workCtx = workCanvas.getContext("2d", { willReadFrequently: true });
    if (!workCtx) return file;

    workCtx.fillStyle = "#FFFFFF";
    workCtx.fillRect(0, 0, workW, workH);
    workCtx.drawImage(img, 0, 0, workW, workH);

    let cropX = 0;
    let cropY = 0;
    let cropW = workW;
    let cropH = workH;

    if (removeLightBackground) {
      const imageData = workCtx.getImageData(0, 0, workW, workH);
      const data = imageData.data;

      // Amostra os 4 cantos para detectar a cor média do fundo
      const cornerCoords = [
        [0, 0],
        [workW - 1, 0],
        [0, workH - 1],
        [workW - 1, workH - 1],
      ] as const;

      let bgR = 0;
      let bgG = 0;
      let bgB = 0;
      for (const [cx, cy] of cornerCoords) {
        const idx = (cy * workW + cx) * 4;
        bgR += data[idx] ?? 255;
        bgG += data[idx + 1] ?? 255;
        bgB += data[idx + 2] ?? 255;
      }
      bgR /= 4;
      bgG /= 4;
      bgB /= 4;

      const bgBrightness = (bgR + bgG + bgB) / 3;

      // Só aplica limpeza de fundo se as bordas forem relativamente claras/neutras
      if (bgBrightness >= 165) {
        const visited = new Uint8Array(workW * workH);
        const queue = new Int32Array(workW * workH);
        let head = 0;
        let tail = 0;
        const tolerance = 38;

        const isBgColor = (pixelIdx: number): boolean => {
          const i = pixelIdx * 4;
          const r = data[i] ?? 255;
          const g = data[i + 1] ?? 255;
          const b = data[i + 2] ?? 255;
          const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
          return dist <= tolerance;
        };

        const enqueue = (x: number, y: number) => {
          if (x < 0 || x >= workW || y < 0 || y >= workH) return;
          const p = y * workW + x;
          if (visited[p]) return;
          if (!isBgColor(p)) return;
          visited[p] = 1;
          queue[tail++] = p;
        };

        for (let x = 0; x < workW; x++) {
          enqueue(x, 0);
          enqueue(x, workH - 1);
        }
        for (let y = 0; y < workH; y++) {
          enqueue(0, y);
          enqueue(workW - 1, y);
        }

        while (head < tail) {
          const p = queue[head++]!;
          const i = p * 4;
          data[i] = 255;
          data[i + 1] = 255;
          data[i + 2] = 255;
          data[i + 3] = 255;

          const x = p % workW;
          const y = (p - x) / workW;
          enqueue(x + 1, y);
          enqueue(x - 1, y);
          enqueue(x, y + 1);
          enqueue(x, y - 1);
        }

        workCtx.putImageData(imageData, 0, 0);

        // Calcula o bounding box real do objeto para centralizar melhor
        let minX = workW;
        let minY = workH;
        let maxX = 0;
        let maxY = 0;
        let foundObject = false;

        for (let y = 0; y < workH; y++) {
          for (let x = 0; x < workW; x++) {
            const p = y * workW + x;
            if (!visited[p]) {
              const i = p * 4;
              const r = data[i] ?? 255;
              const g = data[i + 1] ?? 255;
              const b = data[i + 2] ?? 255;
              if (r < 248 || g < 248 || b < 248) {
                foundObject = true;
                if (x < minX) minX = x;
                if (y < minY) minY = y;
                if (x > maxX) maxX = x;
                if (y > maxY) maxY = y;
              }
            }
          }
        }

        if (foundObject && maxX > minX + 10 && maxY > minY + 10) {
          cropX = minX;
          cropY = minY;
          cropW = maxX - minX + 1;
          cropH = maxY - minY + 1;
        }
      }
    }

    // Desenha no quadrado branco final com margem limpa de ~8%
    const outCanvas = document.createElement("canvas");
    outCanvas.width = size;
    outCanvas.height = size;
    const outCtx = outCanvas.getContext("2d");
    if (!outCtx) return file;

    outCtx.fillStyle = "#FFFFFF";
    outCtx.fillRect(0, 0, size, size);

    const padding = Math.round(size * 0.08);
    const available = size - padding * 2;
    const fitScale = Math.min(available / cropW, available / cropH);
    const drawW = Math.round(cropW * fitScale);
    const drawH = Math.round(cropH * fitScale);
    const drawX = Math.round((size - drawW) / 2);
    const drawY = Math.round((size - drawH) / 2);

    outCtx.drawImage(workCanvas, cropX, cropY, cropW, cropH, drawX, drawY, drawW, drawH);

    const blob = await new Promise<Blob | null>((resolve) =>
      outCanvas.toBlob((b) => resolve(b), "image/jpeg", 0.9),
    );
    if (!blob) return file;

    const baseName = file.name.replace(/\.[^.]+$/, "") || "peca";
    return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
