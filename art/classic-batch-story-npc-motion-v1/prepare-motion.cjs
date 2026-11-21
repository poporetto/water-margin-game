const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const here = __dirname;
const id = process.argv[2];
const batch = JSON.parse(fs.readFileSync(path.join(here, 'batch.json')));
const entry = batch.find(item => item.id === id);
if (!entry) throw Error(`Unknown story NPC: ${id}`);
const approved = path.resolve(here, '..', entry.folder);
const folder = path.resolve(here, '..', `${id}-classic-motion-v1`);
if (fs.existsSync(path.join(folder, 'source.json'))) throw Error(`${id} already prepared`);
fs.mkdirSync(folder, {recursive:true});
const packing = JSON.parse(fs.readFileSync(path.join(approved, 'packing.json')));
const nativeRecord = packing.records.find(record => record.character === id || record.character === entry.standingPrefix);
if (!nativeRecord) throw Error(`Missing native bounds: ${id}`);
const native = Object.fromEntries(['front','left','back'].map((direction,index) => [direction, {
  source: `../${entry.folder}/${nativeRecord.source}`,
  bounds: nativeRecord.bounds[index]
}]));
const source = {
  character:id,
  standingPrefix:entry.standingPrefix,
  approved:`../${entry.folder}`,
  native,
  standingNeutralSHA256:entry.standingSHA256,
  standingSheetSHA256:entry.standingSheetSHA256
};
const generationPath=path.join(approved,'generation.json');
const generation=fs.existsSync(generationPath)?JSON.parse(fs.readFileSync(generationPath)):{};
const candidates=[generation.portraitReference,...(generation.inputs||[]),...(generation.request?.referenced_image_paths||[])].filter(Boolean);
const portrait=candidates.find(candidate=>candidate.includes('/portraits/'))||`assets/portraits/${id.slice(4)}-expressions.png`;
source.portraitReference=path.isAbsolute(portrait)?portrait:path.join(rootForPortrait(),portrait);
function rootForPortrait(){return path.resolve(here,'../..');}
for (const [direction,expected] of Object.entries(entry.standingSHA256)) {
  const bytes=fs.readFileSync(path.join(approved,`${entry.standingPrefix}-${direction}.png`));
  const actual=crypto.createHash('sha256').update(bytes).digest('hex');
  if(actual!==expected) throw Error(`${id} standing ${direction} changed`);
}
fs.writeFileSync(path.join(folder,'source.json'),JSON.stringify(source,null,2)+'\n');
fs.copyFileSync(path.join(here,'..','npc-abbot-classic-motion-v1','build-inputs.cjs'),path.join(folder,'build-inputs.cjs'));
fs.copyFileSync(path.join(here,'..','npc-abbot-classic-motion-v1','validate.cjs'),path.join(folder,'validate.cjs'));
if(entry.standingPrefix!==id){const validator=path.join(folder,'validate.cjs');fs.writeFileSync(validator,fs.readFileSync(validator,'utf8').replace("id+'-'+d+'.png'","(cfg.standingPrefix||id)+'-'+d+'.png'"));}
const standingPromptFile=generation.selectedPrompt||generation.promptFile||'prompt-v1.txt';
const standingPromptPath=path.join(approved,standingPromptFile);
const standingPrompt=fs.existsSync(standingPromptPath)?fs.readFileSync(standingPromptPath,'utf8'):'';
let identity=standingPrompt.match(/Identity reference image 3:([\s\S]*?)(?:Preserve own portrait identity|References in order:|$)/i)?.[1]
  ||standingPrompt.match(/Character:([\s\S]*?)(?:References in order:|Built-in imagegen|$)/i)?.[1]
  ||standingPrompt.match(new RegExp(`${entry.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}:([\\s\\S]*?)(?:References in order:|Built-in imagegen|$)`,'i'))?.[1]
  ||`Preserve the exact appearance and clothing of ${entry.name} in the standing edit target and portrait.`;
identity=identity.replace(/\s+/g,' ').trim().slice(0,850);
const common=`Use case: identity-preserve. Asset: Water Margin Classic RPG pixel walking strip with a truly transparent canvas. Image 1 is the EDIT TARGET: the exact ${entry.name} native standing sprite in the first third of a 2304×1024 canvas; the other two thirds are blank. Image 2 is the character portrait identity reference. Identity and costume: ${identity} Preserve the exact seed head size, face, body proportions, costume details, source color family, dark outline and crisp irregular pixel clusters. Exactly THREE separated complete full-body figures in one horizontal row: neutral, stride A and clearly opposite stride B. Same scale and common foot baseline near y=960, small natural bob. ALPHA ZERO background throughout all unused space and between figures, including removal of any tinted rectangular halo visible around the input. No scenery, ground, shadow, glow, grid, labels, border, text or watermark. Do not recolor, blur, quantize, enlarge the head, widen the torso, simplify detail or clip the feet.`;
const directions={
 front:`All three face dead-straight FRONT with both eyes equally visible. Stride A advances the anatomical left leg and opposite arm; stride B advances the anatomical right leg and opposite arm. Robe and trim remain connected.`,
 left:`All three are genuine screen-LEFT one-eye profiles. Stride A has the near boot and arm forward toward screen left; stride B has the near boot and arm backward toward screen right. Show opposite leg depth, arm swing and robe swing clearly.`,
 back:`All three face directly BACK, with no visible face. Preserve rear hair, headwear, costume back, belt and carried objects on their correct side. Stride A advances one leg and opposite arm; stride B reverses both, with clear foot and robe changes.`,
 right:`Image 1 shows the exact approved LEFT profile as an identity and costume guide. Separately author a distinct screen-RIGHT one-eye profile, not a mechanical mirror. All three noses point screen right. Stride A has the near boot and arm forward screen right; stride B has them backward screen left. Show clear opposite leg depth, arm swing and robe swing.`
};
for(const [direction,tail] of Object.entries(directions))fs.writeFileSync(path.join(folder,`${direction}-prompt.txt`),common+' '+tail+'\n');
console.log(`${id}: native source and exact standing hashes prepared in ${folder}`);
