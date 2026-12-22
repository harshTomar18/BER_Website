/**
 * Offscreen Canvas Texture Generators for the Shattered Smoked-Glass Hero.
 * Draws BER Services typography & controls directly onto high-DPR canvases
 * so every shard carries its exact slice of the printed page.
 */

function fillTrackedText(ctx, text, x, y, letterSpacingPx, align = 'left') {
  if (!letterSpacingPx) {
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
    return;
  }

  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth = widths.reduce((acc, w) => acc + w, 0) + letterSpacingPx * Math.max(0, chars.length - 1);

  let cursorX = x;
  if (align === 'center') cursorX = x - totalWidth / 2;
  else if (align === 'right') cursorX = x - totalWidth;

  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cursorX, y);
    cursorX += widths[i] + letterSpacingPx;
  }
}

function wrapLines(ctx, text, maxWidth, maxLines = 2) {
  const words = (text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';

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

export function drawPanelCanvas(canvas, panelW, panelH, S, heroData) {
  const dpr = Math.max(1.5, Math.min(window.devicePixelRatio || 1.5, 2));
  canvas.width = Math.round(panelW * dpr);
  canvas.height = Math.round(panelH * dpr);

  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, panelW, panelH);

  const padX = Math.max(24, 96 * S);
  const isCompact = panelW < 640;

  // 1. Eyebrow
  const eyebrowSize = Math.max(9, 11 * S);
  const eyebrowY = panelH * 0.135;
  const eyebrowText = (heroData?.badge || 'ENTERPRISE TECHNOLOGY FLAGSHIP').toUpperCase();
  ctx.font = `500 ${eyebrowSize}px Inter, Poppins, sans-serif`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
  ctx.textBaseline = 'alphabetic';
  fillTrackedText(ctx, eyebrowText, padX, eyebrowY, eyebrowSize * 0.2, 'left');

  // 2. Headline ("Custom Website &" / "Digital Solutions.")
  const headSize = Math.min(panelW * 0.078, panelH * 0.20);
  const headLeading = headSize * 0.97;
  const line1 = heroData?.title || 'Custom Website &';
  const line2 = heroData?.titleSub || 'Digital Solutions.';
  const headStartY = eyebrowY + Math.max(24, 42 * S) + headSize * 0.85;

  ctx.font = `500 ${headSize}px Inter, Poppins, sans-serif`;
  const grad = ctx.createLinearGradient(0, headStartY - headSize, 0, headStartY + headLeading * 1.15);
  grad.addColorStop(0, '#dcdce0');
  grad.addColorStop(1, '#bdbdc3');
  ctx.fillStyle = grad;
  fillTrackedText(ctx, line1, padX, headStartY, -headSize * 0.045, 'left');
  fillTrackedText(ctx, line2, padX, headStartY + headLeading, -headSize * 0.045, 'left');

  // 3. Two-line subtext
  const subSize = Math.max(12, Math.min(18 * S, panelW * 0.025));
  const subLeading = subSize * 1.52;
  const subStartY = headStartY + headLeading + Math.max(26, 44 * S);
  const subMaxW = Math.min(panelW - padX * 2, Math.max(280, 560 * S));
  ctx.font = `400 ${subSize}px Inter, Poppins, sans-serif`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  const subLines = wrapLines(
    ctx,
    heroData?.description ||
      'Professional web development services with custom, responsive, and SEO-ready websites built for business growth.',
    subMaxW,
    2
  );
  subLines.forEach((ln, idx) => {
    ctx.textAlign = 'left';
    ctx.fillText(ln, padX, subStartY + idx * subLeading);
  });

  // 4. Primary Pill CTA + "Watch Reel →" link
  const ctaY = subStartY + subLines.length * subLeading + Math.max(22, 34 * S);
  const btnH = Math.max(34, 40 * S);
  const btnLabel = heroData?.primaryCta?.text || 'Get a Free Consultation';
  const btnFont = Math.max(12, 13.5 * S);
  ctx.font = `500 ${btnFont}px Inter, Poppins, sans-serif`;
  const btnW = Math.max(116 * S, ctx.measureText(btnLabel).width + Math.max(32, 40 * S));
  const btnRadius = Math.max(5, 6 * S);

  // Pill background (light)
  ctx.fillStyle = '#ededf2';
  ctx.beginPath();
  ctx.roundRect(padX, ctaY, btnW, btnH, btnRadius);
  ctx.fill();

  ctx.fillStyle = '#09090d';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(btnLabel, padX + btnW / 2, ctaY + btnH / 2 + 0.5);

  // Secondary link: "Watch Reel →"
  const linkX = padX + btnW + Math.max(18, 28 * S);
  const linkText = 'Watch Reel →';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.textAlign = 'left';
  ctx.fillText(linkText, linkX, ctaY + btnH / 2 + 0.5);

  // 5. Bottom-left & Bottom-right micro labels
  const footSize = Math.max(9, 11 * S);
  const footY = panelH - Math.max(18, 34 * S);
  ctx.font = `400 ${footSize}px Inter, Poppins, sans-serif`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillText('© BER Services', padX, footY);

  if (!isCompact) {
    ctx.textAlign = 'right';
    ctx.fillText('500+ Projects · 99.98% Uptime', panelW - padX, footY);
  }
}

export function drawNavCanvas(canvas, navW, navH, S) {
  const dpr = Math.max(1.5, Math.min(window.devicePixelRatio || 1.5, 2));
  canvas.width = Math.round(navW * dpr);
  canvas.height = Math.round(navH * dpr);

  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, navW, navH);

  const padX = Math.max(20, 40 * S);
  const cy = navH / 2;

  // Square brand mark
  const markSize = Math.max(16, 20 * S);
  const markX = padX;
  const markY = cy - markSize / 2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = Math.max(1.4, 1.8 * S);
  ctx.beginPath();
  ctx.roundRect(markX, markY, markSize, markSize, Math.max(3, 4 * S));
  ctx.stroke();

  // Inner facet accent
  ctx.fillStyle = '#16a1ce';
  ctx.beginPath();
  ctx.arc(markX + markSize / 2, markY + markSize / 2, markSize * 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Brand name
  const brandFont = Math.max(12.5, 14.5 * S);
  ctx.font = `600 ${brandFont}px Inter, Poppins, sans-serif`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('BER Services', markX + markSize + Math.max(8, 12 * S), cy + 0.5);

  // Center nav links
  if (navW >= 600) {
    const linkFont = Math.max(12, 13.5 * S);
    ctx.font = `400 ${linkFont}px Inter, Poppins, sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.textAlign = 'center';
    ctx.fillText('Services   ·   Portfolio   ·   About', navW / 2, cy + 0.5);
  }

  // Right link
  const rightFont = Math.max(12, 13.5 * S);
  ctx.font = `500 ${rightFont}px Inter, Poppins, sans-serif`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
  ctx.textAlign = 'right';
  ctx.fillText('Contact Us', navW - padX, cy + 0.5);
}
