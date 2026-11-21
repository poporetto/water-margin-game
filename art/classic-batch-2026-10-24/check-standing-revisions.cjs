const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{const http=require('node:http'),path=require('node:path'),root=path.resolve(__dirname,'../..');const server=http.createServer((req,res)=>{const file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end();return;}res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.json':'application/json'})[path.extname(file)]||'application/octet-stream');res.end(data);});});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});try{const page=await browser.newPage({viewport:{width:1200,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'art/luda-classic-motion-v1/in-game.html');await page.waitForFunction(()=>window.spritePreviewReady&&WM.tiles.artStatus().waiting===0);await page.waitForTimeout(100);await page.click('#pause');const checks=[];


for(const [id,v]of [['hongxin',2],['liutang',3]]){
 const folder=id+'-classic-v'+v;await page.goto(base+'art/'+folder+'/in-game.html');await page.waitForFunction(()=>window.spritePreviewReady&&WM.tiles.artStatus().waiting===0);assert.equal(await page.evaluate(()=>window.spritePreviewState.selection),id);
 for(const facing of ['down','left','up']){await page.click('[data-facing="'+facing+'"]');await page.waitForTimeout(100);await page.screenshot({path:__dirname+'/'+id+'-'+facing+'.png'});}
 assert(await page.locator('[data-facing="right"]').isDisabled());
 await page.goto(base+'art/'+folder+'/compare.html');await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth));
 checks.push({id,version:v,views:['front','left','back'],detailLoaded:true});
}
assert.deepEqual(errors,[]);fs.writeFileSync(__dirname+'/standing-revision-checks.json',JSON.stringify({checks,errors},null,2));console.log('PASS: revised Hong Xin and taller Liu Tang engine preview and detail.');
}finally{await browser.close();await new Promise(r=>server.close(r));}})().catch(e=>{console.error(e);process.exitCode=1;});
