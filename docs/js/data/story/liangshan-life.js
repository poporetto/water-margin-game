// Life on the East Hill at Liangshan: the keepers of its new buildings and what each one offers, the notices on
// the plots still waiting for theirs, Ling Zhen's artillery yard, and Lin Chong's sparring on the drill ground.
'use strict';
(function () {
  var S = WM.S;
  var C = function () { return WM.castle; };
  var free = function (id) { return C().has(id) && WM.state.party.indexOf(id) < 0; };   // at home, not riding with the party
  var outside = function (id) { return free(id) && !(WM.data.lsTaleBusy && WM.data.lsTaleBusy(id)); };   // and not standing in a tale on the hill
  var SLOTS = WM.data.lsSlots;
  var open = function (k) { return WM.data.lsOpen(k); };
  var built = function () { return WM.data.lsEastBuilt(); };
  var pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };

  // ---------------- the plots, and the yard ----------------
  var plots = ['shrine', 'pavilion', 'kitchen', 'dice', 'shipyard'].map(function (k) {
    var sl = SLOTS[k];
    return { id: 'ls_plot_' + k, x: sl.x + sl.door, y: sl.y + sl.h - 1, trigger: 'check', cond: function () { return built() && !open(k); }, text: ['(A notice nailed to a stake.) ' + sl.plot] };
  });
  WM.defEvents('liangshan', plots.concat([
    // Ling Zhen among his powder kegs
    { id: 'ls_lingzhen', x: 67, y: 27, char: 'lingzhen', dir: 'left', cond: function () { return outside('lingzhen'); }, run: async function (s) {
      await s.say('lingzhen', pick(['Fire-pots for the road? Thunderclaps for the gate? Everything here is packed by my own hand.', 'Stand back from the keg on the left. No — the other left.', 'The court made me Number One Gunner under heaven. Liangshan pays better, and nobody tells me where to aim.']));
      await s.shop('liangshan_fire');
    } },
    // Lin Chong on the drill ground: a bout with the Imperial Guard's old drill instructor
    { id: 'ls_spar', x: 10, y: 36, char: 'linchong', dir: 'right', cond: function () { return outside('linchong'); }, run: async function (s) {
      var lead = WM.state.leader || WM.state.party[0];
      if (lead === 'linchong') { await s.say('linchong', 'I drill the new men here when I am at home. Today the ground is yours.'); return; }
      var k = await s.ask('linchong', 'Eight hundred thousand Imperial Guards I drilled in the capital. Shall we cross staves? Only for practice — I will pull my blows, a little.', ['Spar with Lin Chong', 'Not now']);
      if (k !== 0) return;
      var st = WM.state, me = S.stats(lead), him = S.stats('linchong');
      WM.data.duels.ls_spar = {
        hero: lead, foe: 'linchong', bg: 'plains', drawAfter: 6,
        foeHp: Math.max(him.mhp, 200), foeAtk: Math.round(him.atk * 0.85 + 8),
        intro: [['foe', 'Feet apart. Eyes on my shoulders, not my spear. Begin!']],
        lines: {
          attack: ['Again!', 'High guard — now low!', 'Watch the shoulder.'],
          wild: ['The Leopard Head\'s thrust — read it if you can!', 'This is how I broke Wang Lun\'s table!', 'All eighteen arms at once!'],
          defend: ['Good. Good!', 'You are learning.', 'Breathe. Then strike.']
        },
        win: [['foe:smile', 'Ha! You have me. I have not been hit like that since the snow at the fodder depot.']],
        lose: [['foe', 'Up you get. You lunge too early; the spear goes where the eyes have already been.']],
        draw: [['foe:smile', 'Enough — we would be here till dark. A good bout.']]
      };
      var r = await s.duel('ls_spar', { hero: lead, canLose: true });
      // a lesson worth something, once in a while (not every bout, or the drill ground would empty the battlefield)
      var due = (st.steps || 0) - (st.flags.sparAt || -9999) >= 300;
      if (r === 'lose') S.restore(lead);
      if (due && r !== 'lose') {
        st.flags.sparAt = st.steps || 0;
        var lv = st.chars[lead].lv, gain = r === 'win' ? 600 : 300;
        if (S.gainExp(lead, gain)) WM.field.noteGrowth(lead, lv, st.chars[lead].lv, S.newSkills(lead, S.maxMp(lead)));
        await s.say('linchong', r === 'win' ? 'You fought well. Remember how that felt.' : 'A draw against me is no small thing. Remember it.');
        await s.narrate(S.def(lead).name + ' learned something from the bout. (+' + gain + ' EXP)');
      } else if (!due) await s.say('linchong', 'Rest your arms before you come again; a tired lesson teaches nothing.');
    } }
  ]));

  // ---------------- the keepers in their rooms ----------------
  var R = WM.data.lsRooms;
  var at = function (room, dx, dy) { return { x: room.fx + dx, y: room.fy + dy }; };   // (from the top-left corner of the room's floor)

  // Gongsun Sheng's shrine: fortune sticks, once a day's walking
  var FORTUNES = [
    { verse: 'The dragon lies in the deep pool; the spring rain comes to wake him.', item: 'ginseng', n: 2 },
    { verse: 'A lamp in a dark hall: one wick, and the whole room sees.', item: 'templeincense', n: 1 },
    { verse: 'The crane returns to the pine; what was lost comes home.', item: 'soulcharm', n: 1 },
    { verse: 'Silver in the riverbed; the patient fisherman takes it.', gold: 300 },
    { verse: 'Wine for friends who meet on a long road.', item: 'goodwine', n: 2 },
    { verse: 'The wound closes; the scar remembers.', item: 'medicine', n: 3 },
    { verse: 'Clouds part over Mount Mang. Clear sight, a steady hand.', item: 'incense', n: 1 },
    { verse: 'The tiger sleeps on the ridge; walk softly and pass him.', item: 'tigerwine', n: 2 }
  ];
  var shrineEv = { id: 'ls_gongsun', x: 4, y: 34, char: 'gongsunsheng', dir: 'right', cond: function () { return free('gongsunsheng'); }, run: async function (s) {
    var st = WM.state;
    var k = await s.ask('gongsunsheng', 'The Three Pure Ones are patient with soldiers. Will you draw a stick, brother, and hear what heaven has to say?', ['Draw a fortune stick', 'Ask about the shrine', 'Not now']);
    if (k === 1) { await s.say('gongsunsheng', 'My master Luo on Mount Erxian taught that the rites move nothing; they only make a man still enough to see what is already moving. Still, the brothers sleep better when the incense burns.'); return; }
    if (k !== 0) return;
    if ((st.steps || 0) - (st.flags.fortuneAt || -9999) < 400) { await s.say('gongsunsheng', 'Heaven has spoken once today. Ask twice, and it only repeats itself more loudly. Come back after a long road.'); return; }
    st.flags.fortuneAt = st.steps || 0;
    var f = pick(FORTUNES);
    s.sfx('item');
    await s.narrate('You shake the bamboo cup. One stick slides out: "' + f.verse + '"');
    await s.say('gongsunsheng', pick(['A kind stick. Heaven sends you this to go with it.', 'Good. Take this — the shrine has more than it needs.', 'I would not have chosen better for you myself.']));
    if (f.gold) await s.gold(f.gold); else await s.give(f.item, f.n);
  } };

  // Yue He's music pavilion: any tune the brothers know
  var TUNES = [
    ['stronghold', 'Banners over the Marsh'], ['castle', 'Reeds at Dusk'], ['heroic', 'The Heroes Gather'], ['title', 'Song of the Outlaws'],
    ['field', 'The Long Road'], ['market', 'Market Day'], ['town', 'County Streets'], ['inn', 'A Cup by the Fire'],
    ['snow', 'Snow at the Fodder Depot'], ['sad', 'Parting at the Ferry'], ['opera', 'The Opera Stage'], ['palace', 'The Jade Hall'],
    ['duel', 'Two Spears'], ['battle', 'Clash of Arms'], ['war', 'The Army Marches'], ['tense', 'Footsteps in the Dark']
  ];
  var pavilionEv = { id: 'ls_yuehe', x: 20, y: 33, char: 'yuehe', dir: 'down', cond: function () { return free('yuehe'); }, run: async function (s) {
    var page = 0, per = 3;
    await s.say('yuehe', pick(['Iron Whistle, they call me — but I sing better than I whistle. Name a tune.', 'Song Jiang likes the sad ones. Li Kui likes the loud ones. What will it be?']));
    for (;;) {
      var list = TUNES.slice(page * per, page * per + per), last = (page + 1) * per >= TUNES.length;
      var opts = list.map(function (t) { return t[1]; }).concat([last ? 'That will do' : 'Other tunes…']);
      var k = await s.ask('yuehe', 'Which shall we play?', opts);
      if (k === list.length) { if (last) break; page++; continue; }
      if (k < 0) break;
      s.music(list[k][0]);
      await s.say('yuehe:smile', pick(['"' + list[k][1] + '." I know it well.', 'Ah, that one. Listen —', '"' + list[k][1] + '" — Ma Lin, give me the note.']));
      break;
    }
  } };
  var malinEv = { id: 'ls_malin', x: 18, y: 33, char: 'malin', dir: 'down', cond: function () { return free('yuehe') && free('malin'); }, text: ['My iron flute and Yue He\'s voice. On a still night they hear us on the far shore at Zhu Gui\'s, and the boatmen stop rowing to listen.'] };

  // Sun Erniang's kitchen
  var kitchenEv = { id: 'ls_sunerniang', x: 30, y: 33, char: 'sunerniang', dir: 'down', cond: function () { return free('sunerniang'); }, run: async function (s) {
    await s.say('sunerniang', pick(['Dumplings, fish soup, beef by the catty. All honest meat now, I swear on Wu Song\'s fists.', 'Sit, sit! Nobody leaves my kitchen hungry. Or drugged. Not any more.', 'The big men eat like oxen. If you want something before Li Kui gets here, buy it now.']));
    await s.shop('liangshan_kitchen');
  } };
  var zhangqingEv = { id: 'ls_zhangqing2', x: 33, y: 33, char: 'zhangqing2', dir: 'down', cond: function () { return free('sunerniang') && free('zhangqing2'); }, text: ['My wife cooks; I carry the firewood and keep my mouth shut. It is the secret of a long marriage, and of a long life at Cross Slope.'] };

  // Ruan Xiaowu's gaming house: Cee-lo (三六豹子), three dice in a bowl, the house against you.
  // A throw counts only if it makes something; otherwise it is thrown again:
  //   4-5-6 wins outright; a triple (豹子, "leopard") wins outright, the higher beating the lower; 1-2-3 loses outright;
  //   a pair and an odd one makes a point, the odd die (6 the best, 1 the worst).
  // The house throws first: an outright win or loss settles it; a point stands, and you throw to beat it (equal: a push).
  // Even money, as the game is played in the street (about even odds: the house keeps roughly one tael in a hundred).
  var CEELO = WM.data.ceelo = {
    score: function (d) {   // -> { rank, label }: rank 100+ leopard, 99 4-5-6, 1..6 point, 0 1-2-3, null nothing
      var a = d.slice().sort(), s = a.join('');
      if (a[0] === a[2]) return { rank: 100 + a[0], label: 'a leopard of ' + a[0] + 's', kind: 'leopard' };
      if (s === '456') return { rank: 99, label: 'four-five-six', kind: '456' };
      if (s === '123') return { rank: 0, label: 'one-two-three', kind: '123' };
      if (a[0] === a[1]) return { rank: a[2], label: 'a point of ' + a[2], kind: 'point' };
      if (a[1] === a[2]) return { rank: a[0], label: 'a point of ' + a[0], kind: 'point' };
      return null;
    },
    roll: function () { return [1, 2, 3].map(function () { return 1 + Math.floor(Math.random() * 6); }); }
  };
  // throw until it means something; returns the score
  CEELO.throwUntil = async function (s, who) {
    var tries = 0, tb = WM.diceTable && WM.diceTable.cur, near = /^(You|Wu Yong)/.test(who);
    for (;;) {
      var d = CEELO.roll(), sc = CEELO.score(d);
      if (tb) { await tb.throw(d, near ? 'bottom' : 'top'); tb.show(who.replace(/ throws?$/, '') + ': ' + (sc ? sc.label : 'nothing — again'), sc ? (sc.kind === '123' ? '#f09080' : sc.kind === 'point' ? '#f4e4b0' : '#ffd860') : '#c8c0b0'); }
      else s.sfx('coins');
      if (tb) { await s.wait(sc ? 1.1 : 0.7); if (sc) return sc; continue; }   // (on the table the dice and the label tell it)
      if (sc) { await s.narrate(who + ' ' + d.join(' · ') + ' — ' + sc.label + '!'); return sc; }
      if (++tries <= 2) await s.narrate(who + ' ' + d.join(' · ') + '. Nothing. Again...');
    }
  };
  var cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  // the table screen for a game: o = { left, right, stake: fn }. Returns a close function (which puts the music back).
  CEELO.open = function (o) {
    var prev = WM.audio.current, tb = WM.diceTable.open(o);
    WM.audio.play('gamble');
    return function () { tb.close(); if (prev) WM.audio.play(prev); };
  };
  // One round against the house (also played in the story, when Wu Yong comes to Shijie for the Ruans):
  // o = { house: 'Ruan Xiaowu throws', houseWho: 'ruanxiaowu', you: 'You throw' }. Resolves true (you win), false, or null (a push).
  CEELO.round = async function (s, o) {
    var tb = WM.diceTable && WM.diceTable.cur;
    if (tb) tb.mark(null);
    var house = await CEELO.throwUntil(s, o.house);
    if (house.kind === 'leopard' || house.kind === '456') return { won: false, house: house };
    if (house.kind === '123') return { won: true, house: house };
    if (tb) tb.mark('House: ' + house.label);
    await s.say(o.houseWho, o.stand ? o.stand(house) : 'The house stands on ' + house.label + '. Your throw!');
    var me = await CEELO.throwUntil(s, o.you);
    var won = me.kind === 'leopard' || me.kind === '456' ? true : me.kind === '123' ? false : me.rank > house.rank ? true : me.rank < house.rank ? false : null;
    return { won: won, house: house, me: me };
  };
  var diceEv = { id: 'ls_ruanxiaowu', x: 46, y: 33, char: 'ruanxiaowu', dir: 'down', cond: function () { return free('ruanxiaowu'); }, run: async function (s) {
    var st = WM.state;
    var k0 = await s.ask('ruanxiaowu', 'Cee-lo! Three dice in the bowl, you against the house. Want the rules, or are you a gambling man already?', ['Play', 'Tell me the rules', 'Not now']);
    if (k0 === 2 || k0 < 0) return;
    if (k0 === 1) {
      await s.say('ruanxiaowu', 'You throw till the dice say something. Four-five-six wins on the spot. Three alike — a leopard — wins too, and the higher leopard beats the lower.');
      await s.say('ruanxiaowu', 'One-two-three loses on the spot. A pair and an odd one gives you a point: the odd die. Six is the best point, one the worst.');
      await s.say('ruanxiaowu:smile', 'The house throws first. If I make a point, you throw to beat it; the same point and nobody wins. Win and I pay you what you bet. Simple!');
    }
    var bet = 0, close = CEELO.open({ left: 'Ruan Xiaowu — the house', right: S.def(WM.state.leader || WM.state.party[0]).name, stake: function () { return (bet ? 'Bet ' + bet + '   ·   ' : '') + 'Purse ' + st.gold + ' taels'; } });
    try { await diceRounds(s, function (b) { bet = b; }); } finally { close(); }
  } };
  async function diceRounds(s, setBet) {
    var st = WM.state;
    for (;;) {
      setBet(0);
      var k = await s.ask('ruanxiaowu', 'How much on the bowl? (You have ' + st.gold + ' taels.)', ['Bet 50', 'Bet 200', 'Bet 1000', 'Walk away']);
      if (k < 0 || k === 3) { await s.say('ruanxiaowu', pick(['Smart. My brother Xiaoer never walks away.', 'Come back when your purse is heavier!'])); return; }
      var bet = [50, 200, 1000][k];
      if (st.gold >= bet) setBet(bet);
      if (st.gold < bet) { await s.say('ruanxiaowu', 'Ha! You don\'t have that much. No credit at this table — Jiang Jing would skin me.'); continue; }
      var r = await CEELO.round(s, { house: 'Ruan Xiaowu throws', houseWho: 'ruanxiaowu', you: 'You throw' }), won = r.won, house = r.house;
      if (won === true) { await s.gold(bet); await s.say('ruanxiaowu:angry', pick(['Bah! Again!', 'Beginner\'s luck. Again?', 'Who taught you to throw like that?', 'Aiya! The bowl hates me today!'])); }
      else if (won === false) { await s.gold(-bet); await s.say('ruanxiaowu:smile', pick(['The house thanks you!', 'Ha! The marsh giveth, the marsh taketh away.', house.kind === 'leopard' ? 'A leopard! The dice love me today.' : 'Better luck next throw!'])); }
      else await s.say('ruanxiaowu', 'The same point — a push. Your silver stays yours.');
      var again = await s.ask('ruanxiaowu', 'Another round?', ['Again', 'Enough']);
      if (again !== 0) return;
    }
  }

  // Meng Kang's shipyard: fast boats down the rivers to the places you know
  var HARBOURS = [['zhugui', 'Zhu Gui\'s tavern on the shore'], ['shijie', 'Shijie Village, the Ruans\' home'], ['jieyang', 'Jieyang, on the Xunyang River'], ['jiangzhou', 'Jiangzhou, under the Xunyang Tower'], ['dengzhou', 'Dengzhou, by the eastern sea'], ['yangtze', 'The Yangtze ferry below Jiankang']];
  var shipyardEv = { id: 'ls_mengkang', x: 60, y: 33, char: 'mengkang', dir: 'down', cond: function () { return free('mengkang'); }, run: async function (s) {
    var known = HARBOURS.filter(function (h) { return WM.data.locations[h[0]] && S.has('loc:' + h[0]); });
    var k = await s.ask('mengkang', 'I built the fleet for the Flower-and-Rock convoys once. Now I build for us. A fast boat can take you down the rivers — where to?', known.map(function (h) { return h[1]; }).concat(['Stay here']));
    if (k < 0 || k >= known.length) { await s.say('mengkang', 'Then mind the pitch jars on your way out. That stuff never comes off.'); return; }
    await s.say('mengkang', 'Ruan Xiaoqi has the tiller today. Hold on to your hat.');
    s.sfx('splash');
    var p = WM.worldAt(known[k][0]);
    await s.warp('world', p[0], p[1], 'down');
  } };

  WM.defEvents('liangshan_in', [
    Object.assign(shrineEv, at(R.shrine, 2, 2)),
    Object.assign(pavilionEv, at(R.pavilion, 4, 1)), Object.assign(malinEv, at(R.pavilion, 2, 1)),
    Object.assign(kitchenEv, at(R.kitchen, 2, 1)), Object.assign(zhangqingEv, at(R.kitchen, 6, 1)),
    Object.assign(diceEv, at(R.dice, 4, 2)),
    Object.assign(shipyardEv, at(R.shipyard, 6, 1))
  ]);
})();
