import JSZip from 'jszip';
import {
  computeWordmarkFontSize,
  extractBrandInitials,
  getArchetypeForConcept,
  getEmblemSvgMarkup,
  resolveFontPairing,
  resolvePaletteColors,
  splitBrandDisplay,
} from '../components/ArtNovaLogo';
import {
  BrandIdentity,
  BrandPalette,
  LogoConfig,
  LogoConceptMeta,
  LogoLayout,
} from '../types/brand';

export function hexToRgbString(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return 'rgb(20, 20, 19)';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgb(${r}, ${g}, ${b})`;
}

export function slugifyBrandName(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'artenova-brand'
  );
}

export function buildStandaloneSvgString(
  svgElement: SVGSVGElement,
  backgroundHex?: string
): string {
  const clone = svgElement.cloneNode(true) as SVGSVGElement;
  clone.removeAttribute('class');

  const viewBox = clone.getAttribute('viewBox') || '0 0 430 108';
  const [, , vbW, vbH] = viewBox.split(/\s+/).map(Number);

  clone.setAttribute('width', String(vbW || 430));
  clone.setAttribute('height', String(vbH || 108));
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = `@import url('https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,500;0,6..96,600;1,6..96,500&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=DM+Sans:wght@600&family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,500&family=Manrope:wght@600&family=Outfit:wght@500;600&family=Playfair+Display:ital,wght@0,500;0,600;1,500&family=Plus+Jakarta+Sans:wght@600&display=swap');`;
  defs.appendChild(style);
  clone.insertBefore(defs, clone.firstChild);

  if (backgroundHex) {
    const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bgRect.setAttribute('x', '0');
    bgRect.setAttribute('y', '0');
    bgRect.setAttribute('width', '100%');
    bgRect.setAttribute('height', '100%');
    bgRect.setAttribute('fill', backgroundHex);
    clone.insertBefore(bgRect, defs.nextSibling);
  }

  const serializer = new XMLSerializer();
  return `<?xml version="1.0" encoding="UTF-8"?>\n${serializer.serializeToString(clone)}`;
}

export function buildProgrammaticSvgString(
  identity: BrandIdentity,
  config: LogoConfig,
  palettes: BrandPalette[],
  concepts: LogoConceptMeta[],
  overrideLayout?: LogoLayout,
  backgroundHex?: string
): string {
  const layout = overrideLayout || config.layout;
  const {ink, muted, accent} = resolvePaletteColors(
    config.paletteId,
    config.surface,
    config.customAccent,
    palettes
  );
  const fontPair = resolveFontPairing(config.fontPairId);
  const archetype = getArchetypeForConcept(config.concept, concepts);
  const initials = extractBrandInitials(identity.brandName);
  const displayTitle =
    identity.brandName.trim().toLowerCase() === 'arténova shop'
      ? 'ArtéNova'
      : identity.brandName.trim() || 'ArtéNova';
  const {lead, accentWord} = splitBrandDisplay(displayTitle);
  const fontSize = computeWordmarkFontSize(displayTitle);
  const subLabel =
    identity.brandName.trim().toLowerCase() === 'arténova shop' &&
    identity.subtitle === 'MAISON DIGITALE'
      ? 'SHOP · MAISON DIGITALE'
      : identity.subtitle || 'STUDIO & IDENTITÉ';

  const escapeXml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const fontStyleImport = `<defs><style>@import url('https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,500;0,6..96,600;1,6..96,500&amp;family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&amp;family=DM+Sans:wght@600&amp;family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,500&amp;family=Manrope:wght@600&amp;family=Outfit:wght@500;600&amp;family=Playfair+Display:ital,wght@0,500;0,600;1,500&amp;family=Plus+Jakarta+Sans:wght@600&amp;display=swap');</style></defs>`;
  const bgRect = backgroundHex
    ? `<rect x="0" y="0" width="100%" height="100%" fill="${backgroundHex}" />`
    : '';

  if (layout === 'mark') {
    const emblem = getEmblemSvgMarkup(
      archetype,
      ink,
      accent,
      config.strokeWeight * 1.35,
      initials,
      fontPair.displayFamily
    );
    return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="512" height="512">${fontStyleImport}${bgRect}${emblem}</svg>`;
  }

  const emblem = getEmblemSvgMarkup(
    archetype,
    ink,
    accent,
    config.strokeWeight * 1.25,
    initials,
    fontPair.displayFamily
  );

  if (layout === 'stacked') {
    const viewWidth = Math.max(340, displayTitle.length * 24 + 60);
    const centerX = viewWidth / 2;
    const viewHeight = config.showSubtitle ? 214 : 176;
    const subtitleNode = config.showSubtitle
      ? `<line x1="${centerX - 110}" y1="178" x2="${centerX - 78}" y2="178" stroke="${accent}" stroke-width="1" opacity="0.75" />
         <text x="${centerX}" y="182" text-anchor="middle" fill="${muted}" style="font-family:${fontPair.bodyFamily};font-weight:600;font-size:10.5px;letter-spacing:${3.8 + config.letterSpacing * 0.35}px;">${escapeXml(subLabel.slice(0, 22))}</text>
         <line x1="${centerX + 78}" y1="178" x2="${centerX + 110}" y2="178" stroke="${accent}" stroke-width="1" opacity="0.75" />`
      : '';
    return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewWidth} ${viewHeight}" width="${viewWidth}" height="${viewHeight}">${fontStyleImport}${bgRect}<g transform="translate(${centerX - 45}, 10) scale(0.9)">${emblem}</g><text x="${centerX}" y="148" text-anchor="middle" fill="${ink}" style="font-family:${fontPair.displayFamily};font-weight:600;font-size:${fontSize}px;letter-spacing:${config.letterSpacing * 0.5}px;">${escapeXml(lead)}${accentWord ? `<tspan font-style="${fontPair.supportsItalic ? 'italic' : 'normal'}" font-weight="500">${escapeXml(accentWord)}</tspan>` : ''}</text>${subtitleNode}</svg>`;
  }

  const horizWidth = Math.max(
    430,
    150 + displayTitle.length * (fontSize * 0.62) + 40
  );
  const subtitleNode = config.showSubtitle
    ? `<text x="136" y="82" fill="${muted}" style="font-family:${fontPair.bodyFamily};font-weight:600;font-size:10.5px;letter-spacing:${4.5 + config.letterSpacing * 0.35}px;">${escapeXml(subLabel)}</text>`
    : '';
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${horizWidth} 108" width="${horizWidth}" height="108">${fontStyleImport}${bgRect}<g transform="translate(10, 9) scale(0.9)">${emblem}</g><line x1="114" y1="26" x2="114" y2="82" stroke="${accent}" stroke-width="1" opacity="0.55" /><text x="134" y="${config.showSubtitle ? 58 : 66}" fill="${ink}" style="font-family:${fontPair.displayFamily};font-weight:600;font-size:${fontSize}px;letter-spacing:${config.letterSpacing * 0.5}px;">${escapeXml(lead)}${accentWord ? `<tspan font-style="${fontPair.supportsItalic ? 'italic' : 'normal'}" font-weight="500">${escapeXml(accentWord)}</tspan>` : ''}</text>${subtitleNode}</svg>`;
}

export function triggerFileDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadLogoSvg(
  svgElement: SVGSVGElement,
  identity: BrandIdentity,
  config: LogoConfig,
  withBackground: boolean,
  backgroundHex: string
) {
  const svgString = buildStandaloneSvgString(
    svgElement,
    withBackground ? backgroundHex : undefined
  );
  const blob = new Blob([svgString], {type: 'image/svg+xml;charset=utf-8'});
  const slug = slugifyBrandName(identity.brandName);
  const suffix = `${config.concept}-${config.layout}-${config.surface}`;
  triggerFileDownload(blob, `${slug}-${suffix}.svg`);
}

function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  trackingPx: number,
  align: 'left' | 'center'
) {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((acc, w) => acc + w, 0) +
    Math.max(0, chars.length - 1) * trackingPx;

  let cursorX = align === 'center' ? x - totalWidth / 2 : x;
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cursorX, y);
    cursorX += widths[i] + trackingPx;
  }
  return totalWidth;
}

function loadSvgImage(svgMarkup: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svgMarkup], {type: 'image/svg+xml;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Impossible de charger le vecteur'));
    };
    img.src = url;
  });
}

export async function renderLogoPngBlob(
  identity: BrandIdentity,
  config: LogoConfig,
  palettes: BrandPalette[],
  concepts: LogoConceptMeta[],
  withBackground: boolean,
  targetWidth = 2048,
  overrideLayout?: LogoLayout
): Promise<Blob> {
  const fontPair = resolveFontPairing(config.fontPairId);
  if (document.fonts) {
    await Promise.allSettled([
      document.fonts.load(`600 46px ${fontPair.displayFamily}`),
      document.fonts.load(`italic 500 46px ${fontPair.displayFamily}`),
      document.fonts.load(`600 11px ${fontPair.bodyFamily}`),
    ]);
    await document.fonts.ready;
  }

  const layout = overrideLayout || config.layout;
  const {ink, muted, bg, accent} = resolvePaletteColors(
    config.paletteId,
    config.surface,
    config.customAccent,
    palettes
  );
  const archetype = getArchetypeForConcept(config.concept, concepts);
  const initials = extractBrandInitials(identity.brandName);
  const displayTitle =
    identity.brandName.trim().toLowerCase() === 'arténova shop'
      ? 'ArtéNova'
      : identity.brandName.trim() || 'ArtéNova';
  const {lead, accentWord} = splitBrandDisplay(displayTitle);
  const fontSize = computeWordmarkFontSize(displayTitle);
  const subLabel =
    identity.brandName.trim().toLowerCase() === 'arténova shop' &&
    identity.subtitle === 'MAISON DIGITALE'
      ? 'SHOP · MAISON DIGITALE'
      : identity.subtitle || 'STUDIO & IDENTITÉ';

  const vbW =
    layout === 'mark'
      ? 100
      : layout === 'stacked'
        ? Math.max(340, displayTitle.length * 24 + 60)
        : Math.max(430, 150 + displayTitle.length * (fontSize * 0.62) + 40);
  const vbH =
    layout === 'mark'
      ? 100
      : layout === 'stacked'
        ? config.showSubtitle
          ? 214
          : 176
        : 108;

  const scale = targetWidth / vbW;
  const width = targetWidth;
  const height = Math.round(vbH * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D indisponible');

  if (withBackground) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.scale(scale, scale);

  const emblemStroke =
    layout === 'mark' ? config.strokeWeight * 1.35 : config.strokeWeight * 1.25;

  // Draw emblem cleanly (if monogram contains text, draw geometry + initials in canvas for font accuracy)
  const emblemMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="400" height="400">${getEmblemSvgMarkup(
    archetype,
    ink,
    accent,
    emblemStroke,
    archetype === 'arch' ? initials : '',
    fontPair.displayFamily
  )}</svg>`;
  const emblemImg = await loadSvgImage(emblemMarkup);

  const drawEmblemInitials = (offsetX: number, offsetY: number, boxScale: number) => {
    if (archetype === 'arch') return;
    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(boxScale, boxScale);
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const size =
      archetype === 'octagon'
        ? 34
        : archetype === 'prism'
          ? 24
          : archetype === 'horizon'
            ? 22
            : 28;
    const posX = archetype === 'orbit' ? 48 : 50;
    const posY =
      archetype === 'octagon'
        ? 61
        : archetype === 'horizon'
          ? 49
          : archetype === 'orbit'
            ? 59
            : 58;
    ctx.font = `600 ${size}px ${fontPair.displayFamily}`;
    ctx.fillText(initials, posX, posY);
    ctx.restore();
  };

  if (layout === 'mark') {
    ctx.drawImage(emblemImg, 0, 0, 100, 100);
    drawEmblemInitials(0, 0, 1);
  } else if (layout === 'stacked') {
    const centerX = vbW / 2;
    ctx.drawImage(emblemImg, centerX - 45, 10, 90, 90);
    drawEmblemInitials(centerX - 45, 10, 0.9);

    const trackingMain = config.letterSpacing * 0.5;
    ctx.font = `600 ${fontSize}px ${fontPair.displayFamily}`;
    const wLead =
      ctx.measureText(lead).width +
      Math.max(0, lead.length - 1) * trackingMain;
    const italicPrefix = fontPair.supportsItalic ? 'italic 500' : '500';
    ctx.font = `${italicPrefix} ${fontSize}px ${fontPair.displayFamily}`;
    const wAccent = accentWord
      ? ctx.measureText(accentWord).width +
        Math.max(0, accentWord.length - 1) * trackingMain
      : 0;
    const totalWordWidth = wLead + wAccent + (accentWord ? trackingMain : 0);
    const startX = centerX - totalWordWidth / 2;

    ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `600 ${fontSize}px ${fontPair.displayFamily}`;
    const drawnLead = drawSpacedText(ctx, lead, startX, 148, trackingMain, 'left');
    if (accentWord) {
      ctx.font = `${italicPrefix} ${fontSize}px ${fontPair.displayFamily}`;
      drawSpacedText(
        ctx,
        accentWord,
        startX + drawnLead + trackingMain,
        148,
        trackingMain,
        'left'
      );
    }

    if (config.showSubtitle) {
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(centerX - 110, 178);
      ctx.lineTo(centerX - 78, 178);
      ctx.moveTo(centerX + 78, 178);
      ctx.lineTo(centerX + 110, 178);
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.fillStyle = muted;
      ctx.font = `600 10.5px ${fontPair.bodyFamily}`;
      drawSpacedText(
        ctx,
        subLabel.slice(0, 22),
        centerX,
        182,
        3.8 + config.letterSpacing * 0.35,
        'center'
      );
    }
  } else {
    ctx.drawImage(emblemImg, 10, 9, 90, 90);
    drawEmblemInitials(10, 9, 0.9);

    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(114, 26);
    ctx.lineTo(114, 82);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const trackingMain = config.letterSpacing * 0.5;
    const textY = config.showSubtitle ? 58 : 66;
    ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `600 ${fontSize}px ${fontPair.displayFamily}`;
    const drawnLead = drawSpacedText(ctx, lead, 134, textY, trackingMain, 'left');
    if (accentWord) {
      const italicPrefix = fontPair.supportsItalic ? 'italic 500' : '500';
      ctx.font = `${italicPrefix} ${fontSize}px ${fontPair.displayFamily}`;
      drawSpacedText(
        ctx,
        accentWord,
        134 + drawnLead + trackingMain,
        textY,
        trackingMain,
        'left'
      );
    }

    if (config.showSubtitle) {
      ctx.fillStyle = muted;
      ctx.font = `600 10.5px ${fontPair.bodyFamily}`;
      drawSpacedText(
        ctx,
        subLabel,
        136,
        82,
        4.5 + config.letterSpacing * 0.35,
        'left'
      );
    }
  }

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (pngBlob) => {
        if (!pngBlob) {
          reject(new Error('Échec de génération PNG'));
          return;
        }
        resolve(pngBlob);
      },
      'image/png',
      1
    );
  });
}

export async function downloadLogoPng(
  identity: BrandIdentity,
  config: LogoConfig,
  palettes: BrandPalette[],
  concepts: LogoConceptMeta[],
  withBackground: boolean,
  targetWidth = 2048
) {
  const pngBlob = await renderLogoPngBlob(
    identity,
    config,
    palettes,
    concepts,
    withBackground,
    targetWidth
  );
  const slug = slugifyBrandName(identity.brandName);
  const suffix = `${config.concept}-${config.layout}-${config.surface}${withBackground ? '' : '-transparent'}`;
  triggerFileDownload(pngBlob, `${slug}-${suffix}.png`);
}

export async function renderFaviconPngBlob(
  identity: BrandIdentity,
  config: LogoConfig,
  palettes: BrandPalette[],
  concepts: LogoConceptMeta[]
): Promise<Blob> {
  const fontPair = resolveFontPairing(config.fontPairId);
  if (document.fonts) {
    await document.fonts.ready;
  }

  const {ink, bg, accent} = resolvePaletteColors(
    config.paletteId,
    config.surface,
    config.customAccent,
    palettes
  );
  const archetype = getArchetypeForConcept(config.concept, concepts);
  const initials = extractBrandInitials(identity.brandName);

  const svgMarkup = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="512" height="512">
  <rect width="100" height="100" rx="22" fill="${bg}" />
  <g transform="translate(12, 12) scale(0.76)">
    ${getEmblemSvgMarkup(
      archetype,
      ink,
      accent,
      config.strokeWeight * 1.4,
      archetype === 'arch' ? initials : '',
      fontPair.displayFamily
    )}
  </g>
</svg>`;

  const img = await loadSvgImage(svgMarkup);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D indisponible');
  ctx.drawImage(img, 0, 0, 512, 512);

  if (archetype !== 'arch') {
    ctx.save();
    ctx.scale(5.12, 5.12);
    ctx.translate(12, 12);
    ctx.scale(0.76, 0.76);
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const size =
      archetype === 'octagon'
        ? 34
        : archetype === 'prism'
          ? 24
          : archetype === 'horizon'
            ? 22
            : 28;
    const posX = archetype === 'orbit' ? 48 : 50;
    const posY =
      archetype === 'octagon'
        ? 61
        : archetype === 'horizon'
          ? 49
          : archetype === 'orbit'
            ? 59
            : 58;
    ctx.font = `600 ${size}px ${fontPair.displayFamily}`;
    ctx.fillText(initials, posX, posY);
    ctx.restore();
  }

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Échec favicon'));
        return;
      }
      resolve(blob);
    }, 'image/png');
  });
}

export async function downloadFaviconPack(
  identity: BrandIdentity,
  config: LogoConfig,
  palettes: BrandPalette[],
  concepts: LogoConceptMeta[]
) {
  const blob = await renderFaviconPngBlob(identity, config, palettes, concepts);
  const slug = slugifyBrandName(identity.brandName);
  triggerFileDownload(blob, `${slug}-favicon-512.png`);
}

export async function exportBrandKitZip(
  identity: BrandIdentity,
  config: LogoConfig,
  palettes: BrandPalette[],
  concepts: LogoConceptMeta[]
) {
  const zip = new JSZip();
  const slug = slugifyBrandName(identity.brandName);
  const {palette, ink, muted, bg, accent} = resolvePaletteColors(
    config.paletteId,
    config.surface,
    config.customAccent,
    palettes
  );
  const fontPair = resolveFontPairing(config.fontPairId);

  const svgFolder = zip.folder('01-logos-svg');
  const pngFolder = zip.folder('02-exports-hd');
  const guideFolder = zip.folder('03-charte-graphique');

  const horizontalSvg = buildProgrammaticSvgString(
    identity,
    config,
    palettes,
    concepts,
    'horizontal'
  );
  const stackedSvg = buildProgrammaticSvgString(
    identity,
    config,
    palettes,
    concepts,
    'stacked'
  );
  const markSvg = buildProgrammaticSvgString(
    identity,
    config,
    palettes,
    concepts,
    'mark'
  );

  svgFolder?.file(`${slug}-horizontal.svg`, horizontalSvg);
  svgFolder?.file(`${slug}-empile.svg`, stackedSvg);
  svgFolder?.file(`${slug}-monogramme.svg`, markSvg);

  const [pngTransparent, pngWithBg, faviconBlob] = await Promise.all([
    renderLogoPngBlob(identity, config, palettes, concepts, false, 2048, 'horizontal'),
    renderLogoPngBlob(identity, config, palettes, concepts, true, 2048, 'stacked'),
    renderFaviconPngBlob(identity, config, palettes, concepts),
  ]);

  pngFolder?.file(`${slug}-horizontal-transparent-2048.png`, pngTransparent);
  pngFolder?.file(`${slug}-empile-fond-2048.png`, pngWithBg);
  pngFolder?.file(`${slug}-favicon-512.png`, faviconBlob);

  const tokens = {
    brand: identity,
    palette: {
      name: palette.name,
      activeSurface: config.surface,
      ink: {hex: ink, rgb: hexToRgbString(ink)},
      background: {hex: bg, rgb: hexToRgbString(bg)},
      accent: {hex: accent, rgb: hexToRgbString(accent)},
      muted: {hex: muted, rgb: hexToRgbString(muted)},
    },
    typography: {
      display: fontPair.displayLabel,
      body: fontPair.bodyLabel,
      trackingOffset: config.letterSpacing,
    },
    geometry: {
      concept: config.concept,
      strokeWeightPx: config.strokeWeight,
    },
    generatedBy: 'ArtéNova Design Prod',
  };

  guideFolder?.file('design-tokens.json', JSON.stringify(tokens, null, 2));

  const escapeHtmlText = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  const safeBrandName = escapeHtmlText(identity.brandName);
  const safeBrandStory = escapeHtmlText(identity.brandStory);

  const htmlSheet = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <title>Charte Graphique — ${safeBrandName}</title>
  <link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,wght@0,500;0,600;1,500&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=DM+Sans:wght@400;600&family=Fraunces:ital,wght@0,500;0,600;1,500&family=Manrope:wght@400;600&family=Outfit:wght@500;600&family=Playfair+Display:ital,wght@0,500;0,600;1,500&family=Plus+Jakarta+Sans:wght@400;600&display=swap" rel="stylesheet" />
  <style>
    body { font-family: ${fontPair.bodyFamily}; background: #F6F4EF; color: #141413; margin: 0; padding: 48px; line-height: 1.6; }
    .container { max-width: 900px; margin: 0 auto; }
    h1, h2 { font-family: ${fontPair.displayFamily}; font-weight: 600; }
    .card { background: #fff; border: 1px solid rgba(0,0,0,0.08); border-radius: 12px; padding: 32px; margin-bottom: 24px; }
    .stage { background: ${bg}; padding: 48px; border-radius: 8px; display: flex; justify-content: center; align-items: center; }
    .swatches { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
    .swatch { border: 1px solid rgba(0,0,0,0.1); border-radius: 8px; overflow: hidden; background: #fff; }
    .swatch-color { height: 72px; }
    .swatch-meta { padding: 12px; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <p style="font-size:12px;color:#6E6B65;">Charte Graphique Officielle · ArtéNova Design Prod</p>
    <h1 style="font-size:44px;margin:8px 0 12px;">${safeBrandName}</h1>
    <p style="color:#5D5A54;max-width:640px;">${safeBrandStory}</p>
    <div class="card">
      <h2>Logotype Principal</h2>
      <div class="stage">${horizontalSvg}</div>
    </div>
    <div class="card">
      <h2>Palette Chromatique</h2>
      <div class="swatches">
        <div class="swatch"><div class="swatch-color" style="background:${ink}"></div><div class="swatch-meta"><strong>Encre</strong><br/>${ink}<br/>${hexToRgbString(ink)}</div></div>
        <div class="swatch"><div class="swatch-color" style="background:${bg}"></div><div class="swatch-meta"><strong>Fond</strong><br/>${bg}<br/>${hexToRgbString(bg)}</div></div>
        <div class="swatch"><div class="swatch-color" style="background:${accent}"></div><div class="swatch-meta"><strong>Accent</strong><br/>${accent}<br/>${hexToRgbString(accent)}</div></div>
        <div class="swatch"><div class="swatch-color" style="background:${muted}"></div><div class="swatch-meta"><strong>Secondaire</strong><br/>${muted}<br/>${hexToRgbString(muted)}</div></div>
      </div>
    </div>
    <div class="card">
      <h2>Spécifications Typographiques</h2>
      <p><strong>Titres :</strong> ${fontPair.displayLabel}</p>
      <p><strong>Corps &amp; UI :</strong> ${fontPair.bodyLabel}</p>
      <p><strong>Zone de protection minimale :</strong> 1× largeur de l'emblème sur les quatre côtés.</p>
    </div>
  </div>
</body>
</html>`;

  guideFolder?.file('charte-graphique.html', htmlSheet);

  const zipBlob = await zip.generateAsync({type: 'blob'});
  triggerFileDownload(zipBlob, `${slug}-brand-kit-artenova.zip`);
}
