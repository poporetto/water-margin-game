const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');

(async () => {
  const root = path.resolve(__dirname, '../..');
  const batch = JSON.parse(await fs.readFile(path.join(__dirname, 'batch.json'), 'utf8'));
  const reviewed = JSON.parse(await fs.readFile(path.join(__dirname, 'parent-visual-review.json'), 'utf8'));
  const ready = [];
  for (const character of batch.characters) {
    let progress; try { progress = JSON.parse(await fs.readFile(path.join(root, 'art', character.motion, 'progress.json'), 'utf8')); } catch (e) { if (e.code === 'ENOENT') continue; throw e; }
    if (progress.status === 'review-ready' && reviewed[character.id]?.status === 'packed-review-passed') ready.push(character);
  }
  const server = http.createServer(async (req, res) => {
    const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
    if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
    try {
      const data = await fs.readFile(file);
      res.setHeader('Content-Type', ({'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.json':'application/json'})[path.extname(file)] || 'application/octet-stream');
      res.end(data);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({headless:true, executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
    const page = await browser.newPage({viewport:{width:1200,height:900}});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://127.0.0.1:' + server.address().port + '/art/classic-batch-tongwei-motion-v1/in-game.html');
    await page.waitForFunction(() => window.spritePreviewReady && WM.tiles.artStatus().waiting === 0);
    const fullBatch=JSON.parse(await fs.readFile(path.join(root,'art/classic-batch-tongwei-motion-v1/batch.json'),'utf8'));
    assert.deepEqual(await page.evaluate(() => spritePreviewState.characters), fullBatch.characters.map(c => c.id));
    await page.click('#pause');
    for (const character of ready) {
      await page.selectOption('#preview-character', character.id);
      assert((await page.getAttribute('#detail-link', 'href')).includes(character.motion));
      assert(!(await page.locator('[data-facing="right"]').isDisabled()));
      for (const direction of ['down','left','right','up']) {
        await page.click('[data-facing="' + direction + '"]');
        const columns = [];
        for (let i=0; i<4; i++) {
          await page.click('#step');
          columns.push(await page.evaluate(() => spritePreviewState.column));
        }
        assert.deepEqual([...new Set(columns)].sort(), [0,1,2]);
        assert.equal(await page.evaluate(() => WM.field.actors[0].anim), 0);
      }
    }
    assert(ready.length > 0, 'No completed walking reviews');
    await page.selectOption('#preview-character', ready[0].id);
    await page.click('[data-facing="down"]');
    await page.click('#step');
    await page.screenshot({path:path.join(__dirname,'first-completed-preview.png')});
    await page.selectOption('#preview-character', 'tongweitwenty');
    for (const direction of ['down','left','up', ...(ready.length === 11 ? ['right'] : [])]) {
      await page.click('[data-facing="' + direction + '"]');
      await page.screenshot({path:path.join(__dirname,'batch-'+direction+'.png')});
    }
    if (ready.length === 11) {
      await page.selectOption('#preview-character', 'all');
      assert.equal(await page.evaluate(() => spritePreviewState.characters.length),94);
      assert(!(await page.locator('[data-facing="right"]').isDisabled()));
      await page.click('[data-facing="right"]');
      await page.screenshot({path:path.join(__dirname,'all94-right.png')});
    }
    assert.deepEqual(errors, []);
    await fs.writeFile(path.join(__dirname,'progress-browser-checks.json'), JSON.stringify({ready:ready.map(c=>c.id), directions:4, columns:[0,1,2], errors}, null, 2) + '\n');
    console.log('PASS: ' + ready.length + ' completed walking reviews in the shared preview.');
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
