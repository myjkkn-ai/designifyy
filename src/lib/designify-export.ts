import type { DesignContent, DesignType } from "@/lib/designify";

export type PreparedDesignFiles = { png: Blob; pdf: Blob; pptx?: Blob };

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export async function deliverFile(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  downloadBlob(blob, filename);
}

function colorForPresentation(hex: string) {
  return hex.replace("#", "").slice(0, 6).toUpperCase();
}

function isLightColor(hex: string) {
  const value = colorForPresentation(hex);
  const channels = [0, 2, 4].map((offset) => Number.parseInt(value.slice(offset, offset + 2), 16) / 255);
  const linear = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return (0.2126 * (linear[0] ?? 0) + 0.7152 * (linear[1] ?? 0) + 0.0722 * (linear[2] ?? 0)) > 0.55;
}

function blobAsDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("The image could not be read."));
    reader.onerror = () => reject(new Error("The image could not be read."));
    reader.readAsDataURL(blob);
  });
}

async function makePptx(content: DesignContent, title: string, imageData?: string) {
  const PptxGenJS = (await import("pptxgenjs")).default;
  const presentation = new PptxGenJS();
  presentation.layout = "LAYOUT_WIDE";
  presentation.author = "Designify";
  presentation.title = title;
  const slides = content.slides.length > 0 ? content.slides : [{ title: content.headline, body: content.body }];
  slides.forEach((item, index) => {
    const slide = presentation.addSlide();
    const background = colorForPresentation(content.backgroundColor);
    const accent = colorForPresentation(content.accentColor);
    const lightBackground = isLightColor(content.backgroundColor);
    slide.background = { color: background };
    slide.addShape(presentation.ShapeType.rect, { x: 0, y: 0, w: 0.2, h: 7.5, fill: { color: accent }, line: { color: accent } });
    slide.addShape(presentation.ShapeType.ellipse, { x: 10.1, y: -1.25, w: 4.1, h: 4.1, fill: { color: accent, transparency: 84 }, line: { color: accent, transparency: 100 } });
    if (imageData) slide.addImage({ data: imageData, x: 8.45, y: 2.25, w: 3.55, h: 2.65 });
    slide.addText(index === 0 ? content.headline || title : item.title, {
      x: 0.85, y: 0.85, w: imageData ? 7.25 : 10.7, h: 1.35, fontFace: content.fontFamily, fontSize: index === 0 ? 38 : 32,
      bold: true, color: lightBackground ? "302943" : "FFFFFF", margin: 0, breakLine: false,
    });
    if (index === 0 && content.subtitle) {
      slide.addText(content.subtitle, { x: 0.9, y: 2.3, w: imageData ? 7.1 : 10, h: 0.55, fontFace: content.fontFamily, fontSize: 18, color: accent, margin: 0 });
    }
    slide.addShape(presentation.ShapeType.line, { x: 0.9, y: 3.05, w: 1.05, h: 0, line: { color: accent, width: 2.5 } });
    slide.addText(index === 0 ? item.body || content.body : item.body, {
      x: 0.9, y: 3.45, w: imageData ? 7.1 : 10.1, h: 1.45, fontFace: content.fontFamily, fontSize: 21,
      color: lightBackground ? "5D566C" : "F7F3FF", margin: 0,
      breakLine: false, valign: "top",
    });
    slide.addText(`DESIGNIFY   ·   ${String(index + 1).padStart(2, "0")}`, { x: 0.9, y: 6.85, w: 4.2, h: 0.25, fontFace: content.fontFamily, fontSize: 10, charSpacing: 1.2, color: accent, margin: 0 });
  });
  const result = await presentation.write({ outputType: "blob" });
  if (!(result instanceof Blob)) throw new Error("PowerPoint export returned an unexpected file format.");
  const { strFromU8, strToU8, unzipSync, zipSync } = await import("fflate");
  const archive = unzipSync(new Uint8Array(await result.arrayBuffer()));
  const contentTypes = archive["[Content_Types].xml"];
  const presentationXml = archive["ppt/presentation.xml"];
  if (!contentTypes || !presentationXml) throw new Error("PowerPoint export is missing required document metadata.");

  archive["[Content_Types].xml"] = strToU8(strFromU8(contentTypes).replace(
    /<Override\b[^>]*\bPartName="([^"]+)"[^>]*\/>/g,
    (entry, partName: string) => archive[partName.replace(/^\//, "")] ? entry : "",
  ));

  let fixedPresentation = strFromU8(presentationXml);
  const masterList = fixedPresentation.match(/<p:sldMasterIdLst>[\s\S]*?<\/p:sldMasterIdLst>/)?.[0];
  const notesList = fixedPresentation.match(/<p:notesMasterIdLst>[\s\S]*?<\/p:notesMasterIdLst>/)?.[0];
  const slideList = fixedPresentation.match(/<p:sldIdLst>[\s\S]*?<\/p:sldIdLst>/)?.[0];
  if (masterList && notesList && slideList) {
    fixedPresentation = fixedPresentation
      .replace(notesList, "")
      .replace(slideList, "")
      .replace(masterList, `${masterList}${notesList}${slideList}`);
  }
  archive["ppt/presentation.xml"] = strToU8(fixedPresentation);

  const normalized = zipSync(archive, { level: 6 });
  return new Blob([normalized], { type: "application/vnd.openxmlformats-officedocument.presentationml.presentation" });
}

async function imageDataFromNode(node: HTMLElement) {
  const image = node.querySelector("img");
  if (!image) return undefined;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d");
  if (!context) return undefined;
  context.drawImage(image, 0, 0);
  return canvas.toDataURL("image/png").replace(/^data:/, "");
}

export async function buildExportFiles(node: HTMLElement, type: DesignType, content: DesignContent, title: string): Promise<PreparedDesignFiles> {
  const { toBlob } = await import("html-to-image");
  const png = await toBlob(node, { pixelRatio: 2, cacheBust: true, skipFonts: true, backgroundColor: content.backgroundColor });
  if (!png) throw new Error("The preview could not be turned into an image.");
  const imageData = await blobAsDataUrl(png);
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ orientation: type === "presentation" ? "landscape" : "portrait", unit: "mm", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const image = new Image();
  image.src = imageData;
  await image.decode();
  const ratio = image.width / image.height;
  const maxWidth = pageWidth - 24;
  const maxHeight = pageHeight - 24;
  let width = maxWidth;
  let height = width / ratio;
  if (height > maxHeight) {
    height = maxHeight;
    width = height * ratio;
  }
  pdf.addImage(imageData, "PNG", (pageWidth - width) / 2, (pageHeight - height) / 2, width, height, undefined, "FAST");
  const files: PreparedDesignFiles = { png, pdf: pdf.output("blob") };
  if (type === "presentation") files.pptx = await makePptx(content, title, await imageDataFromNode(node));
  return files;
}
