// The Righteous Expeditions come to Liangshan: after Mount Mangdang, with Zhu Wu newly come up the mountain, Wu Yong and
// he lay the map before Song Jiang (battles outside the story: js/data/campaigns.js, js/engine/campaign.js). Song Jiang
// then has the fortress to himself until he tells Wu Yong he is ready to go on to chapter 16.
'use strict';
(function () {
  var S = WM.S;
  function home() { return WM.state.leader === 'chaogai' || S.isRecruited(WM.state.leader); }   // (led by one of the brothers, not a prisoner or a guest)
  function open(S2) { return S2.has('camp_open'); }
  // what the two strategists have to say (the scene after Mangdang is built round it)
  async function explain(s, beat) {
    await beat('map');
    await s.say('wuyong', 'Brother, look at this map. Every black stone is a place where somebody is being robbed tonight.');
    await s.say('songjiang', 'So many? Are they all the government\'s?');
    await s.say('zhuwu', 'Not half. Some are prefects. Some are what was left of the armies we broke: men with no pay, no general and plenty of spears. And some are plain robbers, who take a farmer\'s ox and shout "Liangshan!" as they go.');
    await s.say('songjiang:angry', 'In our name?');
    await s.say('wuyong', 'In our name. We march when a brother is in prison, or an army is at the gate. Between one march and the next, forty thousand men sit on this mountain and eat.');
    await beat('accounts');
    await s.say('jiangjing', 'And eat well. I have the figure, if anyone would like to be made unhappy.');
    await s.say('songjiang', 'Then you would have us go out.');
    await s.say('zhuwu', 'A company at a time. A formation is a poem written with men, Brother, and I have had nothing to write on but tablecloths.');
    await s.say('wuyong', 'Brother Zhu Wu will keep the map, in this hall. Whoever captains an expedition chooses the place, and musters his own company.');
    await s.say('jiangjing', 'And pays for it. The common treasury feeds the mountain. It does not go gambling.');
    await s.say('zhuwu', 'Generals want their fee: a name like Lin Chong\'s costs more than a name like mine. A second general may be had at half pay, to lend his arm and his arts. Then the troops, by the regiment, and the better the regiment, the dearer.');
    await s.say('wuyong', 'Win, and what the robbers stole pays you back, and more. What you bring home alive, you need not pay off. Lose, and nobody dies of it, but the silver is gone.');
    await beat('likui');
    await s.say('likui', 'I\'ll go! I\'ll go for nothing! Put me down for all of them!');
    await s.say('jiangjing', 'Black Whirlwind. Champion\'s fee. ...And the damages, set down separately.');
    await beat('laugh');
    await s.say('songjiang:smile', '"Act on Heaven\'s behalf." It is a fine thing to write on a banner. Very well. Let us do some of it.');
  }
  async function start(s) {
    s.flag('camp_open');
    await s.notice('Righteous Expeditions are open. Speak with Zhu Wu at the map table in the hall.', { auto: 3 });
  }

  WM.defEvents('liangshan_in', [
    { id: 'ch15_counsel', trigger: 'auto', once: true, x: 0, y: 0, cond: function (S2) { return S2.has('ch15_rest') && !S2.has('ch15_done') && WM.state.x < 31 && WM.state.y < 17; }, run: async function (s) {
      s.music('stronghold');
      s.spawn('wy', 'wuyong', 7, 8, 'left'); s.spawn('zw', 'zhuwu', 6, 7, 'left'); s.spawn('cg', 'chaogai', 15, 5, 'down');   // (Zhu Wu beside the map table, not in it)
      await s.walkTo('player', 15, 8); s.faceEach('cg', 'player');
      await s.say('chaogai:smile', 'Mangdang, and not a brother lost! Sit, sit. ...No, go and see the Professor first. He and the new man have been bent over that table since cock-crow, and they will not let anyone move the teacups.');
      s.face('wy', 'right');
      await s.emote('wy', '!');
      await s.say('wuyong', 'Brother Song Jiang! Come and look. And mind the teacup. That is Daming.');
      await s.walkTo('player', 8, 8); s.face('player', 'left'); s.face('wy', 'left');
      await explain(s, async function (b) {
        if (b === 'map') { s.walkTo('wy', 6, 8); await s.walkTo('player', 7, 7); s.face('player', 'left'); s.face('zw', 'right'); s.face('wy', 'up'); s.sfx('item'); }
        if (b === 'accounts') { s.spawn('jj', 'jiangjing', 10, 10, 'left'); await s.walkTo('jj', 8, 8); s.face('jj', 'left'); s.face('player', 'down'); await s.emote('jj', '...'); s.face('player', 'left'); }
        if (b === 'likui') { s.spawn('lk', 'likui', 14, 11, 'left'); await s.walkTo('lk', 9, 9, { run: true }); await s.jump('lk', 8); s.emote('zw', '!'); s.face('jj', 'down'); }
        if (b === 'laugh') { s.emote('lk', 'note'); s.emote('zw', 'note'); await s.emote('wy', 'note'); }
      });
      await s.emote('player', 'note');
      await s.say('zhuwu:smile', 'The map is here whenever you want it, Brother. I do not sleep much.');
      s.despawn('lk', { leave: true }); s.despawn('jj', { leave: true });
      await s.walkTo('wy', 10, 7); s.face('wy', 'left');
      await s.say('wuyong', 'There is no hurry about the next march. Rest, fit yourself out, try an expedition or two. When you are ready to go on, tell me.');
      WM.data.clear(s, ['wy', 'zw', 'cg']);   // (Li Kui and Jiang Jing have already walked off)
      await start(s);
    } },
    { id: 'ch15_onward', x: 10, y: 7, char: 'wuyong', dir: 'left', cond: function (S2) { return S2.has('ch15_rest') && S2.has('camp_open') && !S2.has('ch15_done'); }, run: async function (s) {
      var k = await s.ask('wuyong', 'A man called Duan Jingzhu has come to the mountain with a tale about a horse. Shall we hear him?', ['Go on (Chapter 16)', 'Not yet']);
      if (k !== 0) { await s.say('wuyong', 'No hurry. Zhu Wu has the map.'); return; }
      s.flag('ch15_done');
      await s.endChapter();
      if (WM.data.chapters[16].begin) await WM.data.chapters[16].begin(s);
    } },
    // Zhu Wu at the map table, from then on
    { id: 'ls_zhuwu', x: 6, y: 7, char: 'zhuwu', dir: 'left', cond: function (S2) {
      return S2.has('castle') && !S2.has('lsWangLun') && WM.castle.has('zhuwu') && WM.state.party.indexOf('zhuwu') < 0 && !S2.has('stage:noresidents') && WM.state.chapter < 24 && (open(S2) || WM.state.chapter > 15);
    }, run: async function (s) {
      if (!home()) { await s.say('zhuwu', 'A formation is a poem written with men. You are not of our verse yet, friend.'); return; }
      if (!S.has('camp_open')) {   // (a game that was past chapter 15 before there were expeditions)
        await s.say('zhuwu', 'Brother, the Professor and I have been meaning to show you something.');
        if (WM.state.dead.jiangjing || WM.state.dead.likui || WM.state.dead.songjiang) await s.say('zhuwu', 'Choose a place on this map, hire generals and troops with your own silver, and ride out. Win, and the spoils pay you back.');
        else await explain(s, async function () {});
        await start(s);
      }
      var k = await s.ask('zhuwu', U(), ['Plan an expedition', 'How does it work?', 'Ride with me', 'Not now']);
      if (k === 0) { await WM.expedition.run(s); return; }
      if (k === 1) {
        await s.say('zhuwu', 'Choose a battle on the map. Then muster your company: the first general commands, and if his unit is routed, the day is lost.');
        await s.say('zhuwu', 'Generals are hired by their tier, from Hand to Legend. Each leads one unit, and may take two others at half pay. They add a good part of their strength, and all their arts.');
        await s.say('zhuwu', 'Troops are paid by the regiment. A general leads his own kind best, though anyone may lead foot. Only sorcerers lead sorcerers, and only watermen fight from boats.');
        await s.say('zhuwu', 'A victory pays its reward, and half of what you paid for any unit you bring home whole. The first victory has spoils of its own. After that the place lies quiet until you have fought twice elsewhere.');
        await s.say('zhuwu', 'And men talk. Win often, and they will follow you for less.');
        return;
      }
      if (k === 2) {
        if (WM.state.party.length >= 6) { await s.say('zhuwu', 'Your party is full. Make room, and I\'ll come.'); return; }
        S.addToParty('zhuwu'); S.restore('zhuwu'); WM.audio.sfx('ok'); await s.notice('Zhu Wu joined the party. (The map waits until he is back at the table.)', { auto: 2 });
      }
    } }
  ]);
  function U() {
    var st = WM.expedition.st(), n = WM.expedition.list().filter(function (e) { return !st.won[e.id] && !e.drill; }).length;
    return n ? 'The map is open, Brother. ' + (n > 1 ? n + ' places' : 'One place') + ' on it ' + (n > 1 ? 'have' : 'has') + ' not seen our banner yet. Where shall we go?' : 'Every stone on the map has been turned once. They do not stay turned. Where shall we go?';
  }
})();
