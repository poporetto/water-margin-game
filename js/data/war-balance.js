// How the great battles are kept even, war by war (tuned by playing each many times over, with care and without):
//   foe: a multiplier on every enemy's attack and defence; guard: blows the enemy commander's bodyguard takes for him;
//   ours: the same for our own commander; more: enemy units added to those the story gives.
'use strict';
(function () {
  WM.data.warBalance = {
    // eased: these turned on a bad roll or two
    ch9_river: { ours: 2, foe: 0.9 },
    ch12_second: { ours: 2, foe: 0.9 },
    ch13_gaotang2: { foe: 0.85 },
    ch14_chained: { ours: 2, foe: 0.9 },
    ch17_daming: { ours: 2, foe: 0.65 },
    ch21_taiyi1: { ours: 1 },
    // stiffened: a dash at the commander used to end them in a turn or two
    ch12_third: { guard: 2 },
    ch14_hooks: { guard: 1 },
    ch18_dongchang: { guard: 2 },
    ch20_tongguan: { guard: 1 },
    ch21_taiyi2: { guard: 1 },
    ch22_hedong: { foe: 1.3 },
    ch22_tianhu: { guard: 3 },
    ch22_wangqing: { guard: 2, foe: 1.05, more: [
      { name: 'Huaixi Cavalry', type: 'cav', atk: 114, def: 104, x: 12, y: 5 }, { name: 'Huaixi Archers', type: 'arch', atk: 110, def: 84, x: 13, y: 3 }] },
    // the southern campaign, the hardest of all
    ch23_runzhou: { guard: 2 },
    ch23_hangzhou: { guard: 2, foe: 1.1 },
    ch23_muzhou: { guard: 3 },
    ch23_qingxi: { guard: 2, more: [{ name: 'Palace Guard of the South', type: 'cav', atk: 134, def: 120, x: 13, y: 3 }] }
  };
})();
