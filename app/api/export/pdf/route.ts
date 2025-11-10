import { NextResponse } from 'next/server';
import puppeteer from 'puppeteer';
import { A4, symbolPath } from '../../../../lib/symbols';

export const runtime = 'nodejs';

type Item = { kind: any; x: number; y: number; rot: number; label?: string };

function svgDoc(items: Item[], title: string){
  const symbols = items.map(it => 
    `<g transform="translate(${it.x} ${it.y}) rotate(${it.rot})" stroke="#111" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round">
      ${symbolPath(it.kind as any)}
      <text x="10" y="-8" font-size="5" fill="#111">${it.label ?? ''}</text>
    </g>`
  ).join('\n');
  return `<!doctype html>
<html><head><meta charset="utf-8"></head>
<body style="margin:0;">
  <svg viewBox="0 0 ${A4.W} ${A4.H}" width="${A4.W}mm" height="${A4.H}mm" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="3" width="${A4.W-6}" height="${A4.H-6}" fill="white" stroke="#000" stroke-width="0.3"/>
    ${symbols}
    <text x="8" y="${A4.H-8}" font-family="Arial, sans-serif" font-size="6" fill="#111">${title}</text>
  </svg>
</body></html>`;
}

export async function POST(req: Request){
  const { items = [], title = 'Plan' } = await req.json().catch(()=>({ items:[], title:'Plan' }));
  const html = svgDoc(items, title);

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox','--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
  await browser.close();
  return new NextResponse(Buffer.from(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${encodeURIComponent(title)}.pdf"`
    }
  });
}
