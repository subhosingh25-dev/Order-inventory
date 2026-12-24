import type { OrderRecord, OrderVariant } from './types';

function loadCorsImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => resolve(null), 3500);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  size: number
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const ratio = Math.max(size / iw, size / ih);
  const nw = iw * ratio;
  const nh = ih * ratio;
  const ox = x + (size - nw) / 2;
  const oy = y + (size - nh) / 2;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, size, size);
  ctx.clip();
  ctx.drawImage(img, ox, oy, nw, nh);
  ctx.restore();
}

export async function renderOrdersSheetPngBlob(
  orders: OrderRecord[]
): Promise<Blob> {
  const scale = 2;
  const outerPad = 20;
  const cardPad = 20;
  const cardGap = 20;
  const metaH = 26;
  const headH = 34;
  const colWidths = [136, 128, 92, 96, 148, 184, 136]; // sum = 920
  const tableW = colWidths.reduce((s, w) => s + w, 0);
  const cardW = tableW + cardPad * 2;
  const canvasW = cardW + outerPad * 2;

  const prepared = await Promise.all(
    orders.map(async (order) => {
      const variants: OrderVariant[] =
        order.variants && order.variants.length > 0
          ? order.variants
          : [
              {
                color: order.color || 'Silver',
                size: order.sizes || 'Standard',
                ordered: order.totalPcs,
                delivered: order.deliveredPcs,
                weightPp: order.weightPerPc,
              },
            ];
      const wtPerPc =
        order.totalPcs > 0
          ? order.totalWeight / order.totalPcs
          : order.weightPerPc || 0;

      const colorGroups: { color: string; items: OrderVariant[] }[] = [];
      const map = new Map<string, { color: string; items: OrderVariant[] }>();
      for (const v of variants) {
        const key = (v.color || 'Silver').toUpperCase();
        let grp = map.get(key);
        if (!grp) {
          grp = { color: key, items: [] };
          map.set(key, grp);
          colorGroups.push(grp);
        }
        grp.items.push(v);
      }
      const grandTotal = colorGroups.reduce(
        (sum, g) =>
          sum +
          g.items.reduce(
            (s, it) =>
              s +
              (Number(it.ordered) || 0) *
                (it.weightPp !== undefined ? Number(it.weightPp) : wtPerPc),
            0
          ),
        0
      );
      const bodyH = Math.max(variants.length * 36, 128);
      const cardH = cardPad * 2 + metaH + headH + bodyH;
      const img = order.imageUrl ? await loadCorsImage(order.imageUrl) : null;
      return { order, variants, colorGroups, wtPerPc, grandTotal, bodyH, cardH, img };
    })
  );

  const canvasH =
    outerPad * 2 +
    prepared.reduce((sum, p) => sum + p.cardH, 0) +
    Math.max(0, prepared.length - 1) * cardGap;

  const canvas = document.createElement('canvas');
  canvas.width = canvasW * scale;
  canvas.height = canvasH * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');
  ctx.scale(scale, scale);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvasW, canvasH);

  let y = outerPad;
  const headers = [
    'IMAGE',
    'COLOR',
    'SIZE',
    'PIECE',
    'APX WEIGHT PP',
    'APX TOTAL WEIGHT',
    'TOTAL',
  ];

  for (const item of prepared) {
    const xCard = outerPad;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(xCard, y, cardW, item.cardH);
    ctx.strokeStyle = '#C8CDD5';
    ctx.lineWidth = 1;
    ctx.strokeRect(xCard + 0.5, y + 0.5, cardW - 1, item.cardH - 1);

    const xTable = xCard + cardPad;
    const yMeta = y + cardPad + 14;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = '700 13px Inter, Arial, sans-serif';
    ctx.fillStyle = '#181824';
    ctx.fillText(item.order.sku, xTable, yMeta);
    const skuW = ctx.measureText(item.order.sku).width;
    ctx.font = '500 13px Inter, Arial, sans-serif';
    ctx.fillStyle = '#646882';
    ctx.fillText(` · ${item.order.product}`, xTable + skuW, yMeta);

    const rightPrefix = 'Manufacturer: ';
    const rightMfr = item.order.manufacturer;
    const rightSuffix = ' · A4 Landscape';
    ctx.textAlign = 'right';
    ctx.font = '500 13px Inter, Arial, sans-serif';
    const sufW = ctx.measureText(rightSuffix).width;
    ctx.fillStyle = '#646882';
    ctx.fillText(rightSuffix, xTable + tableW, yMeta);
    ctx.font = '700 13px Inter, Arial, sans-serif';
    const mfrW = ctx.measureText(rightMfr).width;
    ctx.fillStyle = '#181824';
    ctx.fillText(rightMfr, xTable + tableW - sufW, yMeta);
    ctx.font = '500 13px Inter, Arial, sans-serif';
    ctx.fillStyle = '#646882';
    ctx.fillText(rightPrefix, xTable + tableW - sufW - mfrW, yMeta);

    const yHead = y + cardPad + metaH;
    const yBody = yHead + headH;

    // Yellow header fill
    ctx.fillStyle = '#FFFF00';
    ctx.fillRect(xTable, yHead, tableW, headH);
    ctx.font = '700 12px Inter, Arial, sans-serif';
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'center';
    let cx = xTable;
    headers.forEach((label, idx) => {
      const cw = colWidths[idx];
      ctx.fillText(label, cx + cw / 2, yHead + headH / 2);
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.strokeRect(cx + 0.5, yHead + 0.5, cw, headH);
      cx += cw;
    });

    // Body cells
    const colX = (i: number) =>
      xTable + colWidths.slice(0, i).reduce((s, w) => s + w, 0);

    // IMAGE merged cell
    ctx.strokeStyle = '#000000';
    ctx.strokeRect(colX(0) + 0.5, yBody + 0.5, colWidths[0], item.bodyH);
    const imgSize = 112;
    const imgX = colX(0) + (colWidths[0] - imgSize) / 2;
    const imgY = yBody + (item.bodyH - imgSize) / 2;
    if (item.img) {
      drawCoverImage(ctx, item.img, imgX, imgY, imgSize);
    } else {
      ctx.fillStyle = '#EEE8DD';
      ctx.fillRect(imgX, imgY, imgSize, imgSize);
      ctx.font = '500 11px Inter, Arial, sans-serif';
      ctx.fillStyle = '#646882';
      ctx.textAlign = 'center';
      ctx.fillText('NO IMAGE', imgX + imgSize / 2, imgY + imgSize / 2);
    }

    // TOTAL merged cell
    ctx.strokeStyle = '#000000';
    ctx.strokeRect(colX(6) + 0.5, yBody + 0.5, colWidths[6], item.bodyH);
    ctx.font = '700 13px Inter, Arial, sans-serif';
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'center';
    ctx.fillText(
      item.grandTotal.toFixed(1),
      colX(6) + colWidths[6] / 2,
      yBody + item.bodyH / 2
    );

    // Color groups
    const rowH = item.bodyH / Math.max(1, item.variants.length);
    let ry = yBody;
    for (const grp of item.colorGroups) {
      const gh = grp.items.length * rowH;
      const gWpp =
        grp.items[0]?.weightPp !== undefined
          ? Number(grp.items[0].weightPp)
          : item.wtPerPc;
      const gWt = grp.items.reduce(
        (s, it) =>
          s +
          (Number(it.ordered) || 0) *
            (it.weightPp !== undefined ? Number(it.weightPp) : item.wtPerPc),
        0
      );

      // COLOR merged
      ctx.strokeRect(colX(1) + 0.5, ry + 0.5, colWidths[1], gh);
      ctx.font = '500 13px Inter, Arial, sans-serif';
      ctx.fillStyle = '#000000';
      ctx.fillText(grp.color, colX(1) + colWidths[1] / 2, ry + gh / 2);

      // APX WEIGHT PP merged
      ctx.strokeRect(colX(4) + 0.5, ry + 0.5, colWidths[4], gh);
      ctx.fillText(gWpp.toFixed(1), colX(4) + colWidths[4] / 2, ry + gh / 2);

      // APX TOTAL WEIGHT merged
      ctx.strokeRect(colX(5) + 0.5, ry + 0.5, colWidths[5], gh);
      ctx.fillText(gWt.toFixed(1), colX(5) + colWidths[5] / 2, ry + gh / 2);

      // SIZE & PIECE per row
      grp.items.forEach((it, idx) => {
        const yRow = ry + idx * rowH;
        ctx.strokeRect(colX(2) + 0.5, yRow + 0.5, colWidths[2], rowH);
        ctx.fillText(String(it.size), colX(2) + colWidths[2] / 2, yRow + rowH / 2);

        ctx.strokeRect(colX(3) + 0.5, yRow + 0.5, colWidths[3], rowH);
        ctx.fillText(String(it.ordered), colX(3) + colWidths[3] / 2, yRow + rowH / 2);
      });

      ry += gh;
    }

    y += item.cardH + cardGap;
  }

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to create sheet image'));
    }, 'image/png');
  });
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
