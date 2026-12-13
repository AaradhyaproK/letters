"use client";

export interface BookCardOptions {
  slug: string;
  partnerName: string;
  senderName: string;
  note: string;
  photos: string[];
  headingTop?: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawHeartPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number
) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + size * 0.48);
  ctx.bezierCurveTo(
    cx - size * 0.65,
    cy - size * 0.02,
    cx - size * 0.58,
    cy - size * 0.56,
    cx,
    cy - size * 0.2
  );
  ctx.bezierCurveTo(
    cx + size * 0.58,
    cy - size * 0.56,
    cx + size * 0.65,
    cy - size * 0.02,
    cx,
    cy + size * 0.48
  );
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / Math.max(1, h);
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

async function loadImageForCanvas(src: string): Promise<HTMLImageElement | null> {
  if (!src) return null;

  const tryLoad = (url: string, withCors: boolean) =>
    new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      if (withCors) img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });

  // First try direct CORS load
  const direct = await tryLoad(src, true);
  if (direct) return direct;

  // Fallback via blob fetch for external URLs
  try {
    const res = await fetch(src, { mode: "cors" });
    if (!res.ok) return null;
    const blob = await res.blob();
    const objUrl = URL.createObjectURL(blob);
    const loaded = await tryLoad(objUrl, false);
    URL.revokeObjectURL(objUrl);
    return loaded;
  } catch {
    return null;
  }
}

export async function downloadKeepsakeBookCard(
  opts: BookCardOptions
): Promise<void> {
  if (typeof document === "undefined") return;
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const W = 1200;
  const H = 1200;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const serifFont =
    getComputedStyle(document.body).getPropertyValue("--font-serif") ||
    "Georgia";
  const scriptFont =
    getComputedStyle(document.body).getPropertyValue("--font-script") ||
    "cursive";
  const sansFont =
    getComputedStyle(document.body).getPropertyValue("--font-sans") ||
    "system-ui";

  // 1. Deep Velvet Burgundy Backdrop
  const bgGrad = ctx.createRadialGradient(
    W * 0.45,
    H * 0.42,
    80,
    W * 0.5,
    H * 0.5,
    850
  );
  bgGrad.addColorStop(0, "#6E1524");
  bgGrad.addColorStop(0.55, "#4A0D17");
  bgGrad.addColorStop(1, "#26050B");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Warm Sunlight Diagonal Window-Pane Beams
  ctx.save();
  const sunGrad = ctx.createLinearGradient(0, 0, W * 0.85, H * 0.85);
  sunGrad.addColorStop(0, "rgba(255, 224, 206, 0.16)");
  sunGrad.addColorStop(0.45, "rgba(255, 210, 195, 0.05)");
  sunGrad.addColorStop(1, "rgba(0, 0, 0, 0.28)");
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle window-pane shadow bars on top-left
  ctx.fillStyle = "rgba(18, 2, 6, 0.24)";
  ctx.rotate(-0.48);
  ctx.fillRect(-150, 90, 520, 28);
  ctx.fillRect(100, -140, 26, 480);
  ctx.restore();

  // 3. Peeking Wax-Sealed Cream Envelope on Right
  ctx.save();
  ctx.translate(W - 85, 575);
  ctx.rotate(0.18);
  ctx.shadowColor = "rgba(0, 0, 0, 0.42)";
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = "#EAE0D0";
  drawRoundedRect(ctx, -120, -135, 260, 270, 14);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(120, 95, 80, 0.25)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-120, -135);
  ctx.lineTo(-10, 0);
  ctx.lineTo(-120, 135);
  ctx.stroke();

  // Red Wax Seal
  ctx.fillStyle = "#9A1922";
  ctx.beginPath();
  ctx.arc(-18, 0, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#720E15";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-18, 0, 32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#C6363F";
  drawHeartPath(ctx, -18, 0, 24);
  ctx.fill();
  ctx.restore();

  // 4. Top Editorial Header
  ctx.textAlign = "center";
  ctx.fillStyle = "#F5D7DB";
  ctx.font = `600 40px ${scriptFont}, cursive`;
  ctx.fillText(opts.headingTop || "Will You Marry Me?", W / 2, 118);

  ctx.fillStyle = "#FAF5EE";
  ctx.font = `600 94px ${serifFont}, Georgia, serif`;
  ctx.fillText("A note only", W / 2, 224);
  ctx.font = `italic 500 92px ${serifFont}, Georgia, serif`;
  ctx.fillText("you could write.", W / 2, 320);

  // Delicate divider + heart
  ctx.save();
  ctx.strokeStyle = "rgba(244, 179, 189, 0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 190, 368);
  ctx.lineTo(W / 2 - 28, 368);
  ctx.moveTo(W / 2 + 28, 368);
  ctx.lineTo(W / 2 + 190, 368);
  ctx.stroke();
  ctx.fillStyle = "#E88B99";
  drawHeartPath(ctx, W / 2, 368, 22);
  ctx.fill();
  ctx.restore();

  // 5. Open Cotton-Paper Book Card
  const bookX = 95;
  const bookY = 418;
  const bookW = 1010;
  const bookH = 540;

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
  ctx.shadowBlur = 46;
  ctx.shadowOffsetY = 22;
  const paperGrad = ctx.createLinearGradient(
    bookX,
    bookY,
    bookX + bookW,
    bookY + bookH
  );
  paperGrad.addColorStop(0, "#F6EFE3");
  paperGrad.addColorStop(0.48, "#EFE5D5");
  paperGrad.addColorStop(0.5, "#E4D7C4");
  paperGrad.addColorStop(0.52, "#F2E9DB");
  paperGrad.addColorStop(1, "#F7F1E7");
  ctx.fillStyle = paperGrad;
  drawRoundedRect(ctx, bookX, bookY, bookW, bookH, 24);
  ctx.fill();
  ctx.restore();

  // Subtle paper grain inside book
  ctx.save();
  drawRoundedRect(ctx, bookX, bookY, bookW, bookH, 24);
  ctx.clip();
  for (let i = 0; i < 4500; i++) {
    const rx = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const ry = (Math.sin(i * 78.233) * 43758.5453) % 1;
    const px = bookX + Math.abs(rx) * bookW;
    const py = bookY + Math.abs(ry) * bookH;
    ctx.fillStyle =
      i % 2 === 0 ? "rgba(255,255,255,0.08)" : "rgba(110,80,55,0.035)";
    ctx.fillRect(px, py, 2, 2);
  }

  // Center spine crease shadow
  const spineGrad = ctx.createLinearGradient(
    W / 2 - 26,
    0,
    W / 2 + 26,
    0
  );
  spineGrad.addColorStop(0, "rgba(0,0,0,0)");
  spineGrad.addColorStop(0.5, "rgba(65,35,20,0.16)");
  spineGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = spineGrad;
  ctx.fillRect(W / 2 - 26, bookY, 52, bookH);
  ctx.restore();

  // 6. Left Page: 1 or 2 Polaroid Photos
  const loadedImgs = await Promise.all(
    opts.photos.slice(0, 2).map((p) => loadImageForCanvas(p))
  );
  const validImgs = loadedImgs.filter((i): i is HTMLImageElement => Boolean(i));

  const drawPolaroid = (
    img: HTMLImageElement | null,
    cx: number,
    cy: number,
    pw: number,
    ph: number,
    angle: number
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.shadowColor = "rgba(45, 20, 15, 0.24)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = "#FFFFFF";
    drawRoundedRect(ctx, -pw / 2, -ph / 2, pw, ph, 6);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    const pad = 14;
    const bottomPad = 46;
    const imgW = pw - pad * 2;
    const imgH = ph - pad - bottomPad;
    if (img) {
      drawImageCover(ctx, img, -pw / 2 + pad, -ph / 2 + pad, imgW, imgH);
    } else {
      ctx.fillStyle = "#F3E5E7";
      ctx.fillRect(-pw / 2 + pad, -ph / 2 + pad, imgW, imgH);
    }
    ctx.restore();
  };

  if (validImgs.length >= 2) {
    drawPolaroid(validImgs[0], bookX + 145, bookY + bookH / 2, 206, 330, -0.045);
    drawPolaroid(validImgs[1], bookX + 365, bookY + bookH / 2 + 4, 206, 330, 0.028);
  } else {
    drawPolaroid(validImgs[0] ?? null, bookX + 255, bookY + bookH / 2, 260, 380, -0.025);
  }

  // 7. Right Page: Handwritten Crimson Script Note + Names
  const rightCenterX = bookX + bookW * 0.75;
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(158, 30, 43, 0.88)";
  ctx.font = `600 36px ${scriptFont}, cursive`;
  ctx.fillText(`For ${opts.partnerName.trim() || "You"},`, rightCenterX, bookY + 135);

  ctx.fillStyle = "#9E1E2B";
  ctx.font = `600 46px ${scriptFont}, cursive`;
  const noteText =
    opts.note.trim() || "My favourite part of that day was you.";
  const noteLines = wrapLines(ctx, noteText, 400, 4);
  const startY = noteLines.length <= 2 ? bookY + 235 : bookY + 205;
  noteLines.forEach((line, idx) => {
    ctx.fillText(line, rightCenterX, startY + idx * 56);
  });

  // Hand-drawn heart below note
  const heartY = startY + noteLines.length * 56 + 26;
  ctx.save();
  ctx.strokeStyle = "#9E1E2B";
  ctx.lineWidth = 4.5;
  ctx.lineJoin = "round";
  drawHeartPath(ctx, rightCenterX, heartY, 44);
  ctx.stroke();
  ctx.restore();

  // Sender signature
  ctx.fillStyle = "rgba(158, 30, 43, 0.92)";
  ctx.font = `600 36px ${scriptFont}, cursive`;
  ctx.fillText(
    `— ${opts.senderName.trim() || "Forever Yours"}`,
    rightCenterX,
    heartY + 66
  );

  // 8. Clean LoveLink Branding Footer (no price, no "Your photos + your personal note")
  ctx.save();
  ctx.strokeStyle = "rgba(244, 179, 189, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 170, 1046);
  ctx.lineTo(W / 2 - 26, 1046);
  ctx.moveTo(W / 2 + 26, 1046);
  ctx.lineTo(W / 2 + 170, 1046);
  ctx.stroke();
  ctx.fillStyle = "#E88B99";
  drawHeartPath(ctx, W / 2, 1046, 18);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#FAF5EE";
  ctx.font = `600 34px ${serifFont}, Georgia, serif`;
  ctx.fillText("LoveLink", W / 2, 1106);

  ctx.fillStyle = "rgba(250, 245, 238, 0.72)";
  ctx.font = `500 21px ${sansFont}, system-ui, sans-serif`;
  ctx.fillText("lovelink.in", W / 2, 1142);

  const a = document.createElement("a");
  a.download = `lovelink-keepsake-${opts.slug}.png`;
  a.href = canvas.toDataURL("image/png");
  a.click();
}

export interface FullAlbumCardOptions {
  slug: string;
  partnerName: string;
  senderName: string;
  personalNote: string;
  items: { photo: string; thought: string }[];
}

export async function downloadFullAlbumCard(
  opts: FullAlbumCardOptions
): Promise<void> {
  if (typeof document === "undefined") return;
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const items = opts.items;
  const cols =
    items.length <= 2 ? Math.max(1, items.length) : items.length === 4 ? 2 : 3;
  const rows = Math.ceil(Math.max(1, items.length) / cols);

  const W = 1600;
  const headerH = 340;
  const cardW = cols === 1 ? 620 : cols === 2 ? 640 : 455;
  const cardH = cols === 1 ? 680 : cols === 2 ? 660 : 530;
  const gapX = cols === 2 ? 68 : 42;
  const gapY = 48;
  const gridH = rows * cardH + Math.max(0, rows - 1) * gapY;
  const letterH = 380;
  const footerH = 165;
  const H = headerH + gridH + 72 + letterH + footerH;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const serifFont =
    getComputedStyle(document.body).getPropertyValue("--font-serif") ||
    "Georgia";
  const scriptFont =
    getComputedStyle(document.body).getPropertyValue("--font-script") ||
    "cursive";
  const sansFont =
    getComputedStyle(document.body).getPropertyValue("--font-sans") ||
    "system-ui";

  // 1. Deep Velvet Burgundy Backdrop
  const bgGrad = ctx.createRadialGradient(
    W * 0.5,
    H * 0.28,
    120,
    W * 0.5,
    H * 0.5,
    Math.max(W, H) * 0.8
  );
  bgGrad.addColorStop(0, "#6E1524");
  bgGrad.addColorStop(0.6, "#4A0D17");
  bgGrad.addColorStop(1, "#26050B");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle warm sunlight sheen
  const sunGrad = ctx.createLinearGradient(0, 0, W, H * 0.6);
  sunGrad.addColorStop(0, "rgba(255, 224, 206, 0.14)");
  sunGrad.addColorStop(0.5, "rgba(255, 210, 195, 0.03)");
  sunGrad.addColorStop(1, "rgba(0, 0, 0, 0.25)");
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Editorial Header
  ctx.textAlign = "center";
  ctx.fillStyle = "#F5D7DB";
  ctx.font = `600 46px ${scriptFont}, cursive`;
  ctx.fillText(
    `${opts.senderName.trim() || "You"} & ${opts.partnerName.trim() || "Partner"}`,
    W / 2,
    108
  );

  ctx.fillStyle = "#FAF5EE";
  ctx.font = `600 92px ${serifFont}, Georgia, serif`;
  ctx.fillText("Our Framed Memories", W / 2, 212);

  ctx.save();
  ctx.strokeStyle = "rgba(244, 179, 189, 0.45)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 240, 264);
  ctx.lineTo(W / 2 - 34, 264);
  ctx.moveTo(W / 2 + 34, 264);
  ctx.lineTo(W / 2 + 240, 264);
  ctx.stroke();
  ctx.fillStyle = "#E88B99";
  drawHeartPath(ctx, W / 2, 264, 24);
  ctx.fill();
  ctx.restore();

  // 3. Load all images in parallel
  const loadedImgs = await Promise.all(
    items.map((item) => loadImageForCanvas(item.photo))
  );

  // 4. Draw Every Polaroid + Its Individual Thought
  const totalGridW = cols * cardW + Math.max(0, cols - 1) * gapX;
  const startX = (W - totalGridW) / 2;

  items.forEach((item, idx) => {
    const row = Math.floor(idx / cols);
    const col = idx % cols;
    const isLastRow = row === rows - 1;
    const itemsInLastRow = items.length - row * cols;
    const rowOffsetX =
      isLastRow && itemsInLastRow < cols
        ? ((cols - itemsInLastRow) * (cardW + gapX)) / 2
        : 0;

    const x = startX + rowOffsetX + col * (cardW + gapX);
    const y = headerH + row * (cardH + gapY);
    const cx = x + cardW / 2;
    const cy = y + cardH / 2;
    const tilt = idx % 2 === 0 ? -0.022 : 0.022;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);

    // Polaroid card frame
    ctx.shadowColor = "rgba(0, 0, 0, 0.42)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = "#FAF6EE";
    drawRoundedRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 14);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    const pad = 16;
    const imgSize = cardW - pad * 2;
    const imgH = Math.round(imgSize * 0.78);
    const img = loadedImgs[idx];
    if (img) {
      drawImageCover(ctx, img, -cardW / 2 + pad, -cardH / 2 + pad, imgSize, imgH);
    } else {
      ctx.fillStyle = "#EFE2E5";
      ctx.fillRect(-cardW / 2 + pad, -cardH / 2 + pad, imgSize, imgH);
    }

    // Memory # title + individual thought
    const textTop = -cardH / 2 + pad + imgH + 42;
    ctx.textAlign = "center";
    ctx.fillStyle = "#7A1830";
    ctx.font = `700 30px ${scriptFont}, cursive`;
    ctx.fillText(`Memory #${idx + 1} ♡`, 0, textTop);

    ctx.fillStyle = "rgba(42, 17, 24, 0.85)";
    ctx.font = `italic 400 22px ${serifFont}, Georgia, serif`;
    const thoughtLines = wrapLines(
      ctx,
      `“${item.thought.trim() || "A moment I never want to fade."}”`,
      cardW - 46,
      2
    );
    thoughtLines.forEach((line, lIdx) => {
      ctx.fillText(line, 0, textTop + 36 + lIdx * 28);
    });

    ctx.restore();
  });

  // 5. Personal Love Note Card Below All Photos
  const noteY = headerH + gridH + 72;
  const noteW = 1360;
  const noteX = (W - noteW) / 2;

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = "#F6EFE3";
  drawRoundedRect(ctx, noteX, noteY, noteW, letterH, 26);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "rgba(158, 30, 43, 0.22)";
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, noteX + 18, noteY + 18, noteW - 36, letterH - 36, 18);
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = "center";
  ctx.fillStyle = "#9E1E2B";
  ctx.font = `600 40px ${scriptFont}, cursive`;
  ctx.fillText(`For ${opts.partnerName.trim() || "You"},`, W / 2, noteY + 82);

  ctx.fillStyle = "#2A1118";
  ctx.font = `italic 400 30px ${serifFont}, Georgia, serif`;
  const personalLines = wrapLines(
    ctx,
    `“${opts.personalNote.trim() || "Every photograph here is a piece of my heart."}”`,
    noteW - 140,
    4
  );
  personalLines.forEach((line, i) => {
    ctx.fillText(line, W / 2, noteY + 142 + i * 44);
  });

  ctx.fillStyle = "#9E1E2B";
  ctx.font = `600 38px ${scriptFont}, cursive`;
  ctx.fillText(
    `— ${opts.senderName.trim() || "Forever Yours"} ♡`,
    W / 2,
    noteY + letterH - 44
  );

  // 6. Clean LoveLink Branding Footer
  const footerY = noteY + letterH + 74;
  ctx.fillStyle = "#FAF5EE";
  ctx.font = `600 40px ${serifFont}, Georgia, serif`;
  ctx.fillText("LoveLink", W / 2, footerY);

  ctx.fillStyle = "rgba(250, 245, 238, 0.72)";
  ctx.font = `500 24px ${sansFont}, system-ui, sans-serif`;
  ctx.fillText("lovelink.in", W / 2, footerY + 40);

  const a = document.createElement("a");
  a.download = `lovelink-album-${opts.slug}.png`;
  a.href = canvas.toDataURL("image/png");
  a.click();
}
