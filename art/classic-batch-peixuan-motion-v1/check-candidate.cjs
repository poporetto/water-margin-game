const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');

(async () => {
  const root = path.resolve(__dirname, '../..');
  const batch = JSON.parse(await fs.readFile(path.join(__dirname, 'batch.json'), 'utf8'));
  const ready = batch.characters.filter(c => process.argv.slice(2).includes(c.id));
  assert(ready.length, 'Provide one or more batch character IDs');
  let script = await fs.readFile(path.join(root, 'art/luda-classic-motion-v1/in-game.js'), 'utf8');
  for (const c of ready) {
    await fs.access(path.join(root, 'art', c.motion, c.id+'-walking.png'));
    const entry = JSON.stringify({id:c.id,name:c.name+' · Internal walking QA',detail:c.motion,file:'art/'+c.motion+'/'+c.id+'-walking.png'});
    script = script.replace(new RegExp("\\{id:'"+c.id+"',[^\\n]+?\\}"), () => entry);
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
    await page.route('**/art/luda-classic-motion-v1/in-game.js', route => route.fulfill({contentType:'text/javascript',body:script}));
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://127.0.0.1:' + server.address().port + '/art/classic-batch-peixuan-v1/in-game.html');
    await page.waitForFunction(() => window.spritePreviewReady && WM.tiles.artStatus().waiting === 0);
    assert.deepEqual(await page.evaluate(() => spritePreviewState.characters), batch.characters.map(c => c.id));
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
          const column = await page.evaluate(() => spritePreviewState.column);
          columns.push(column);
          if (column) await page.screenshot({path:path.join(__dirname,'candidate-'+character.id+'-'+direction+'-'+column+'.png'), clip:{x:450,y:340,width:300,height:175}});
        }
        assert.deepEqual([...new Set(columns)].sort(), [0,1,2]);
        assert.equal(await page.evaluate(() => WM.field.actors[0].anim), 0);
        await page.screenshot({path:path.join(__dirname,'candidate-'+character.id+'-'+direction+'.png')});
      }
    }
    assert.deepEqual(errors, []);
    await fs.writeFile(path.join(__dirname,'candidate-browser-checks.json'), JSON.stringify({ready:ready.map(c=>c.id), directions:4, columns:[0,1,2], errors}, null, 2) + '\n');
    console.log('PASS: ' + ready.length + ' candidate sets in an isolated browser preview; shared catalog unchanged.');
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
