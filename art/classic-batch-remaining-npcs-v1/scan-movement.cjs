// Run with node --expose-internals to use Node's bundled JavaScript parser.
const fs = require('node:fs');
const path = require('node:path');
const { parse } = require('internal/deps/acorn/acorn/dist/acorn');
const roster = require('./roster.json');

const root = path.resolve(__dirname, '../..');
const dataDir = path.join(root, 'js/data');
const byId = new Map(roster.map(entry => [entry.npcId, { id: entry.id, moves: [], stagedEntries: [] }]));
const walkingMethods = new Set(['move', 'walkTo', 'moveTo', 'fallIn', 'follow', 'despawn']);
const fnTypes = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression']);
const aliases = new Map();
const calls = [];

const literal = node => node?.type === 'Literal' ? node.value : undefined;
const propertyName = node => node?.name ?? literal(node);
const prop = (node, key) => node?.type === 'ObjectExpression'
  ? node.properties.find(p => propertyName(p.key) === key)?.value : undefined;

function record(file, node, bucket, npcId, action, alias) {
  const role = byId.get(npcId);
  if (role) role[bucket].push({ file, line: node.loc.start.line, action, alias });
}

function traverse(node, visit, parents = []) {
  if (!node?.type) return;
  visit(node, parents);
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) {
      for (const child of value) traverse(child, visit, [...parents, node]);
    } else if (value?.type) {
      traverse(value, visit, [...parents, node]);
    }
  }
}

const files = ['npcs.js', ...['story', 'maps'].flatMap(dir =>
  fs.readdirSync(path.join(dataDir, dir)).filter(file => file.endsWith('.js')).map(file => dir + '/' + file))];

for (const file of files) {
  const relative = 'js/data/' + file;
  const tree = parse(fs.readFileSync(path.join(dataDir, file), 'utf8'), { ecmaVersion: 'latest', locations: true });
  traverse(tree, (node, parents) => {
    if (node.type === 'ObjectExpression') {
      const npcId = literal(prop(node, 'npc'));
      const alias = literal(prop(node, 'id'));
      if (npcId && literal(prop(node, 'wander')) === true) record(relative, node, 'moves', npcId, 'wander', alias);
    }
    if (node.type !== 'CallExpression' || node.callee.type !== 'MemberExpression' || node.callee.object.name !== 's') return;
    const action = propertyName(node.callee.property);
    const scope = parents.findLast(parent => fnTypes.has(parent.type) && parent.params.some(param => param.name === 's'));
    if (!scope) return;
    const [first, second] = node.arguments;
    const alias = literal(first);
    if (action === 'spawn' && typeof alias === 'string' && typeof literal(second) === 'string') {
      const bound = aliases.get(scope) ?? new Map();
      const spawns = bound.get(alias) ?? [];
      spawns.push({ npcId: literal(second), offset: node.start });
      bound.set(alias, spawns);
      aliases.set(scope, bound);
      record(relative, node, 'stagedEntries', literal(second), 'spawn', alias);
    }
    if (walkingMethods.has(action)) calls.push({ relative, node, action, scope, first, second });
  });
}

for (const { relative, node, action, scope, first, second } of calls) {
  if (action === 'despawn' && literal(prop(second, 'leave')) !== true && !prop(second, 'to')) continue;
  const keys = action === 'follow' && first?.type === 'ArrayExpression' ? first.elements.map(literal) : [literal(first)];
  for (const alias of keys) {
    if (typeof alias !== 'string') continue;
    const npcId = (action === 'fallIn' ? literal(second) : null)
      ?? aliases.get(scope)?.get(alias)?.findLast(spawn => spawn.offset < node.start)?.npcId
      ?? alias;
    record(relative, node, 'moves', npcId, action === 'despawn' ? 'walking exit' : action, alias);
  }
}

const entries = [...byId.values()].map(role => ({
  ...role,
  review: role.moves.length ? 'explicit-walking-evidence' : role.stagedEntries.length ? 'stage-entrances-need-review' : 'standing-only-unless-other-movement-confirmed',
}));
fs.writeFileSync(path.join(__dirname, 'movement-inventory.json'), JSON.stringify({
  scope: 'Explicit scripted movement and map wandering. A staged spawn may walk depending on the scene and requires separate verification. Dynamic aliases also require scene review.',
  entries,
}, null, 2) + '\n');
console.log(Object.fromEntries([...new Set(entries.map(x => x.review))].map(kind => [kind, entries.filter(x => x.review === kind).length])));
