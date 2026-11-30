import { chromium } from 'playwright';

const SHOTS = [
  { name: '1-title.png', query: '?shot=title&seed=31' },
  { name: '2-spire.png', query: '?shot=play&seed=31' },
  { name: '3-word.png', query: '?shot=spell&seed=31' },
  { name: '4-gate.png', query: '?shot=gate&seed=31' },
];

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 480 } });
  
  await page.goto('http://localhost:8080');
  console.log('Loaded base page');
  
  for (const shot of SHOTS) {
    const url = `http://localhost:8080${shot.query}`;
    await page.goto(url, { waitUntil: 'networkidle' });
    console.log(`Loaded ${shot.name}`);
    
    // Wait for shot ready flag
    await page.waitForFunction(() => window.__shotReady === true, { timeout: 15000 });
    console.log(`Shot ready for ${shot.name}`);
    
    // Small delay for final paint
    await page.waitForTimeout(300);
    
    // Screenshot the canvas area
    await page.screenshot({ path: `/home/ubuntu/work/make-minecraft-01/repo/screenshots/${shot.name}`, type: 'png' });
    console.log(`Saved ${shot.name}`);
  }
  
  await browser.close();
  console.log('All done');
}

main().catch(e => { console.error(e); process.exit(1); });