// IRLgotchi combat rules (prototype). Pure functions: the same state + actions + seed always
// gives the same result, so this can later move to the server unchanged in behaviour.
(function (root) {
  'use strict';

  // ---- Content -------------------------------------------------------------------------------
  const ITEMS = {
    sword:   {name: 'Basic Sword', slot: 'main', hands: 1, abilities: ['slash']},
    staff:   {name: 'Standard Staff', slot: 'main', hands: 2, abilities: ['bash', 'minorMend']},
    mallet:  {name: 'Wooden Mallet', slot: 'main', hands: 2, abilities: ['smash', 'groundPound'], drop: true},
    shield:  {name: 'Basic Shield', slot: 'off', abilities: ['guard', 'taunt']},
    buckler: {name: 'Rusty Buckler', slot: 'off', abilities: ['shieldBash', 'taunt'], drop: true},
    robes:   {name: "Monk's Robes", slot: 'armour', bonus: {pie: 2}, drop: true},
    hide:    {name: 'Shoddy Hide Armour', slot: 'armour', bonus: {end: 2}, drop: true},
    // Mushmom loot
    sporeStaff:  {name: 'Spore Staff', slot: 'main', hands: 2, abilities: ['sporeDust', 'fungalBloom'], boss: true},
    mushroomCap: {name: 'Mushroom Cap', slot: 'trinket', passive: 'sporeBurst', boss: true},
    // Test armoury: extra pieces for trying builds
    dagger:      {name: 'Iron Dagger', slot: 'main', hands: 1, abilities: ['quickStab', 'backstab'], test: true},
    greatsword:  {name: 'Training Greatsword', slot: 'main', hands: 2, abilities: ['heavySwing', 'cleave'], test: true},
    towerShield: {name: 'Tower Shield', slot: 'off', abilities: ['guard', 'taunt'], test: true},
    holyTome:    {name: 'Holy Tome', slot: 'off', abilities: ['blessing'], test: true},
    chainMail:   {name: 'Chain Mail', slot: 'armour', bonus: {str: 2}, def: 2, test: true},
    phoenix:     {name: 'Phoenix Feather', slot: 'trinket', passive: 'phoenix', test: true},
    clover:      {name: 'Lucky Clover', slot: 'trinket', passive: 'lucky', test: true},
  };
  const TRASH_LOOT = ['mallet', 'buckler', 'robes', 'hide'];

  // kind: damage | heal | guard. type: slash | crush | holy. cd = rounds before it can be used again.
  const ABILITIES = {
    slash:       {name: 'Slash', kind: 'damage', type: 'slash', power: 9, target: 'enemy'},
    bash:        {name: 'Bash', kind: 'damage', type: 'crush', power: 5, target: 'enemy'},
    minorMend:   {name: 'Minor Mend', kind: 'heal', power: 12, target: 'ally', cd: 1},
    smash:       {name: 'Smash', kind: 'damage', type: 'crush', power: 14, target: 'enemy'},
    groundPound: {name: 'Ground Pound', kind: 'damage', type: 'crush', power: 6, target: 'allEnemies', cd: 3},
    guard:       {name: 'Guard', kind: 'guard', target: 'self'},
    shieldBash:  {name: 'Shield Bash', kind: 'damage', type: 'crush', power: 4, target: 'enemy', parry: true, threat: 3, cd: 2},
    pickUp:      {name: 'Pick up', kind: 'revive', target: 'downed'},
    sporeDust:   {name: 'Spore Dust', kind: 'hot', power: 5, turns: 3, target: 'any', dot: 2},   // ally: heal over time; enemy: small damage over time and -5% accuracy
    fungalBloom: {name: 'Fungal Bloom', kind: 'heal', power: 9, target: 'allAllies', cd: 3},
    quickStab:   {name: 'Quick Stab', kind: 'damage', type: 'slash', power: 6, target: 'enemy'},
    backstab:    {name: 'Backstab', kind: 'damage', type: 'slash', power: 10, target: 'enemy', critBonus: 0.3, cd: 2},
    heavySwing:  {name: 'Heavy Swing', kind: 'damage', type: 'slash', power: 15, target: 'enemy'},
    cleave:      {name: 'Cleave', kind: 'damage', type: 'slash', power: 8, target: 'allEnemies', cd: 2},
    taunt:       {name: 'Taunt', kind: 'taunt', target: 'self', cd: 3, priority: 1},   // goes before everything else in the round
    blessing:    {name: 'Blessing', kind: 'shield', power: 12, target: 'ally', cd: 2},
  };

  const ENCOUNTERS = {
    snails: {
      name: 'Snail Patch',
      enemies: [
        {id: 'green', name: 'Green Snail', hp: 20, atk: 3, def: 0, spd: 1, colour: 'green', weak: 'crush', resist: 'slash'},
        {id: 'blue', name: 'Blue Snail', hp: 26, atk: 4, def: 1, spd: 2, colour: 'blue', weak: 'crush', resist: 'slash'},
        {id: 'red', name: 'Red Snail', hp: 32, atk: 5, def: 1, spd: 3, colour: 'red', weak: 'crush', resist: 'slash'},
      ],
    },
    // Month 1 boss. Every 4th round she jump-stomps her top-threat target (one-shots a normal player;
    // it penetrates armour and Guard; a parry halves it and caps it at 80% max HP). The round before, her cap glows.
    // At 30% HP she enrages: no more single-target stomp. Every 3rd round she bounces on the spot and the
    // Bounce Slam hits the whole party (armour, Guard and parry all reduce it).
    mushmom: {
      name: 'Mushmom',
      boss: true,
      enemies: [
        {id: 'mushmom', name: 'Mushmom', hp: 700, atk: 11, def: 3, spd: 6, colour: 'boss', boss: 'mushmom',
          stomp: 190, enrageAt: 0.3, enragedEvery: 3, every: 4, slam: 105},
      ],
    },
  };

  const RULES = {miss: 0.05, variance: 0.20, weak: 1.5, resist: 0.75, guardCut: 0.4, guardThreat: 12,
    critBase: 0.05, critPerDex: 0.01, critMult: 1.5, critMultPerDex: 0.02, healThreat: 0.5, pickUpHp: 0.3, blockCap: 0.8, parryCut: 0.75, blindMiss: 0.05};

  // ---- Random numbers (seeded, so a round can be replayed exactly) ----------------------------
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => {
      s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }

  // ---- Setup ---------------------------------------------------------------------------------
  function statsFor(member) {
    const st = {...member.skills};
    for (const slot of ['main', 'off', 'armour', 'trinket']) {
      const it = ITEMS[member.gear[slot]];
      if (it?.bonus) for (const k in it.bonus) st[k] += it.bonus[k];
    }
    return st;
  }
  function abilitiesFor(member) {
    const list = [];
    for (const slot of ['main', 'off']) for (const a of ITEMS[member.gear[slot]]?.abilities || []) list.push(a);
    return list;
  }
  // scale > 1 makes repeat clears harder (more health and damage).
  function newBattle(partyIn, encounterId, seed, scale = 1) {
    const enc = ENCOUNTERS[encounterId];
    const party = partyIn.map((m, i) => {
      const stats = statsFor(m);
      const maxHp = 40 + 8 * stats.end;
      const armour = ITEMS[m.gear.armour], trinket = ITEMS[m.gear.trinket];
      return {id: 'p' + i, side: 'party', name: m.name, gear: {...m.gear}, stats, maxHp, hp: maxHp,
        threat: 0, cds: {}, down: false, guard: false, parry: false, abilities: abilitiesFor(m),
        armourDef: armour?.def || 0, passive: trinket?.passive || null, hot: null, absorb: 0, taunt: false, phoenixUsed: false};
    });
    const enemies = enc.enemies.map(e => {
      const hp = Math.round(e.hp * scale);
      const out = {...e, side: 'enemy', hp, maxHp: hp, down: false, atk: Math.round(e.atk * scale)};
      if (e.stomp) Object.assign(out, {stomp: Math.round(e.stomp * scale), slam: Math.round(e.slam * scale), enraged: false, nextStomp: e.every, tell: false});
      return out;
    });
    for (const e of enemies) if (e.stomp) e.tell = e.nextStomp === 1;
    return {encounter: encounterId, round: 0, party, enemies, pickUpUsed: false, seed: seed >>> 0, over: null, scale, log: []};
  }

  // Which actions a member may choose this round.
  function choices(state, memberId) {
    const m = state.party.find(p => p.id === memberId);
    if (!m || m.down) return [];
    const out = m.abilities.map(a => ({ability: a, ready: !(m.cds[a] > 0), cd: m.cds[a] || 0}));
    if (!state.pickUpUsed && state.party.some(p => p.down)) out.push({ability: 'pickUp', ready: true, cd: 0});
    return out;
  }

  // ---- Resolve one round -----------------------------------------------------------------------
  // actions: {p0: {ability, target}, ...}. Returns {state, events}. Events drive the replay.
  function resolveRound(prev, actions, seed) {
    const s = structuredClone(prev);
    const R = rng(seed ^ (s.round + 1) * 2654435761);
    const events = [];
    s.round++;
    const alive = arr => arr.filter(u => !u.down);
    const byId = id => s.party.find(u => u.id === id) || s.enemies.find(u => u.id === id);

    // Speed order: Dexterity for players, speed for enemies, ties broken randomly.
    // Priority abilities (Taunt) go before everyone, whatever their speed.
    const prio = p => ABILITIES[actions[p.id]?.ability]?.priority || 0;
    const turns = [...alive(s.party).map(p => ({u: p, pr: prio(p), spd: p.stats.dex + R()})),
                   ...alive(s.enemies).map(e => ({u: e, pr: 0, spd: e.spd + R()}))].sort((a, b) => b.pr - a.pr || b.spd - a.spd);

    // Guard and parry last for the whole round, starting when the round begins.
    for (const p of s.party) {
      p.guard = false;
      p.parry = false;
      const a = actions[p.id];
      p.taunt = false;
      if (!p.down && a && ABILITIES[a.ability]?.parry) p.parry = true;   // a parry is ready from the start of the round
      if (!p.down && a && ABILITIES[a.ability]?.kind === 'guard') {
        p.guard = true;
        p.threat += RULES.guardThreat;
      }
      if (!p.down && a && ABILITIES[a.ability]?.kind === 'taunt' && !(p.cds.taunt > 0)) p.taunt = true;
    }

    function hit(attacker, target, power, type, opts = {}) {
      if (target.down) return;
      let parried = false, guarded = false, absorbed = 0;
      if (R() < RULES.miss + (attacker.dot ? RULES.blindMiss : 0)) {   // spores in the eyes: -5% accuracy
        events.push({t: 'miss', by: attacker.id, on: target.id});
        return;
      }
      const str = attacker.side === 'party' ? attacker.stats.str : 0;
      let dmg = (power + str) * (1 - RULES.variance + 2 * RULES.variance * R());
      if (type && target.weak === type) dmg *= RULES.weak;
      if (type && target.resist === type) dmg *= RULES.resist;
      let crit = false;
      const critChance = RULES.critBase + RULES.critPerDex * (attacker.stats?.dex || 0) + (opts.critBonus || 0) + (attacker.passive === 'lucky' ? 0.1 : 0);
      if (attacker.side === 'party' && !opts.proc && R() < critChance) {
        crit = true;
        dmg *= RULES.critMult + RULES.critMultPerDex * attacker.stats.dex;
      }
      if (target.side === 'party') {
        // Jump Stomp is penetrating: armour, Strength and Guard do nothing against it. Only a parry helps.
        if (!opts.stomp) {
          dmg -= Math.floor(target.stats.str / 2) + target.armourDef;   // Strength and armour: flat defence
          if (target.guard) {
            dmg *= 1 - RULES.guardCut;
            guarded = true;
          }
        }
        if (target.parry && (!opts.aoe || opts.slam)) {
          dmg *= opts.stomp ? 0.5 : 1 - RULES.parryCut;    // parry: blocks 75% of a normal hit, half of a stomp
          target.parry = false;
          parried = true;
        }
      } else dmg -= target.def;
      dmg = Math.max(1, Math.round(dmg));
      // A parried stomp can't do more than 80% of your max HP, so even a low-level tank survives it
      // from full health and is rewarded for reading the tell.
      if (opts.stomp && parried) dmg = Math.min(dmg, Math.floor(target.maxHp * RULES.blockCap));
      if (target.absorb > 0) {                             // Blessing soaks damage first
        absorbed = Math.min(target.absorb, dmg);
        target.absorb -= absorbed;
        dmg -= absorbed;
      }
      target.hp = Math.max(0, target.hp - dmg);
      if (attacker.side === 'party') attacker.threat += dmg * (opts.threat || 1);
      const weak = type && target.weak === type, resist = type && target.resist === type;
      events.push({t: 'hit', by: attacker.id, on: target.id, dmg, crit, weak, resist, hp: target.hp, type, parried, guarded,
        absorbed, aoe: !!opts.aoe, proc: !!opts.proc, stomp: !!(opts.stomp || opts.slam), enemy: attacker.side === 'enemy'});
      if (target.hp === 0) {
        if (target.side === 'party' && target.passive === 'phoenix' && !target.phoenixUsed) {
          target.phoenixUsed = true;
          target.hp = Math.max(1, Math.round(target.maxHp * RULES.pickUpHp));
          events.push({t: 'phoenix', on: target.id, hp: target.hp});
        } else {
          target.down = true;
          target.hot = null;
          events.push({t: 'down', on: target.id});
        }
      }
      // Mushroom Cap: chance on hit to release a small spore burst on every enemy.
      if (attacker.passive === 'sporeBurst' && !opts.proc && R() < 0.25) {
        events.push({t: 'proc', by: attacker.id, name: 'Spore Burst'});
        for (const e of alive(s.enemies)) hit(attacker, e, 3, 'crush', {aoe: true, proc: true});
      }
    }

    for (const {u} of turns) {
      if (u.down || s.over) continue;
      if (u.side === 'enemy') {
        // Enemies hit the living player with the most threat.
        const targets = alive(s.party);
        if (!targets.length) break;
        const taunting = targets.filter(t => t.taunt);
        const target = (taunting.length ? taunting : targets).reduce((a, b) => (b.threat > a.threat ? b : a));
        if (u.stomp && s.round === u.nextStomp && u.enraged) {
          // Enraged: no more single-target spike. She bounces on the spot and the slam hits the whole party.
          // It's spread damage, so armour, Guard and a parry all reduce it as normal.
          events.push({t: 'act', by: u.id, name: 'Bounce Slam', stomp: true, slam: true, enraged: true});
          for (const t of alive(s.party)) hit(u, t, u.slam, null, {aoe: true, slam: true});
          u.nextStomp = s.round + u.enragedEvery;
        } else if (u.stomp && s.round === u.nextStomp) {
          events.push({t: 'act', by: u.id, name: 'Jump Stomp', on: target.id, stomp: true});
          hit(u, target, u.stomp, null, {stomp: true});
          u.nextStomp = s.round + u.every;
        } else {
          events.push({t: 'act', by: u.id, name: 'Attack', on: target.id});
          hit(u, target, u.atk, null);
        }
      } else {
        const a = actions[u.id];
        const ab = a && ABILITIES[a.ability];
        if (!ab || (u.cds[a.ability] > 0) || !(u.abilities.includes(a.ability) || a.ability === 'pickUp')) {
          events.push({t: 'idle', by: u.id});
          continue;
        }
        events.push({t: 'act', by: u.id, ability: a.ability, name: ab.name, on: a.target});
        if (ab.kind === 'damage') {
          const list = ab.target === 'allEnemies' ? alive(s.enemies) : [byId(a.target)].filter(t => t && !t.down);
          if (ab.target === 'enemy' && !list.length) {           // target died earlier this round
            const next = alive(s.enemies)[0];
            if (next) list.push(next);
          }
          for (const t of list) hit(u, t, ab.power, ab.type, {aoe: ab.target === 'allEnemies', critBonus: ab.critBonus, threat: ab.threat});
        } else if (ab.kind === 'heal') {
          const list = ab.target === 'allAllies' ? alive(s.party) : [byId(a.target)].filter(t => t && !t.down);
          for (const t of list) {
            const amount = Math.round((ab.power + 2 * u.stats.pie) * (1 - RULES.variance / 2 + RULES.variance * R()));
            const healed = Math.min(amount, t.maxHp - t.hp);
            t.hp += healed;
            u.threat += Math.round(healed * RULES.healThreat);
            events.push({t: 'heal', by: u.id, on: t.id, amount: healed, hp: t.hp, aoe: ab.target === 'allAllies'});
          }
        } else if (ab.kind === 'hot') {
          let t = byId(a.target);
          if (t && t.side === 'enemy' && t.down) t = alive(s.enemies)[0];
          if (t && !t.down && t.side === 'enemy') {
            // On an enemy: a small poison over 3 rounds, and the spores cut its accuracy by 5%.
            t.dot = {amount: ab.dot + Math.floor(u.stats.pie / 3), turns: ab.turns, by: u.id};
            u.threat += 3;
            events.push({t: 'status', on: t.id, what: 'dot'});
          } else if (t && !t.down) {
            t.hot = {amount: ab.power + u.stats.pie, turns: ab.turns, by: u.id};
            events.push({t: 'status', on: t.id, what: 'hot'});
          }
        } else if (ab.kind === 'shield') {
          const t = byId(a.target);
          if (t && !t.down) {
            t.absorb = ab.power + 2 * u.stats.pie;
            u.threat += 4;
            events.push({t: 'status', on: t.id, what: 'shield', amount: t.absorb});
          }
        } else if (ab.kind === 'taunt') {
          u.threat += RULES.guardThreat * 2;
          events.push({t: 'status', on: u.id, what: 'taunt'});
        } else if (ab.kind === 'guard') {
          events.push({t: 'status', on: u.id, what: 'guard'});
        } else if (ab.kind === 'revive') {
          const t = byId(a.target);
          if (t && t.down && !s.pickUpUsed) {
            s.pickUpUsed = true;
            t.down = false;
            t.hp = Math.max(1, Math.round(t.maxHp * RULES.pickUpHp));
            t.threat = 0;
            events.push({t: 'revive', by: u.id, on: t.id, hp: t.hp});
          }
        }
        if (ab.cd) u.cds[a.ability] = ab.cd + 1;              // +1: it ticks down at the end of this round
      }
      for (const e of s.enemies) if (e.stomp && !e.enraged && !e.down && e.hp <= e.maxHp * e.enrageAt) {
        e.enraged = true;
        e.nextStomp = Math.min(e.nextStomp, s.round + 1);      // enraging speeds up the next stomp
        events.push({t: 'enrage', on: e.id});
      }
      if (!alive(s.enemies).length) s.over = 'won';
      else if (!alive(s.party).length) s.over = 'lost';
    }
    // Heal-over-time ticks at the end of the round.
    for (const p of s.party) {
      if (s.over || p.down || !p.hot) continue;
      const healed = Math.min(p.hot.amount, p.maxHp - p.hp);
      p.hp += healed;
      events.push({t: 'heal', by: p.hot.by, on: p.id, amount: healed, hp: p.hp, tick: true});
      if (--p.hot.turns <= 0) p.hot = null;
    }
    // Spore poison ticks on enemies (ignores defence; can finish an enemy off).
    for (const e of s.enemies) {
      if (s.over || e.down || !e.dot) continue;
      const dmg = Math.min(e.dot.amount, e.hp);
      e.hp -= dmg;
      const by = s.party.find(p => p.id === e.dot.by);
      if (by) by.threat += dmg;
      events.push({t: 'hit', by: e.dot.by, on: e.id, dmg, hp: e.hp, tick: true, poison: true});
      if (e.hp === 0) {
        e.down = true;
        e.dot = null;
        events.push({t: 'down', on: e.id});
        if (!alive(s.enemies).length) s.over = 'won';
      } else if (--e.dot.turns <= 0) e.dot = null;
    }
    for (const p of s.party) for (const k in p.cds) if (p.cds[k] > 0) p.cds[k]--;
    // The tell: dust at the boss's feet means she stomps next round.
    for (const e of s.enemies) if (e.stomp) e.tell = !e.down && e.nextStomp === s.round + 1;
    if (!s.over && !alive(s.party).length) s.over = 'lost';
    events.push({t: 'end', over: s.over});
    s.log = (s.log || []).concat(describe(s, events)).slice(-600);
    return {state: s, events};
  }

  // Give up the fight: the party loses, nothing else changes.
  function surrender(state, who) {
    const s = structuredClone(state);
    s.over = 'lost';
    const events = [{t: 'surrender', by: who || 'The party'}, {t: 'end', over: 'lost'}];
    s.log = (s.log || []).concat([{r: s.round + 1, text: (who || 'The party') + ' surrendered.', kind: 'ko'}]);
    s.round++;
    return {state: s, events};
  }

  // ---- Battle log: readable lines for each round, kept in the state ------------------------------
  function describe(s, events) {
    const nm = id => (s.party.find(u => u.id === id) || s.enemies.find(u => u.id === id))?.name || id;
    const out = [];
    const line = (text, kind = '') => out.push({r: s.round, text, kind});
    for (const e of events) {
      if (e.t === 'act') line(nm(e.by) + ' · ' + e.name + (e.slam ? ' (whole party)' : e.on && e.stomp ? ' on ' + nm(e.on) : ''), e.stomp ? 'stomp' : '');
      else if (e.t === 'hit') {
        const tags = [e.poison && 'spore poison', e.crit && 'critical', e.parried && 'parried', e.guarded && 'blocked', e.absorbed && e.absorbed + ' absorbed', e.weak && 'weak spot', e.resist && 'resisted', e.proc && 'spore burst'].filter(Boolean);
        line('   ' + e.dmg + ' damage to ' + nm(e.on) + (tags.length ? ' (' + tags.join(', ') + ')' : '') + ' → ' + e.hp + ' HP left', e.enemy ? 'hurt' : '');
      } else if (e.t === 'miss') line('   missed ' + nm(e.on));
      else if (e.t === 'heal' && !e.amount) continue;
      else if (e.t === 'heal') line('   +' + e.amount + ' HP to ' + nm(e.on) + (e.tick ? ' (heal over time)' : ''), 'heal');
      else if (e.t === 'status') line('   ' + nm(e.on) + ' · ' + {guard: 'guarding', shield: 'shielded for ' + e.amount, taunt: 'taunting', hot: 'healing over time', dot: 'poisoned by spores (-5% accuracy)'}[e.what]);
      else if (e.t === 'down') line('   ' + nm(e.on) + (s.party.some(u => u.id === e.on) ? ' was knocked out' : ' was defeated'), s.party.some(u => u.id === e.on) ? 'ko' : '');
      else if (e.t === 'revive') line('   ' + nm(e.by) + ' picked up ' + nm(e.on) + ' (' + e.hp + ' HP)', 'heal');
      else if (e.t === 'phoenix') line('   ' + nm(e.on) + ' rose again with the Phoenix Feather (' + e.hp + ' HP)', 'heal');
      else if (e.t === 'enrage') line(nm(e.on) + ' is enraged!', 'stomp');
      else if (e.t === 'idle') line(nm(e.by) + ' did nothing');
      else if (e.t === 'end' && e.over) line(e.over === 'won' ? 'Victory!' : 'The party was wiped out.', e.over === 'won' ? 'heal' : 'ko');
    }
    return out;
  }

  // 20% chance per player per cleared encounter; a duplicate becomes 5 mesos.
  function rollLoot(owned, seed) {
    const R = rng(seed);
    if (R() >= 0.2) return null;
    const item = TRASH_LOOT[Math.floor(R() * TRASH_LOOT.length)];
    return owned.includes(item) ? {item, dupe: true, mesos: 5} : {item, dupe: false};
  }

  // Mushmom: each clear gives one item still in your pool; once it's empty, mesos. Each clear is harder.
  const BOSS_POOL = ['mushroomCap', 'sporeStaff'];
  function rollBossLoot(owned, seed) {
    const left = BOSS_POOL.filter(i => !owned.includes(i));
    if (!left.length) return {mesos: 50};
    return {item: left[Math.floor(rng(seed)() * left.length)]};
  }
  const bossScale = clears => 1 + 0.3 * clears;

  root.Combat = {BOSS_POOL, rollBossLoot, bossScale, ITEMS, ABILITIES, ENCOUNTERS, RULES, TRASH_LOOT, newBattle, choices, resolveRound, surrender, rollLoot, statsFor};
})(typeof window !== 'undefined' ? window : globalThis);
