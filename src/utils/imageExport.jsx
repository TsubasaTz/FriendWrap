import { toPng } from 'html-to-image';
import JSZip from 'jszip';
import { getFontFamilyStack } from './fontFamily';

// Wait for local fonts and embedded images before capturing a slide.
async function waitForAssets(element) {
  await document.fonts?.ready;
  await Promise.all(
    [...element.querySelectorAll('img')].map((image) =>
      image.complete
        ? undefined
        : new Promise((resolve) => {
            image.onload = resolve;
            image.onerror = resolve;
          }),
    ),
  );
}

// Render one off-screen export element to a downloadable PNG data URL.
async function renderElement(element, width, height) {
  document.body.appendChild(element);
  element.style.width = `${width}px`;
  element.style.height = `${height}px`;
  await waitForAssets(element);
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const dataUrl = await toPng(element, {
    width,
    height,
    pixelRatio: 1,
    cacheBust: true,
    skipAutoScale: true,
  });
  document.body.removeChild(element);
  return dataUrl;
}

function triggerDownload(url, filename) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

async function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  triggerDownload(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function escapeText(value) {
  const element = document.createElement('span');
  element.textContent = value == null ? '' : String(value);
  return element.innerHTML;
}

// Map slide data to the title and supporting copy used by exported cards.
function getExportTitle(data, slide) {
  if (slide.type === 'quote') return slide.quote;
  if (slide.type === 'letter') return slide.message;
  if (slide.type === 'outro') return slide.title;
  if (slide.type === 'summary') return slide.title || `${data.metadata.recipient}'s highlights`;
  return slide.title || data.metadata.title;
}

function getExportDescription(slide) {
  if (slide.type === 'statistic')
    return `${slide.value?.toLocaleString()} ${slide.unit || ''}\n${slide.description || ''}`;
  if (slide.type === 'ranking')
    return slide.items
      .map(
        (item, index) =>
          `${index + 1}. ${item.label}${item.value != null ? ` — ${item.value.toLocaleString()}` : ''}`,
      )
      .join('\n');
  if (slide.type === 'chart')
    return slide.data.map((item) => `${item.label}: ${item.value}`).join('  •  ');
  if (slide.type === 'memory') return slide.caption || slide.date || '';
  if (slide.type === 'quote')
    return slide.attribution ? `— ${slide.attribution}` : slide.description || '';
  if (slide.type === 'award' || slide.type === 'personality') return slide.description;
  if (slide.type === 'timeline')
    return slide.events.map((event) => `${event.date} • ${event.title}`).join('\n');
  if (slide.type === 'letter') return slide.sender ? `— ${slide.sender}` : '';
  if (slide.type === 'summary') return slide.highlights.join('\n');
  return slide.message || slide.description || '';
}

// Assemble the themed markup shared by summary cards and individual slide exports.
function createSlideElement(data, slide) {
  const element = document.createElement('div');
  element.className = 'export-capture';
  const theme = { ...data.theme, ...slide.theme };
  const title = escapeText(getExportTitle(data, slide));
  const description = escapeText(getExportDescription(slide));
  const descriptionLines = description
    .split('\n')
    .map((line) => `<p>${line}</p>`)
    .join('');
  element.style.background = `linear-gradient(135deg, ${theme.background} 0%, ${theme.primary} 100%)`;
  element.style.color = theme.text;
  element.style.fontFamily = getFontFamilyStack(theme.fontFamily);
  element.innerHTML = `
    <div class="export-decoration export-decoration-a"></div>
    <div class="export-decoration export-decoration-b"></div>
    <div class="export-brand">FRIENDWRAP • ${escapeText(data.metadata.year)}</div>
    <div class="export-copy">
      <p class="export-kicker">${escapeText(slide.type.toUpperCase())}</p>
      <h1>${title}</h1>
      <div class="export-description">${descriptionLines}</div>
    </div>
  `;
  return element;
}

// Create the portrait summary image, using a generated highlights slide if needed.
export async function downloadSummaryCard(data) {
  const summary = data.slides.find((slide) => slide.type === 'summary') || {
    id: 'summary',
    type: 'summary',
    title: `${data.metadata.recipient}'s highlights`,
    highlights: data.slides
      .filter((slide) => ['statistic', 'award'].includes(slide.type))
      .slice(0, 6)
      .map((slide) => slide.title),
  };
  const element = createSlideElement(data, summary);
  element.classList.add('export-portrait');
  const url = await renderElement(element, 1080, 1350);
  const blob = await (await fetch(url)).blob();
  await triggerBlobDownload(blob, `${data.metadata.recipient}-${data.metadata.year}-summary.png`);
}

// Export every slide individually or collect the rendered images into a ZIP.
export async function downloadSlideImages(data, asZip = false) {
  const zip = asZip ? new JSZip() : null;
  for (let index = 0; index < data.slides.length; index += 1) {
    const element = createSlideElement(data, data.slides[index]);
    element.classList.add('export-story');
    const url = await renderElement(element, 1080, 1920);
    const blob = await (await fetch(url)).blob();
    if (asZip) {
      zip.file(`slide-${String(index + 1).padStart(2, '0')}.png`, await blob.arrayBuffer());
    } else {
      await triggerBlobDownload(
        blob,
        `${data.metadata.recipient}-${data.metadata.year}-slide-${index + 1}.png`,
      );
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }
  if (asZip) {
    const blob = await zip.generateAsync({ type: 'blob' });
    await triggerBlobDownload(
      blob,
      `${data.metadata.recipient}-${data.metadata.year}-friendwrap.zip`,
    );
  }
}

// Download the original JSON without transforming its Viewer-compatible structure.
export async function downloadJson(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  await triggerBlobDownload(
    blob,
    `${data.metadata.recipient}-${data.metadata.year}-friendwrap.json`,
  );
}

// Share the summary image when supported, otherwise download it as a fallback.
export async function shareSummaryCard(data) {
  const summary = data.slides.find((slide) => slide.type === 'summary') || data.slides[0];
  const element = createSlideElement(data, summary);
  element.classList.add('export-square');
  const url = await renderElement(element, 1080, 1080);
  const response = await fetch(url);
  const blob = await response.blob();
  const file = new File([blob], 'friendwrap-summary.png', { type: 'image/png' });
  if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
    await navigator.share({
      title: `${data.metadata.recipient}'s FriendWrap`,
      text: 'Every friendship has a story.',
      files: [file],
    });
  } else {
    triggerDownload(url, `${data.metadata.recipient}-${data.metadata.year}-friendwrap.png`);
  }
}
