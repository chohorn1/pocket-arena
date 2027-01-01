/* ============================================================
   포켓 아레나 TCG (Pocket Arena) — app.js
   Original monster trading card game inspired by Pocket-style rules:
   20-card deck · Energy Zone (1/turn) · 1 Active + 3 Bench · 3-point win
   Basic KO = 1pt, ex KO = 2pt · Weakness +20 · Evolution · Retreat
   ============================================================ */
'use strict';
(function () {

  /* ---------------------------------------------------------
     Icons (inline SVG, no external assets)
     --------------------------------------------------------- */
  const SVG = {
    logo: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="2.5" width="13" height="19" rx="3" fill="none" stroke="#ffe28a" stroke-width="1.7"/><path d="M12 8l3.3 4.2L12 16.4 8.7 12.2z" fill="#ff7a3c"/></svg>',
    gem: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.2 3h11.6l4 5.8L12 21.4 2.2 8.8z" fill="currentColor"/><path d="M2.2 8.8h19.6M9 3l3 18.4L15 3" stroke="rgba(255,255,255,.55)" stroke-width="1.1" fill="none"/></svg>',
    glass: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2.5h12M7 2.5v4.1c0 1 .4 1.9 1.1 2.6L12 12.4l3.9-3.2c.7-.7 1.1-1.6 1.1-2.6V2.5M12 12.4v8.2M8 21.5h8" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    gift: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="8" width="18" height="4.2" rx="1.2" fill="currentColor"/><path d="M5 12.2h14v8.3H5zM12 8v12.5M12 8c-1.4-3-5.4-3.4-5.4-.6C6.6 8.6 9 8.4 12 8zm0 0c1.4-3 5.4-3.4 5.4-.6C17.4 8.6 15 8.4 12 8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    soundOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M15.5 8.8a4.6 4.6 0 0 1 0 6.4M18 6.2a8 8 0 0 1 0 11.6"/></svg>',
    soundOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
    fire: '<svg class="type-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2c.9 3.4 5 5.3 5 9.8a5 5 0 0 1-10 0c0-1.9.8-3.1 2-4.4.6 1.4 1.6 2.2 2 3.2 0-3 .6-5.8 1-8.6z"/></svg>',
    water: '<svg class="type-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6S5.6 9.4 5.6 14a6.4 6.4 0 0 0 12.8 0c0-4.6-6.4-11.4-6.4-11.4z"/></svg>',
    lightning: '<svg class="type-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.2 2 4.6 13.6h5.9l-1 8.4 8.6-11.6h-5.9z"/></svg>',
    grass: '<svg class="type-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.4 4.2C10 4 3.8 9 3.8 15.8c0 1.6.4 3 1.1 4 1.8-6 5.8-9.5 11.9-11-5.2 2.6-8.3 5.6-10 11.1 1 .5 2 .7 3.2.7 6.8 0 10.4-8.6 10.4-16.4z"/></svg>',
    trainer: '<svg class="type-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2l2.4 6.6 6.8 1.8-5.2 4.6 1 7L12 18.6 7 22.2l1-7L2.8 10.6l6.8-1.8z"/></svg>'
  };

  /* ---------------------------------------------------------
     Types & card roster (26 original cards)
     --------------------------------------------------------- */
  const TYPE_ORDER = ['fire', 'water', 'lightning', 'grass'];
  const TYPES = {
    fire: { ko: '불꽃' }, water: { ko: '물' }, lightning: { ko: '번개' }, grass: { ko: '풀' }, trainer: { ko: '트레이너' }
  };
  const TCOL = {
    fire: ['#ff7a3c', '#ffd166', 'rgba(255,122,60,.65)'],
    water: ['#2f9bff', '#6fe6ff', 'rgba(47,155,255,.65)'],
    lightning: ['#a97bff', '#ffe45e', 'rgba(169,123,255,.7)'],
    grass: ['#2ecc71', '#c0f26b', 'rgba(46,204,113,.65)']
  };

  const CARDS_LIST = [
    /* ───── 불꽃 (weak: 물) ───── */
    { id: 'emberfox', name: '엠버폭스', type: 'fire', kind: 'monster', line: 'emberfox', stage: 0, hp: 60, weak: ['water'], retreat: 1, rarity: 1, art: 'art/emberfox.webp',
      attacks: [{ name: '불꽃 솜털', cost: 1, dmg: 20 }],
      flavor: '꼬리 끝에 작은 불씨를 지니고 다니는 아기 여우령. 겁이 많지만 친구를 지킬 때는 누구보다 용감하다.' },
    { id: 'flarewolf', name: '플레어울프', type: 'fire', kind: 'monster', line: 'emberfox', stage: 1, evolvesFrom: 'emberfox', hp: 90, weak: ['water'], retreat: 1, rarity: 2, art: 'art/flarewolf.webp',
      attacks: [{ name: '화염 돌진', cost: 1, dmg: 30 }, { name: '블레이즈 팽', cost: 2, dmg: 60 }],
      flavor: '갈기를 활활 태우며 달리는 화염 늑대. 한 번 물면 불꽃을 절대 놓지 않는다.' },
    { id: 'infernonine', name: '인페르노나인', ex: true, type: 'fire', kind: 'monster', line: 'emberfox', stage: 2, evolvesFrom: 'emberfox', hp: 150, weak: ['water'], retreat: 2, rarity: 4, art: 'art/infernonine.webp',
      attacks: [{ name: '홍염의 포효', cost: 2, dmg: 80 }, { name: '인페르노 버스트', cost: 3, dmg: 140 }],
      flavor: '아홉 개의 불꽃 꼬리를 왕관처럼 펼치는 전설의 화염 여우신. 그 포효에 산 하나가 불탔다.' },
    { id: 'magmadrake', name: '마그마드레이크', type: 'fire', kind: 'monster', line: 'magmadrake', stage: 0, hp: 100, weak: ['water'], retreat: 2, rarity: 3, art: 'art/magmadrake.webp',
      attacks: [{ name: '용암 브레스', cost: 2, dmg: 50 }, { name: '마그마 분출', cost: 3, dmg: 80 }],
      flavor: '온몸의 균열에서 용암이 흐르는 폭주 드래곤. 화산 정상에 둥지를 튼다.' },
    { id: 'emberfox_ar', name: '엠버폭스', ar: true, type: 'fire', kind: 'monster', line: 'emberfox', stage: 0, hp: 70, weak: ['water'], retreat: 1, rarity: 5, art: 'art/emberfox_full.webp',
      attacks: [{ name: '불꽃 솜털', cost: 1, dmg: 20 }, { name: '홍염 발톱', cost: 2, dmg: 40 }],
      flavor: '불꽃이 가장 눈부신 순간을 담아낸 아트 레어 카드.' },

    /* ───── 물 (weak: 풀 · 번개) ───── */
    { id: 'dropfin', name: '드롭핀', type: 'water', kind: 'monster', line: 'dropfin', stage: 0, hp: 60, weak: ['grass', 'lightning'], retreat: 1, rarity: 1, art: 'art/dropfin.webp',
      attacks: [{ name: '물방울 펀치', cost: 1, dmg: 20 }],
      flavor: '머리 위 물방울을 반짝이는 아기 물의 정령. 물이 고인 곳이라면 어디든 나타난다.' },
    { id: 'tidalor', name: '타이달러', type: 'water', kind: 'monster', line: 'dropfin', stage: 1, evolvesFrom: 'dropfin', hp: 90, weak: ['grass', 'lightning'], retreat: 1, rarity: 2, art: 'art/tidalor.webp',
      attacks: [{ name: '파도 베기', cost: 1, dmg: 30 }, { name: '타이달 크래시', cost: 2, dmg: 60 }],
      flavor: '거친 파도를 갈기처럼 세우고 달려드는 바다사자. 폭풍이 올 때 가장 힘을 낸다.' },
    { id: 'aqualeviathan', name: '아쿠아레비아단', ex: true, type: 'water', kind: 'monster', line: 'dropfin', stage: 2, evolvesFrom: 'dropfin', hp: 160, weak: ['grass', 'lightning'], retreat: 2, rarity: 4, art: 'art/aqualeviathan.webp',
      attacks: [{ name: '대해의 포효', cost: 2, dmg: 70 }, { name: '아비소스 스톰', cost: 3, dmg: 130 }],
      flavor: '심해 만 미터 아래 잠들어 있다는 거대 해룡. 깨어나면 바다 전체가 소용돌이친다.' },
    { id: 'frostpenguin', name: '프로스트펭귄', type: 'water', kind: 'monster', line: 'frostpenguin', stage: 0, hp: 90, weak: ['grass', 'lightning'], retreat: 1, rarity: 3, art: 'art/frostpenguin.webp',
      attacks: [{ name: '얼음 조각', cost: 1, dmg: 20 }, { name: '프로스트 토네이도', cost: 2, dmg: 50 }],
      flavor: '얼음 결정 날개를 단 추위의 펭귄. 미끄럼틀을 타듯 빙판을 질주한다.' },
    { id: 'dropfin_ar', name: '드롭핀', ar: true, type: 'water', kind: 'monster', line: 'dropfin', stage: 0, hp: 70, weak: ['grass', 'lightning'], retreat: 1, rarity: 5, art: 'art/dropfin_full.webp',
      attacks: [{ name: '물방울 펀치', cost: 1, dmg: 20 }, { name: '버블 토네이도', cost: 2, dmg: 40 }],
      flavor: '물보라가 반짝이는 순간을 담아낸 아트 레어 카드.' },

    /* ───── 번개 (weak: 풀) ───── */
    { id: 'sparkcat', name: '스파크캣', type: 'lightning', kind: 'monster', line: 'sparkcat', stage: 0, hp: 60, weak: ['grass'], retreat: 1, rarity: 1, art: 'art/sparkcat.webp',
      attacks: [{ name: '정전기 찌르기', cost: 1, dmg: 20 }],
      flavor: '볼따구니에서 스파크가 튀는 장난꾸러기 아기 고양이. 기분이 좋으면 몸이 번쩍인다.' },
    { id: 'voltlynx', name: '볼트린크스', type: 'lightning', kind: 'monster', line: 'sparkcat', stage: 1, evolvesFrom: 'sparkcat', hp: 90, weak: ['grass'], retreat: 1, rarity: 2, art: 'art/voltlynx.webp',
      attacks: [{ name: '번개 발톱', cost: 1, dmg: 30 }, { name: '플라즈마 클로', cost: 2, dmg: 60 }],
      flavor: '번개가 내리치는 순간에만 모습을 보이는 스라소니. 등줄기를 따라 전류가 흐른다.' },
    { id: 'thunderking', name: '썬더제왕', ex: true, type: 'lightning', kind: 'monster', line: 'sparkcat', stage: 2, evolvesFrom: 'sparkcat', hp: 150, weak: ['grass'], retreat: 2, rarity: 4, art: 'art/thunderking.webp',
      attacks: [{ name: '천둥의 심판', cost: 2, dmg: 70 }, { name: '썬더 크라운', cost: 3, dmg: 130 }],
      flavor: '폭풍우 구름 위에 군림하는 번개의 왕. 그 포효는 하늘을 갈라놓는다.' },
    { id: 'plasmabird', name: '플라즈마버드', type: 'lightning', kind: 'monster', line: 'plasmabird', stage: 0, hp: 90, weak: ['grass'], retreat: 1, rarity: 3, art: 'art/plasmabird.webp',
      attacks: [{ name: '스파크 윙', cost: 1, dmg: 20 }, { name: '플라즈마 랩', cost: 2, dmg: 50 }],
      flavor: '날갯짓 한 번에 번개 구름을 만드는 에너지 새. 밤하늘을 가로지르면 별이 번쩍인다.' },
    { id: 'sparkcat_ar', name: '스파크캣', ar: true, type: 'lightning', kind: 'monster', line: 'sparkcat', stage: 0, hp: 70, weak: ['grass'], retreat: 1, rarity: 5, art: 'art/sparkcat_full.webp',
      attacks: [{ name: '정전기 찌르기', cost: 1, dmg: 20 }, { name: '라이트닝 너클', cost: 2, dmg: 40 }],
      flavor: '번쩍이는 스파크가 가장 빛나는 순간을 담아낸 아트 레어 카드.' },

    /* ───── 풀 (weak: 불꽃) ───── */
    { id: 'leafbam', name: '리프밤', type: 'grass', kind: 'monster', line: 'leafbam', stage: 0, hp: 60, weak: ['fire'], retreat: 1, rarity: 1, art: 'art/leafbam.webp',
      attacks: [{ name: '잎사귀 베기', cost: 1, dmg: 20 }],
      flavor: '머리 위로 새싹 잎을 단 통통한 대나무 요정. 햇볕을 쬐면 더욱 싱싱해진다.' },
    { id: 'bloomdeer', name: '블룸디어나', type: 'grass', kind: 'monster', line: 'leafbam', stage: 1, evolvesFrom: 'leafbam', hp: 90, weak: ['fire'], retreat: 1, rarity: 2, art: 'art/bloomdeer.webp',
      attacks: [{ name: '덩굴 채찍', cost: 1, dmg: 30 }, { name: '블룸 브레스', cost: 2, dmg: 60 }],
      flavor: '뿔에서 사계절 꽃이 피는 우아한 사슴. 발길이 닿는 곳마다 새싹이 돋는다.' },
    { id: 'emeraldtrent', name: '에메랄드트렌트', ex: true, type: 'grass', kind: 'monster', line: 'leafbam', stage: 2, evolvesFrom: 'leafbam', hp: 160, weak: ['fire'], retreat: 2, rarity: 4, art: 'art/emeraldtrent.webp',
      attacks: [{ name: '숲의 분노', cost: 2, dmg: 70 }, { name: '에메랄드 스톰', cost: 3, dmg: 130 }],
      flavor: '천 년을 숲을 지켜온 고대 나무 수호신. 가슴속 에메랄드가 숲의 생명을 품는다.' },
    { id: 'thornmantis', name: '쏜즈만티스', type: 'grass', kind: 'monster', line: 'thornmantis', stage: 0, hp: 90, weak: ['fire'], retreat: 1, rarity: 3, art: 'art/thornmantis.webp',
      attacks: [{ name: '가시 난무', cost: 1, dmg: 20 }, { name: '개화 베기', cost: 2, dmg: 50 }],
      flavor: '장미 가시를 칼날처럼 휘두르는 사마귀. 꽃향기로 먹잇감을 유인한다.' },
    { id: 'leafbam_ar', name: '리프밤', ar: true, type: 'grass', kind: 'monster', line: 'leafbam', stage: 0, hp: 70, weak: ['fire'], retreat: 1, rarity: 5, art: 'art/leafbam_full.webp',
      attacks: [{ name: '잎사귀 베기', cost: 1, dmg: 20 }, { name: '리프 스톰', cost: 2, dmg: 40 }],
      flavor: '숲바람이 잎새를 스치는 순간을 담아낸 아트 레어 카드.' },

    /* ───── 트레이너 ───── */
    { id: 'researcher', name: '연구원의 메모', type: 'trainer', kind: 'trainer', trainer: 'supporter', rarity: 1, art: 'art/researcher.webp',
      text: '카드를 2장 뽑는다.', flavor: '몬스터의 습성을 빼곡히 적어 둔 연구 노트. 서포터는 턴당 1장만 사용할 수 있다.' },
    { id: 'potion', name: '상처약', type: 'trainer', kind: 'trainer', trainer: 'item', rarity: 1, art: 'art/potion.webp',
      text: '내 몬스터 1마리의 HP를 20 회복한다.', flavor: '달콤한 장미 향이 나는 회복 스프레이. 아이템은 횟수 제한 없이 사용할 수 있다.' },
    { id: 'speedboots', name: '스피드 부츠', type: 'trainer', kind: 'trainer', trainer: 'item', rarity: 1, art: 'art/speedboots.webp',
      text: '이번 턴 후퇴 비용이 1 줄어든다.', flavor: '작은 날개가 달린 질주용 부츠. 바람보다 빠르게 현장을 이탈한다.' },
    { id: 'scanner', name: '몬스터 스캐너', type: 'trainer', kind: 'trainer', trainer: 'item', rarity: 2, art: 'art/scanner.webp',
      text: '덱에서 기본 몬스터 1장을 골라 손패로 가져온다.', flavor: '잠들어 있는 몬스터의 기운을 읽어내는 레이더. 데크에서 기본 몬스터를 찾아낸다.' },
    { id: 'gale', name: '돌풍 호출', type: 'trainer', kind: 'trainer', trainer: 'supporter', rarity: 2, art: 'art/gale.webp',
      text: '상대 벤치 몬스터 1마리를 배틀필드로 강제 교체한다.', flavor: '거대한 회오리로 상대의 벤치를 뒤흔든다. 서포터는 턴당 1장만 사용할 수 있다.' },
    { id: 'redcard', name: '레드 카드', type: 'trainer', kind: 'trainer', trainer: 'item', rarity: 2, art: 'art/redcard.webp',
      text: '상대는 손패를 덱으로 되돌리고 3장을 뽑는다.', flavor: '경고의 붉은 카드를 내미는 순간, 상대의 손패가 덱으로 흩어진다.' }
  ];

  const CARDS = {};
  CARDS_LIST.forEach(c => { CARDS[c.id] = c; });
  const CARD_IDS = CARDS_LIST.map(c => c.id);

  /* ---------------------------------------------------------
     Packs · Tiers · Starter decks
     --------------------------------------------------------- */
  const PACKS = [
    { id: 'ember', name: '홍련의 불꽃·뇌전 팩', kicker: 'BOOSTER PACK · VOL.1', types: ['fire', 'lightning'], cover: 'art/pack_ember.webp', accent: '#ff7a3c' },
    { id: 'abyss', name: '심해의 파도·신록 팩', kicker: 'BOOSTER PACK · VOL.2', types: ['water', 'grass'], cover: 'art/pack_abyss.webp', accent: '#2f9bff' }
  ];

  const TIERS = [
    { id: 'beginner', name: '초급 트레이너', emblem: 'I', desc: '기본 몬스터 위주의 수련용 덱', ai: 'basic', xp: 10, glow: 'rgba(120,220,140,.25)', energy: ['grass', 'water'],
      cards: ['leafbam', 'leafbam', 'thornmantis', 'thornmantis', 'bloomdeer', 'bloomdeer', 'dropfin', 'dropfin', 'frostpenguin', 'frostpenguin', 'tidalor', 'tidalor', 'researcher', 'researcher', 'potion', 'potion', 'speedboots', 'speedboots', 'scanner', 'scanner'] },
    { id: 'ace', name: '중급 에이스', emblem: 'II', desc: '진화 라인을 갖춘 실전형 덱', ai: 'normal', xp: 20, glow: 'rgba(110,160,255,.25)', energy: ['water', 'grass'],
      cards: ['dropfin', 'dropfin', 'tidalor', 'tidalor', 'frostpenguin', 'frostpenguin', 'leafbam', 'leafbam', 'bloomdeer', 'bloomdeer', 'thornmantis', 'thornmantis', 'researcher', 'researcher', 'potion', 'potion', 'scanner', 'scanner', 'gale', 'gale'] },
    { id: 'gym', name: '체육관 관장', emblem: 'III', desc: 'ex 몬스터를 지휘하는 보스 덱', ai: 'boss', xp: 30, glow: 'rgba(255,200,90,.28)', energy: ['fire', 'lightning'],
      cards: ['emberfox', 'emberfox', 'flarewolf', 'flarewolf', 'infernonine', 'sparkcat', 'sparkcat', 'voltlynx', 'voltlynx', 'thunderking', 'magmadrake', 'magmadrake', 'plasmabird', 'plasmabird', 'researcher', 'researcher', 'potion', 'potion', 'scanner', 'scanner'] }
  ];

  function defaultDecks() {
    return {
      selected: 'starter_ember',
      decks: [
        { id: 'starter_ember', name: '홍련·뇌전 어그로', starter: true, energy: ['fire', 'lightning'],
          cards: ['emberfox', 'emberfox', 'flarewolf', 'flarewolf', 'infernonine', 'magmadrake', 'magmadrake', 'sparkcat', 'sparkcat', 'voltlynx', 'voltlynx', 'thunderking', 'plasmabird', 'plasmabird', 'researcher', 'researcher', 'potion', 'potion', 'speedboots', 'speedboots'] },
        { id: 'starter_abyss', name: '심해·신록 진화', starter: true, energy: ['water', 'grass'],
          cards: ['dropfin', 'dropfin', 'tidalor', 'tidalor', 'aqualeviathan', 'frostpenguin', 'frostpenguin', 'leafbam', 'leafbam', 'bloomdeer', 'bloomdeer', 'emeraldtrent', 'thornmantis', 'thornmantis', 'researcher', 'researcher', 'scanner', 'scanner', 'potion', 'potion'] }
      ]
    };
  }

  /* ---------------------------------------------------------
     Storage
     --------------------------------------------------------- */
  const KEYS = { cards: 'pa:cards', decks: 'pa:decks', economy: 'pa:economy', stats: 'pa:stats', settings: 'pa:settings' };
  const Store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    getJSON(k, d) { const raw = this.get(k, null); if (raw === null) return d; try { const o = JSON.parse(raw); return o === null || o === undefined ? d : o; } catch (e) { return d; } },
    setJSON(k, v) { return this.set(k, JSON.stringify(v)); }
  };

  const S = { cards: {}, decks: null, economy: null, stats: null, settings: null, uidSeq: 0 };
  const UI = { tab: 'home', filter: 'all', orbSel: false, target: null, zoomActive: false, editing: null, packReveal: null, revealBusy: false, scanner: null, confirmFn: null, testQueue: null };
  let battle = null;
  let lastFreePacks = null;

  function saveCards() { Store.setJSON(KEYS.cards, S.cards); }
  function saveDecks() { Store.setJSON(KEYS.decks, S.decks); }
  function saveEconomy() { Store.setJSON(KEYS.economy, S.economy); }
  function saveStats() { Store.setJSON(KEYS.stats, S.stats); }
  function saveSettings() { Store.setJSON(KEYS.settings, S.settings); }

  function loadState() {
    const cards = Store.getJSON(KEYS.cards, null);
    S.cards = (cards && typeof cards === 'object' && !Array.isArray(cards)) ? cards : {};
    Object.keys(S.cards).forEach(k => { if (!CARDS[k] || typeof S.cards[k] !== 'number') delete S.cards[k]; });

    const decks = Store.getJSON(KEYS.decks, null);
    if (!decks || !Array.isArray(decks.decks) || !decks.decks.length) {
      S.decks = defaultDecks();
      saveDecks();
    } else {
      S.decks = decks;
      S.decks.decks.forEach(d => { if (!Array.isArray(d.energy) || !d.energy.length) d.energy = ['fire']; if (!Array.isArray(d.cards)) d.cards = []; });
      if (!S.decks.decks.some(d => d.id === S.decks.selected)) S.decks.selected = S.decks.decks[0].id;
    }

    const eco = Store.getJSON(KEYS.economy, null);
    if (!eco || typeof eco !== 'object') {
      S.economy = { gems: 120, hourglasses: 0, freePacks: 3, nextFreeAt: Date.now() + 12 * 3600 * 1000 };
      saveEconomy();
    } else {
      S.economy = eco;
      if (typeof S.economy.gems !== 'number') S.economy.gems = 0;
      if (typeof S.economy.hourglasses !== 'number') S.economy.hourglasses = 0;
      if (typeof S.economy.freePacks !== 'number') S.economy.freePacks = 0;
      if (typeof S.economy.nextFreeAt !== 'number') S.economy.nextFreeAt = Date.now() + 12 * 3600 * 1000;
    }

    const st = Store.getJSON(KEYS.stats, null) || {};
    S.stats = { wins: st.wins || 0, losses: st.losses || 0, streak: st.streak || 0, best: st.best || 0, xp: st.xp || 0, packs: st.packs || 0, battles: st.battles || 0 };

    const set = Store.getJSON(KEYS.settings, null) || {};
    S.settings = { sound: set.sound !== false };
  }

  /* ---------------------------------------------------------
     Utils
     --------------------------------------------------------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fmtCountdown(ms) {
    if (ms <= 0) return '00:00:00';
    const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    return [h, m, ss].map(x => String(x).padStart(2, '0')).join(':');
  }
  function rarityText(r) { return r === 5 ? '★' : '♦'.repeat(r); }
  function countCards(arr) { const o = {}; (arr || []).forEach(cid => { o[cid] = (o[cid] || 0) + 1; }); return o; }
  function currentDeck() { return S.decks.decks.find(d => d.id === S.decks.selected) || S.decks.decks[0]; }
  function orb(type, extra) { return '<i class="orb t-' + type + ' ' + (extra || '') + '"></i>'; }
  function orbs(n, type, litCount) {
    let h = '';
    for (let i = 0; i < n; i++) h += '<i class="orb t-' + type + (litCount != null && i >= litCount ? ' off' : '') + '"></i>';
    return h;
  }
  function toast(msg) {
    const root = document.getElementById('toastRoot') || (function () { const d = document.createElement('div'); d.id = 'toastRoot'; document.body.appendChild(d); return d; })();
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; root.appendChild(t);
    setTimeout(() => { if (t.parentNode) t.parentNode.removeChild(t); }, 1900);
  }

  /* ---------------------------------------------------------
     Sound (Web Audio, guarded)
     --------------------------------------------------------- */
  const Sound = {
    on: true, ctx: null,
    ensure() { if (this.ctx) return this.ctx; try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; this.ctx = new AC(); } catch (e) { this.ctx = null; } return this.ctx; },
    resume() { const c = this.ensure(); if (c && c.state === 'suspended') { try { c.resume(); } catch (e) { } } },
    tone(freq, dur, opt) {
      if (!this.on) return; const c = this.ensure(); if (!c) return;
      try {
        opt = opt || {};
        const t0 = c.currentTime + (opt.delay || 0);
        const o = c.createOscillator(), g = c.createGain();
        o.type = opt.type || 'sine'; o.frequency.setValueAtTime(freq, t0);
        if (opt.to) o.frequency.exponentialRampToValueAtTime(Math.max(1, opt.to), t0 + dur);
        const v = (opt.vol == null ? 0.12 : opt.vol);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(v, t0 + (opt.atk || 0.012));
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g); g.connect(c.destination);
        o.start(t0); o.stop(t0 + dur + 0.03);
      } catch (e) { }
    },
    noise(dur, opt) {
      if (!this.on) return; const c = this.ensure(); if (!c) return;
      try {
        opt = opt || {};
        const t0 = c.currentTime + (opt.delay || 0);
        const len = Math.max(1, Math.floor(c.sampleRate * dur));
        const buf = c.createBuffer(1, len, c.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const src = c.createBufferSource(); src.buffer = buf;
        const f = c.createBiquadFilter(); f.type = opt.ftype || 'lowpass';
        f.frequency.setValueAtTime(opt.freq || 1200, t0);
        if (opt.to) f.frequency.exponentialRampToValueAtTime(Math.max(20, opt.to), t0 + dur);
        const g = c.createGain(); g.gain.setValueAtTime(opt.vol == null ? 0.18 : opt.vol, t0);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.02);
        src.connect(f); f.connect(g); g.connect(c.destination); src.start(t0); src.stop(t0 + dur + 0.03);
      } catch (e) { }
    },
    tap() { this.tone(660, 0.05, { type: 'triangle', vol: 0.05 }); },
    orb() { this.tone(520, 0.1, { type: 'sine', vol: 0.1, to: 880 }); this.tone(1040, 0.08, { type: 'sine', vol: 0.05, delay: 0.06 }); },
    attack() { this.noise(0.22, { freq: 2400, to: 300, vol: 0.16 }); this.tone(220, 0.22, { type: 'sawtooth', vol: 0.07, to: 70 }); },
    hit() { this.tone(115, 0.22, { type: 'sine', vol: 0.22, to: 45 }); this.noise(0.14, { freq: 900, to: 150, vol: 0.2 }); },
    ko() { this.tone(420, 0.5, { type: 'sawtooth', vol: 0.13, to: 50 }); this.noise(0.5, { freq: 1600, to: 80, vol: 0.22 }); },
    evolve() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.14, { type: 'triangle', vol: 0.08, delay: i * 0.06 })); },
    heal() { [660, 880, 1100].forEach((f, i) => this.tone(f, 0.12, { type: 'sine', vol: 0.07, delay: i * 0.05 })); },
    flip() { this.noise(0.05, { freq: 3000, vol: 0.1 }); this.tone(900, 0.05, { type: 'triangle', vol: 0.05 }); },
    tear() { this.noise(0.42, { freq: 5200, to: 1400, vol: 0.18, ftype: 'highpass' }); this.tone(240, 0.3, { type: 'sawtooth', vol: 0.05, to: 900 }); },
    reveal(r) {
      if (r >= 5) { [784, 988, 1175, 1568, 1976].forEach((f, i) => this.tone(f, 0.22, { type: 'sine', vol: 0.09, delay: i * 0.07 })); }
      else if (r === 4) { [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.2, { type: 'triangle', vol: 0.1, delay: i * 0.06 })); }
      else if (r === 3) { [659, 880].forEach((f, i) => this.tone(f, 0.18, { type: 'sine', vol: 0.08, delay: i * 0.07 })); }
      else this.flip();
    },
    win() { [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.3, { type: 'triangle', vol: 0.11, delay: i * 0.09 })); },
    lose() { [392, 349, 311, 262].forEach((f, i) => this.tone(f, 0.32, { type: 'sine', vol: 0.1, delay: i * 0.12 })); }
  };

  /* ---------------------------------------------------------
     Card rendering
     --------------------------------------------------------- */
  function prevStageName(def) {
    if (!def.stage) return '';
    const prev = CARDS_LIST.find(c => c.line === def.line && c.stage === def.stage - 1);
    return prev ? prev.name : '';
  }
  function evolutionText(def) {
    if (!def.stage) return '기본';
    return prevStageName(def) + '에서 진화';
  }

  function renderFullCard(def) {
    const r = def.rarity, tc = def.type;
    const cls = ['cardfull', 'r' + r, 't-' + tc];
    if (def.ex) cls.push('ex');
    if (def.ar) cls.push('ar');
    if (r >= 3) cls.push('holo');

    if (def.ar) {
      const atks = def.attacks.map(a =>
        '<div class="cf-ar-atk"><span class="cf-cost">' + orbs(a.cost, tc) + '</span><span class="cf-an">' + esc(a.name) + '</span><span class="cf-dmg">' + a.dmg + '</span></div>'
      ).join('');
      return '<div class="' + cls.join(' ') + '" data-cid="' + def.id + '">' +
        '<div class="cf-bg"></div><div class="cf-in">' +
        '<img class="cf-bleed" src="' + def.art + '" alt="" draggable="false">' +
        '<div class="cf-ar-shade"></div>' +
        '<div class="cf-ar-top"><span class="cf-name">' + esc(def.name) + '</span><span class="cf-ex">★ AR</span><span class="cf-hp"><small>HP</small><b>' + def.hp + '</b></span></div>' +
        '<div class="cf-ar-bottom">' + atks +
        '<div class="cf-ar-foot"><span>약점 ' + def.weak.map(w => TYPES[w].ko).join('·') + '</span><span class="rar-txt">ART RARE</span><span>후퇴 ' + def.retreat + '</span></div>' +
        '</div>' +
        '<div class="cf-shimmer"></div><div class="cf-rain"></div>' +
        '</div><div class="cf-glare"></div></div>';
    }

    if (def.kind === 'trainer') {
      return '<div class="' + cls.join(' ') + '" data-cid="' + def.id + '">' +
        '<div class="cf-bg"></div><div class="cf-in">' +
        '<div class="cf-head"><span class="cf-name">' + esc(def.name) + '</span><span class="cf-kindpill">' + (def.trainer === 'supporter' ? '서포터' : '아이템') + '</span></div>' +
        '<div class="cf-art"><img src="' + def.art + '" alt="" draggable="false"><div class="cf-foil"></div><div class="cf-rain"></div></div>' +
        '<div class="cf-meta"><span class="cf-type t-trainer">' + SVG.trainer + '트레이너</span><span class="cf-stage">' + (def.trainer === 'supporter' ? '턴당 1장' : '무제한 사용') + '</span></div>' +
        '<div class="cf-text">' + esc(def.text) + '</div>' +
        '<div class="cf-foot"><span class="g">' + (def.trainer === 'supporter' ? '서포터' : '아이템') + '</span><span class="rar">' + rarityText(r) + '</span></div>' +
        '</div><div class="cf-glare"></div></div>';
    }

    const atks = def.attacks.map(a =>
      '<div class="cf-atk"><span class="cf-cost">' + orbs(a.cost, tc) + '</span><span class="cf-an">' + esc(a.name) + '</span><span class="cf-dmg">' + a.dmg + '</span></div>'
    ).join('');
    const weakTxt = def.weak && def.weak.length ? def.weak.map(w => TYPES[w].ko).join('·') : '없음';
    const retreatOrbs = def.retreat > 0 ? new Array(def.retreat).fill('<i class="orb ret"></i>').join('') : '<span style="font-size:.9em;opacity:.7">0</span>';
    return '<div class="' + cls.join(' ') + '" data-cid="' + def.id + '">' +
      '<div class="cf-bg"></div><div class="cf-in">' +
      '<div class="cf-head"><span class="cf-name">' + esc(def.name) + '</span>' + (def.ex ? '<span class="cf-ex">ex</span>' : '') + '<span class="cf-hp"><small>HP</small><b>' + def.hp + '</b></span></div>' +
      '<div class="cf-art"><img src="' + def.art + '" alt="" draggable="false"><div class="cf-foil"></div><div class="cf-rain"></div></div>' +
      '<div class="cf-meta"><span class="cf-type t-' + tc + '">' + SVG[tc] + TYPES[tc].ko + '</span><span class="cf-stage">' + evolutionText(def) + '</span></div>' +
      '<div class="cf-attacks">' + atks + '</div>' +
      '<div class="cf-foot"><span class="g">약점 ' + weakTxt + '</span><span class="g">후퇴 ' + retreatOrbs + '</span><span class="rar">' + rarityText(r) + '</span></div>' +
      '</div><div class="cf-glare"></div></div>';
  }

  function pipsHTML(n) {
    return '<span class="pips">' + [0, 1, 2].map(i => '<i class="pip ' + (i < n ? 'on' : '') + '"></i>').join('') + '</span>';
  }

  function fcChipsHTML(def) {
    const weakTxt = def.weak && def.weak.length ? def.weak.map(w => TYPES[w].ko).join('·') : '없음';
    const stageTxt = def.stage ? (def.stage + '진화') : '기본';
    return '<div class="fc-chips"><span class="fc-chip fc-weak">약점 ' + weakTxt + '</span><span class="fc-chip">' + stageTxt + '</span></div>';
  }

  function fcHTML(inst, cls, side, zone, extra) {
    const def = CARDS[inst.cid];
    const rem = Math.max(0, def.hp - inst.dmg);
    const pct = Math.max(0, Math.round(rem / def.hp * 100));
    const hpCls = pct <= 30 ? 'low' : pct <= 60 ? 'warn' : '';
    const energy = inst.energy.map(t => '<i class="orb t-' + t + '"></i>').join('');
    const isActive = cls === 'mid';
    return '<button type="button" class="fcard ' + cls + ' r' + def.rarity + ' t-' + def.type + ' ' + (extra || '') + '" ' +
      'data-act="field-card" data-side="' + side + '" data-zone="' + zone + '" data-uid="' + inst.uid + '">' +
      '<div class="fc-top"><span class="fc-name">' + esc(def.name) + '</span>' + (def.ex ? '<span class="fc-ex">ex</span>' : '') + '<span class="fc-hp ' + hpCls + '">' + rem + '</span></div>' +
      '<img class="fc-img" src="' + def.art + '" alt="" draggable="false">' +
      (def.rarity >= 4 ? '<div class="fc-holo"></div>' : '') +
      '<div class="fc-shade"></div>' +
      '<div class="fc-bottom">' + (isActive ? fcChipsHTML(def) : '') +
      '<div class="fc-energy">' + energy + '</div>' +
      '<div class="fc-hpbar"><i class="' + hpCls + '" style="width:' + pct + '%"></i></div></div>' +
      '</button>';
  }

  function handCardHTML(inst, idx, n) {
    const def = CARDS[inst.cid];
    const total = n || 1;
    const off = idx - (total - 1) / 2;
    const step = total > 6 ? 2.3 : 3.2;
    const rot = Math.max(-9, Math.min(9, off * step));
    const dy = Math.abs(off) * Math.abs(off) * 1.15;
    return '<button type="button" class="fcard hcard r' + def.rarity + ' t-' + def.type + '" style="--rot:' + rot.toFixed(1) + 'deg;--dy:' + dy.toFixed(1) + 'px" data-act="hand-card" data-hand="' + idx + '">' +
      '<div class="fc-top"><span class="fc-name">' + esc(def.name) + '</span>' + (def.kind === 'monster' ? '<span class="fc-hp">' + def.hp + '</span>' : '') + '</div>' +
      '<img class="fc-img" src="' + def.art + '" alt="" draggable="false">' +
      (def.rarity >= 4 ? '<div class="fc-holo"></div>' : '') +
      '<div class="fc-shade"></div>' +
      (def.kind === 'trainer' ? '<div class="fc-kind">' + (def.trainer === 'supporter' ? '서포터' : '아이템') + '</div>' : '') +
      '</button>';
  }

  function tileHTML(def, owned) {
    const r = def.rarity;
    const name = owned > 0 ? esc(def.name) : '???';
    return '<button type="button" class="ctile' + (owned > 0 ? '' : ' sil') + '" data-act="coll-card" data-cid="' + def.id + '">' +
      '<div class="fcard r' + r + ' t-' + def.type + '" style="width:100%">' +
      '<div class="fc-top"><span class="fc-name">' + name + '</span>' + (def.kind === 'monster' && owned > 0 ? '<span class="fc-hp">' + def.hp + '</span>' : '') + '</div>' +
      '<img class="fc-img" src="' + def.art + '" alt="" draggable="false">' +
      (r >= 4 ? '<div class="fc-holo"></div>' : '') +
      '<div class="fc-shade"></div>' +
      (def.kind === 'trainer' && owned > 0 ? '<div class="fc-kind">' + (def.trainer === 'supporter' ? '서포터' : '아이템') + '</div>' : '') +
      '</div>' +
      (owned > 0 ? '<span class="cnt">×' + owned + '</span>' : '') +
      '</button>';
  }

  /* ---------------------------------------------------------
     Overlay helpers + 3D tilt
     --------------------------------------------------------- */
  const overlayRoot = document.getElementById('overlayRoot');
  function addOverlay(id, html) {
    const d = document.createElement('div'); d.id = id; d.style.display = 'contents';
    d.innerHTML = html; overlayRoot.appendChild(d); return d;
  }
  function closeOverlay(id) { const d = document.getElementById(id); if (d) d.remove(); }

  function bindTilt(nodes) {
    nodes.forEach(el => {
      if (el._tiltBound) return; el._tiltBound = true;
      const move = (e) => {
        const r = el.getBoundingClientRect(); if (!r.width) return;
        const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
        el.style.setProperty('--tx', (-ny * 11).toFixed(2) + 'deg');
        el.style.setProperty('--ty', (nx * 13).toFixed(2) + 'deg');
        el.style.setProperty('--gx', ((nx * 0.5 + 0.5) * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', ((ny * 0.5 + 0.5) * 100).toFixed(1) + '%');
        el.style.setProperty('--ga', (nx * 180 + 180).toFixed(0) + 'deg');
        el.classList.add('tilting');
      };
      const reset = () => { el.style.setProperty('--tx', '0deg'); el.style.setProperty('--ty', '0deg'); el.classList.remove('tilting'); };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerdown', move);
      el.addEventListener('pointerleave', reset);
      el.addEventListener('pointercancel', reset);
    });
  }

  /* ---------------------------------------------------------
     Economy / free pack timer
     --------------------------------------------------------- */
  const FREE_MS = 12 * 3600 * 1000;
  function tickEconomy() {
    const eco = S.economy, now = Date.now(); let dirty = false, guard = 0;
    if (!eco.nextFreeAt || isNaN(eco.nextFreeAt)) { eco.nextFreeAt = now + FREE_MS; dirty = true; }
    while (now >= eco.nextFreeAt && guard++ < 60) {
      if (eco.freePacks < 3) { eco.freePacks++; eco.nextFreeAt = eco.nextFreeAt + FREE_MS; if (eco.nextFreeAt <= now) eco.nextFreeAt = now + FREE_MS; dirty = true; }
      else { eco.nextFreeAt = now + FREE_MS; dirty = true; }
    }
    if (dirty) saveEconomy();
    return eco;
  }

  /* ---------------------------------------------------------
     PACKS — home, method sheet, opening flow
     --------------------------------------------------------- */
  function packCardHTML(p) {
    const eco = S.economy;
    const chips = p.types.map(t => '<span class="chip t-' + t + '">' + SVG[t] + TYPES[t].ko + '</span>').join('');
    const short = eco.freePacks > 0 ? ('무료 ' + eco.freePacks + '개') : (eco.hourglasses >= 6 ? '모래시계 6개' : (eco.gems >= 40 ? '젬 40개' : '충전 중'));
    return '<article class="pack-card" data-pack="' + p.id + '" style="--pa:' + p.accent + '">' +
      '<div class="pack-visual">' +
      '<img src="' + p.cover + '" alt="' + esc(p.name) + '" draggable="false">' +
      '<div class="pack-crimp"></div><div class="pack-gloss"></div><div class="pack-shine"></div>' +
      '<div class="pack-info"><div class="pack-kicker">' + p.kicker + '</div><div class="pack-name">' + p.name + '</div><div class="pack-types">' + chips + '</div></div>' +
      '</div>' +
      '<button type="button" class="pack-open-btn" data-act="pack-open-method" data-pack="' + p.id + '">' +
      '<span class="pob-main">팩 열기</span><span class="pob-sub">' + short + ' · ♦♦♦ 이상 1장 확정</span></button>' +
      '</article>';
  }

  function renderHome() {
    tickEconomy();
    const eco = S.economy;
    const total = CARD_IDS.length;
    const ownedUnique = CARD_IDS.filter(id => (S.cards[id] || 0) > 0).length;
    const st = S.stats;
    const nextTxt = fmtCountdown(eco.nextFreeAt - Date.now());
    const ribbon = eco.freePacks > 0
      ? '<span class="fr-badge" id="freeBadge">' + eco.freePacks + ' / 3</span>'
      : '<span class="fr-badge" id="freeBadge">' + nextTxt + '</span>';
    const ribbonSub = eco.freePacks > 0
      ? '<span id="freeCountdown">다음 무료 팩까지 ' + nextTxt + '</span>'
      : '<span id="freeCountdown">12시간마다 1개 · 최대 3개</span>';
    const html = '<div class="home-inner">' +
      '<header class="home-head">' +
      '<div class="brand"><div class="brand-mark">' + SVG.logo + '</div><div><div class="brand-title">POCKET ARENA</div><div class="brand-sub">TRADING CARD GAME</div></div></div>' +
      '<button type="button" class="icon-btn" data-act="sound-toggle" aria-label="효과음 켜기/끄기">' + (S.settings.sound ? SVG.soundOn : SVG.soundOff) + '</button>' +
      '</header>' +
      '<div class="cur-row">' +
      '<div class="cur cur-gem">' + SVG.gem + '<b>' + eco.gems + '</b></div>' +
      '<div class="cur cur-glass">' + SVG.glass + '<b>' + eco.hourglasses + '</b></div>' +
      '</div>' +
      '<div class="free-ribbon"><span class="fr-ico">' + SVG.glass + '</span>' +
      '<div class="fr-txt"><b>' + (eco.freePacks > 0 ? ('무료 팩 ' + eco.freePacks + '개 준비됨') : '무료 팩 충전 중') + '</b>' + ribbonSub + '</div>' + ribbon + '</div>' +
      '<div class="pack-rail" id="packRail">' + PACKS.map(packCardHTML).join('') + '</div>' +
      '<div class="rail-dots" id="railDots">' + PACKS.map((_, i) => '<span class="rail-dot' + (i === 0 ? ' on' : '') + '"></span>').join('') + '</div>' +
      '<div class="home-stats">' +
      '<button type="button" class="stat-card" data-act="tab" data-tab="collection">' +
      '<div class="sc-top"><span>도감</span><b>' + ownedUnique + ' / ' + total + '</b></div>' +
      '<div class="sc-bar"><i style="width:' + Math.round(ownedUnique / total * 100) + '%"></i></div>' +
      '<div class="sc-sub">수집한 카드 ' + ownedUnique + '종</div></button>' +
      '<button type="button" class="stat-card" data-act="tab" data-tab="battle">' +
      '<div class="sc-top"><span>배틀 전적</span><b>' + st.wins + '승 ' + st.losses + '패</b></div>' +
      '<div class="sc-sub">연승 ' + st.streak + ' · 최고 ' + st.best + ' · XP ' + st.xp + '</div></button>' +
      '</div>' +
      '<div class="home-tip"><i class="orb t-fire"></i>매 턴 에너지 1개 · 3포인트 선취 승리 · ex 몬스터는 2포인트</div>' +
      '</div>';
    document.getElementById('panelHome').innerHTML = html;
    lastFreePacks = eco.freePacks;
    const rail = document.getElementById('packRail');
    if (rail) {
      rail.addEventListener('scroll', () => {
        const dots = $$('#railDots .rail-dot'); if (!dots.length) return;
        const cw = rail.clientWidth || 1;
        const idx = Math.max(0, Math.min(PACKS.length - 1, Math.round(rail.scrollLeft / (cw * 0.8))));
        dots.forEach((d, k) => d.classList.toggle('on', k === idx));
      }, { passive: true });
    }
  }

  function openPackMethod(packId) {
    const p = PACKS.find(x => x.id === packId); if (!p) return;
    tickEconomy();
    const eco = S.economy;
    const freeOk = eco.freePacks > 0, hgOk = eco.hourglasses >= 6, gemOk = eco.gems >= 40;
    const html = '<div class="sheet-wrap" data-act="sheet-dismiss"><div class="sheet">' +
      '<div class="sheet-grab"></div>' +
      '<div class="ms-head"><img src="' + p.cover + '" alt=""><div><div class="ms-title">' + p.name + '</div><div class="ms-sub">팩당 5장 · ♦♦♦ 이상 1장 확정</div></div></div>' +
      '<button type="button" class="method-btn primary" data-act="pack-method-go" data-pack="' + p.id + '" data-method="free" ' + (freeOk ? '' : 'disabled') + '><span class="mb-l">' + SVG.gift + '무료로 열기</span><span class="mb-r">보유 ' + eco.freePacks + ' / 3</span></button>' +
      '<button type="button" class="method-btn" data-act="pack-method-go" data-pack="' + p.id + '" data-method="hourglass" ' + (hgOk ? '' : 'disabled') + '><span class="mb-l">' + SVG.glass + '모래시계로 열기</span><span class="mb-r">6개 필요 · 보유 ' + eco.hourglasses + '</span></button>' +
      '<button type="button" class="method-btn" data-act="pack-method-go" data-pack="' + p.id + '" data-method="gem" ' + (gemOk ? '' : 'disabled') + '><span class="mb-l">' + SVG.gem + '젬으로 열기</span><span class="mb-r">40 젬 · 보유 ' + eco.gems + '</span></button>' +
      '<button type="button" class="ghost-btn" data-act="sheet-close" style="width:100%">닫기</button>' +
      '</div></div>';
    closeOverlay('methodOverlay');
    addOverlay('methodOverlay', html);
  }

  function rollRarity(slot) {
    const table = slot === 4 ? [[3, 86], [4, 11], [5, 3]]
      : slot === 3 ? [[2, 72], [3, 24], [4, 3.5], [5, 0.5]]
        : [[1, 58], [2, 32], [3, 10]];
    const total = table.reduce((s, x) => s + x[1], 0);
    let r = Math.random() * total;
    for (let i = 0; i < table.length; i++) { r -= table[i][1]; if (r <= 0) return table[i][0]; }
    return table[0][0];
  }
  function rollPack(packId) {
    if (UI.testQueue && UI.testQueue.length >= 5) return UI.testQueue.splice(0, 5);
    const pack = PACKS.find(p => p.id === packId);
    const pool = CARD_IDS.filter(id => { const c = CARDS[id]; return c.type === 'trainer' || pack.types.indexOf(c.type) >= 0; });
    const out = [];
    for (let slot = 0; slot < 5; slot++) {
      const r = rollRarity(slot);
      let cands = pool.filter(id => CARDS[id].rarity === r);
      for (let rr = r - 1; rr >= 1 && !cands.length; rr--) cands = pool.filter(id => CARDS[id].rarity === rr);
      if (!cands.length) cands = pool;
      out.push(cands[Math.floor(Math.random() * cands.length)]);
    }
    return out;
  }

  function openPack(packId, method) {
    tickEconomy();
    const eco = S.economy; let ok = false;
    if (method === 'free' && eco.freePacks > 0) { eco.freePacks--; ok = true; }
    else if (method === 'hourglass' && eco.hourglasses >= 6) { eco.hourglasses -= 6; ok = true; }
    else if (method === 'gem' && eco.gems >= 40) { eco.gems -= 40; ok = true; }
    if (!ok) { toast('자원이 부족합니다'); return; }
    saveEconomy();
    closeOverlay('methodOverlay');
    const cards = rollPack(packId);
    const isNew = cards.map(cid => !(S.cards[cid] > 0));
    cards.forEach(cid => { S.cards[cid] = (S.cards[cid] || 0) + 1; });
    S.stats.packs = (S.stats.packs || 0) + 1;
    saveCards(); saveStats();
    UI.packReveal = { packId: packId, cards: cards, idx: 0, revealed: [false, false, false, false, false], isNew: isNew };
    UI.revealBusy = false;
    showPackOverlay();
    Sound.tear();
  }

  function showPackOverlay() {
    const pr = UI.packReveal; if (!pr) return;
    const p = PACKS.find(x => x.id === pr.packId);
    const html = '<div id="packOverlay" class="overlay" data-stage="tear" style="--pa:' + p.accent + '">' +
      '<button type="button" class="ov-close" data-act="pack-close" aria-label="닫기">' + SVG.x + '</button>' +
      '<div class="tear-stage" id="tearStage">' +
      '<div class="tear-hint">위로 쓸어올려 개봉</div>' +
      '<div class="ray-burst" id="rayBurst"></div>' +
      '<div class="pack3d" id="tearPack">' +
      '<img src="' + p.cover + '" alt="' + esc(p.name) + '" draggable="false">' +
      '<div class="pack3d-gloss"></div>' +
      '<div class="foil-strip" id="foilStrip">POCKET ARENA</div>' +
      '</div></div>' +
      '<div class="rv-stage" id="rvStage"></div>' +
      '</div>';
    closeOverlay('packOverlayHost');
    addOverlay('packOverlayHost', html);
    bindTear(pr);
  }

  function bindTear(pr) {
    const pack = document.getElementById('tearPack'); if (!pack) return;
    const strip = document.getElementById('foilStrip');
    const stage = document.getElementById('tearStage');
    let startY = null, pulled = false, torn = false;
    function doTear() {
      if (torn) return; torn = true;
      pack.classList.add('tearing');
      if (stage) stage.classList.add('tearing');
      Sound.tear();
      setTimeout(() => {
        if (UI.packReveal !== pr) return;
        const ov = document.getElementById('packOverlay'); if (!ov) return;
        ov.dataset.stage = 'reveal';
        renderRevealStage();
      }, 720);
    }
    pack.addEventListener('pointerdown', (e) => {
      if (torn) return;
      startY = e.clientY; pulled = false;
      try { pack.setPointerCapture(e.pointerId); } catch (err) { }
    });
    pack.addEventListener('pointermove', (e) => {
      if (startY === null || torn) { return; }
      const dy = Math.min(0, e.clientY - startY);
      if (dy < -8) pulled = true;
      if (strip) strip.style.transform = 'translateY(' + Math.max(-80, dy) + 'px) rotate(' + Math.max(-12, dy * 0.09) + 'deg)';
      if (dy < -46) doTear();
    });
    pack.addEventListener('pointerup', () => {
      if (torn) { startY = null; return; }
      if (startY !== null && !pulled) doTear();
      startY = null;
      if (strip && !torn) strip.style.transform = '';
    });
    pack.addEventListener('pointercancel', () => { startY = null; if (strip && !torn) strip.style.transform = ''; });
    pack.addEventListener('click', () => { doTear(); });
  }

  function rareLabel(card) {
    if (card.rarity === 5) return '<div class="rv-rare">★ ART RARE · 홀로그램 골드</div>';
    if (card.rarity === 4) return '<div class="rv-rare">♦♦♦♦ ex · 초희귀 홀로그램</div>';
    if (card.rarity === 3) return '<div class="rv-rare">♦♦♦ 레어</div>';
    return '';
  }

  function renderRevealStage() {
    const pr = UI.packReveal; if (!pr) return;
    const rv = document.getElementById('rvStage'); if (!rv) return;
    const cur = pr.idx;
    const revealedCur = pr.revealed[cur];
    const card = CARDS[pr.cards[cur]];
    const r = card.rarity;
    const dots = pr.cards.map((_, i) => '<span class="rv-dot ' + (i === cur ? 'cur' : (pr.revealed[i] ? 'done' : '')) + '"></span>').join('');
    const hist = pr.cards.map((cid, i) => {
      const d = CARDS[cid]; const on = pr.revealed[i];
      return '<div class="rv-hitem r' + d.rarity + (i === cur ? ' cur' : '') + '">' + (on ? '<img src="' + d.art + '" alt="">' : '') + '</div>';
    }).join('');
    let slot;
    if (!revealedCur) {
      slot = '<button type="button" class="cardback" data-act="pack-next" aria-label="카드 공개"></button>';
    } else {
      slot = renderFullCard(card) + (pr.isNew[cur] ? '<div class="rv-new">NEW!</div>' : '') + rareLabel(card);
    }
    const allRevealed = pr.revealed.every(Boolean);
    let btns;
    if (!allRevealed) {
      const nextTxt = !revealedCur ? '탭해서 공개' : (cur < 4 ? ('다음 카드 (' + (cur + 2) + ' / 5)') : '다음');
      btns = '<button type="button" class="gold-btn" data-act="pack-next">' + nextTxt + '</button>' +
        '<button type="button" class="ghost-btn" data-act="pack-all">전체 공개</button>';
    } else {
      btns = '<button type="button" class="gold-btn" data-act="pack-done">완료</button>' +
        '<button type="button" class="ghost-btn" data-act="pack-again">한 번 더</button>';
    }
    const glow = r >= 5 ? 'rgba(255,210,90,.34)' : r === 4 ? 'rgba(255,130,200,.3)' : r === 3 ? 'rgba(120,180,255,.22)' : 'rgba(255,210,120,.16)';
    rv.innerHTML = '<div class="rv-spot" style="--rvglow:' + glow + '"></div>' +
      '<div class="rv-top">' + dots + '</div>' +
      '<div class="rv-cardwrap" id="rvCardWrap">' + slot + '</div>' +
      '<div class="rv-hist">' + hist + '</div>' +
      '<div class="rv-btns">' + btns + '</div>';
    if (revealedCur) bindTilt($$('.cardfull', rv));
  }

  function packRevealFlip() {
    const pr = UI.packReveal; if (!pr || UI.revealBusy) return;
    if (!pr.revealed[pr.idx]) {
      pr.revealed[pr.idx] = true;
      renderRevealStage();
      const wrap = document.getElementById('rvCardWrap');
      const card = CARDS[pr.cards[pr.idx]];
      if (wrap) {
        const cf = wrap.querySelector('.cardfull');
        if (cf) cf.style.animation = 'revealPop .5s cubic-bezier(.2,.8,.25,1.1) both';
        if (card.rarity >= 3) {
          const burst = document.createElement('div'); burst.className = 'rv-burst r' + card.rarity; wrap.appendChild(burst);
          setTimeout(() => { if (burst.parentNode) burst.parentNode.removeChild(burst); }, 780);
        }
      }
      Sound.reveal(card.rarity);
      return;
    }
    if (pr.idx < 4) { pr.idx++; renderRevealStage(); Sound.tap(); }
    else closePackOverlay();
  }

  async function packRevealAll() {
    const pr = UI.packReveal; if (!pr || UI.revealBusy) return;
    UI.revealBusy = true;
    for (let i = pr.idx; i < 5; i++) {
      if (UI.packReveal !== pr) { UI.revealBusy = false; return; }
      pr.idx = i; pr.revealed[i] = true;
      renderRevealStage();
      const wrap = document.getElementById('rvCardWrap');
      const cf = wrap && wrap.querySelector('.cardfull');
      if (cf) cf.style.animation = 'revealPop .36s ease-out both';
      Sound.reveal(CARDS[pr.cards[i]].rarity);
      if (i < 4) await sleep(320);
    }
    UI.revealBusy = false;
    renderRevealStage();
  }

  function closePackOverlay() {
    closeOverlay('packOverlayHost');
    UI.packReveal = null; UI.revealBusy = false;
    renderApp();
  }

  /* ---------------------------------------------------------
     Tab switching & app render
     --------------------------------------------------------- */
  function switchTab(tab) {
    if (['home', 'battle', 'decks', 'collection'].indexOf(tab) < 0) return;
    UI.tab = tab;
    renderApp();
    try { window.scrollTo(0, 0); } catch (e) { }
  }
  function renderApp() {
    $$('.panel').forEach(p => p.classList.toggle('is-on', p.id === 'panel' + cap(UI.tab)));
    $$('#tabbar .tab-btn').forEach(b => b.classList.toggle('is-on', b.dataset.tab === UI.tab));
    if (UI.tab === 'home') renderHome();
    else if (UI.tab === 'battle') renderBattlePanel();
    else if (UI.tab === 'decks') renderDecks();
    else if (UI.tab === 'collection') renderCollection();
  }

  /* ---------------------------------------------------------
     BATTLE — engine
     --------------------------------------------------------- */
  function defOf(inst) { return CARDS[inst.cid]; }
  function alive(b) { return battle === b && !b.winner; }
  function makeInst(cid) { return { uid: 'u' + (++S.uidSeq), cid: cid, dmg: 0, energy: [], enterTurn: -1 }; }
  function logBoth(b, text) { b.log.unshift(text); if (b.log.length > 40) b.log.length = 40; }
  function drawCards(sd, n) { let c = 0; for (let i = 0; i < n; i++) { if (sd.deck.length) { sd.hand.push(sd.deck.pop()); c++; } } return c; }

  function dealSide(sd, deckCids) {
    for (let tries = 0; tries < 60; tries++) {
      sd.deck = shuffle(deckCids.slice()).map(makeInst);
      sd.hand = [];
      for (let i = 0; i < 5; i++) sd.hand.push(sd.deck.pop());
      if (sd.hand.some(h => defOf(h).kind === 'monster' && defOf(h).stage === 0)) return;
    }
    const i = sd.deck.findIndex(h => defOf(h).kind === 'monster' && defOf(h).stage === 0);
    if (i >= 0) sd.hand[0] = sd.deck.splice(i, 1)[0];
  }

  function mkSide(name, cards, energy, isAI) {
    return { name: name, isAI: isAI, deck: [], hand: [], discard: [], active: null, bench: [], energyZone: energy.slice(), altIdx: 0, orb: null, turnNo: 0, flags: { attached: false, retreated: false, supporter: false, attacked: false, retreatDiscount: 0 } };
  }

  function startBattle(tierId) {
    const tier = TIERS.find(t => t.id === tierId); if (!tier) return;
    const deck = currentDeck(); if (!deck) return;
    if (deck.cards.length !== 20) { toast('선택한 덱이 20장이 아닙니다'); return; }
    const b = {
      tier: tier.id, aiLevel: tier.ai, playerFirst: true, deckName: deck.name,
      turnSide: 'player', turnCount: 0, points: { player: 0, ai: 0 },
      winner: null, forfeited: false, busy: false, pending: null, setup: false, log: [], resultApplied: false,
      player: mkSide('나', deck.cards, deck.energy, false),
      ai: mkSide(tier.name, tier.cards, tier.energy, true)
    };
    dealSide(b.player, deck.cards);
    dealSide(b.ai, tier.cards);
    billSetup: {
      const aiIdx = pickBestBasicIdx(b.ai.hand);
      if (aiIdx >= 0) { b.ai.active = b.ai.hand.splice(aiIdx, 1)[0]; b.ai.active.enterTurn = 0; }
      else {
        const di = b.ai.deck.findIndex(h => defOf(h).kind === 'monster' && defOf(h).stage === 0);
        if (di >= 0) { b.ai.active = b.ai.deck.splice(di, 1)[0]; b.ai.active.enterTurn = 0; }
      }
    }
    battle = b;
    UI.orbSel = false; UI.target = null; UI.scanner = null; UI.zoomActive = false;
    closeOverlay('sheetOverlay'); closeOverlay('pickerOverlay'); closeOverlay('bdeckOverlay');
    const basics = [];
    b.player.hand.forEach((h, i) => { const d = defOf(h); if (d.kind === 'monster' && d.stage === 0) basics.push(i); });
    UI.tab = 'battle';
    if (basics.length === 1) {
      b.player.active = b.player.hand.splice(basics[0], 1)[0];
      b.player.active.enterTurn = 0;
      renderApp();
      startTurn('player');
    } else {
      b.setup = true;
      renderApp();
    }
  }

  function chooseStarter(handIdx) {
    const b = battle; if (!b || !b.setup) return;
    const inst = b.player.hand[handIdx]; if (!inst) return;
    const d = defOf(inst); if (!(d.kind === 'monster' && d.stage === 0)) return;
    b.player.hand.splice(handIdx, 1);
    inst.enterTurn = 0;
    b.player.active = inst;
    b.setup = false;
    Sound.tap();
    renderBattlePanel();
    startTurn('player');
  }

  function startTurn(side) {
    const b = battle; if (!b || b.winner) return;
    b.turnSide = side; b.turnCount++; b.pending = null;
    UI.zoomActive = false;
    const sd = b[side];
    sd.turnNo++;
    sd.flags = { attached: false, retreated: false, supporter: false, attacked: false, retreatDiscount: 0 };
    UI.orbSel = false; UI.target = null; UI.scanner = null;
    // draw 1
    if (sd.deck.length) { sd.hand.push(sd.deck.pop()); }
    else if (side === 'player') toast('덱이 비었습니다 · 드로우 없음');
    // energy orb
    sd.orb = null;
    const firstSkip = (side === 'player' && sd.turnNo === 1 && b.playerFirst);
    if (!firstSkip) {
      let t = null;
      const aType = sd.active ? defOf(sd.active).type : null;
      if (aType && sd.energyZone.indexOf(aType) >= 0) t = aType;
      else { t = sd.energyZone[sd.altIdx % sd.energyZone.length]; sd.altIdx++; }
      sd.orb = t;
    }
    b.busy = (side === 'ai');
    renderBattlePanel();
    if (side === 'ai') {
      setTimeout(() => { aiTurn(b); }, 640);
    } else if (firstSkip) {
      toast('선공 첫 턴! 에너지 없음 · 공격 불가');
    }
  }

  function retreatCost(sd) { return Math.max(0, defOf(sd.active).retreat - sd.flags.retreatDiscount); }

  /* ---- player actions ---- */
  function onEnergyTap() {
    const b = battle; if (!b || b.winner || b.setup) return;
    if (b.turnSide !== 'player' || b.busy || b.pending) { toast('지금은 에너지를 붙일 수 없습니다'); return; }
    const sd = b.player;
    if (!sd.orb) {
      toast((sd.turnNo === 1 && b.playerFirst) ? '선공 첫 턴에는 에너지를 얻지 못합니다' : '이번 턴 에너지는 이미 사용했습니다');
      return;
    }
    UI.target = null;
    UI.orbSel = !UI.orbSel;
    UI.zoomActive = false;
    Sound.tap();
    renderBattlePanel();
  }

  function validEvolveTarget(b, handInst, targetInst) {
    if (!handInst || !targetInst) return false;
    const card = defOf(handInst), t = defOf(targetInst);
    if (card.kind !== 'monster' || !card.stage) return false;
    if (t.kind !== 'monster') return false;
    if (t.line !== card.evolvesFrom || t.stage !== card.stage - 1) return false;
    const sd = b.player;
    if (sd.turnNo <= 1) return false;
    if (targetInst.enterTurn === sd.turnNo) return false;
    return true;
  }

  function evolveBlockReason(b, handInst) {
    const sd = b.player; const card = defOf(handInst);
    if (sd.turnNo <= 1) return '첫 턴에는 진화할 수 없습니다';
    const targets = [sd.active].concat(sd.bench).filter(Boolean);
    const any = targets.some(t => { const d = defOf(t); return d.kind === 'monster' && d.line === card.evolvesFrom && d.stage === card.stage - 1; });
    if (!any) return '진화할 ' + prevStageName(card) + '이(가) 없습니다';
    const ready = targets.some(t => { const d = defOf(t); return d.kind === 'monster' && d.line === card.evolvesFrom && d.stage === card.stage - 1 && t.enterTurn !== sd.turnNo; });
    if (!ready) return '이번 턴에 내보낸 몬스터는 진화할 수 없습니다';
    return '';
  }

  function trainerCheck(b, handInst) {
    const def = defOf(handInst); const sd = b.player, ai = b.ai;
    if (def.trainer === 'supporter' && sd.flags.supporter) return { ok: false, reason: '이번 턴 서포터는 이미 1장 사용했습니다' };
    switch (def.id) {
      case 'researcher': return { ok: true };
      case 'potion': {
        const any = [sd.active].concat(sd.bench).filter(Boolean).some(x => x.dmg > 0);
        return any ? { ok: true, needsTarget: true } : { ok: false, reason: '회복이 필요한 몬스터가 없습니다' };
      }
      case 'scanner': {
        const anyBasic = sd.deck.some(d => { const dd = defOf(d); return dd.kind === 'monster' && dd.stage === 0; });
        return anyBasic ? { ok: true, needsPicker: true } : { ok: false, reason: '덱에 기본 몬스터가 없습니다' };
      }
      case 'speedboots': return { ok: true };
      case 'gale': return ai.bench.length ? { ok: true, needsTarget: true } : { ok: false, reason: '상대 벤치에 몬스터가 없습니다' };
      case 'redcard': return { ok: true };
    }
    return { ok: false, reason: '사용할 수 없습니다' };
  }

  function computeTargetable() {
    const b = battle, set = new Set(); if (!b) return set;
    const me = b.player, ai = b.ai;
    if (b.pending && b.pending.kind === 'promote') { me.bench.forEach(x => set.add(x.uid)); return set; }
    if (b.turnSide !== 'player' || b.busy || b.setup) return set;
    if (UI.orbSel) { [me.active].concat(me.bench).filter(Boolean).forEach(x => set.add(x.uid)); return set; }
    const tg = UI.target;
    if (tg) {
      const handInst = me.hand[tg.handIdx];
      if (tg.kind === 'evolve' && handInst) { [me.active].concat(me.bench).filter(Boolean).forEach(t => { if (validEvolveTarget(b, handInst, t)) set.add(t.uid); }); }
      else if (tg.kind === 'potion') { [me.active].concat(me.bench).filter(Boolean).forEach(t => { if (t.dmg > 0) set.add(t.uid); }); }
      else if (tg.kind === 'gale') { ai.bench.forEach(t => set.add(t.uid)); }
      else if (tg.kind === 'retreat') { me.bench.forEach(t => set.add(t.uid)); }
    }
    return set;
  }

  function onFieldTap(side, zone, uid) {
    const b = battle; if (!b || b.winner || b.setup) return;
    const sd = b[side]; if (!sd) return;
    let inst = null;
    if (zone === 'active') { if (sd.active && sd.active.uid === uid) inst = sd.active; }
    else inst = sd.bench.find(x => x.uid === uid);
    if (!inst) return;

    if (b.pending && b.pending.kind === 'promote') {
      if (side === 'player' && zone === 'bench') promotePlayer(uid);
      return;
    }
    if (b.turnSide !== 'player' || b.busy) return;

    if (UI.orbSel) {
      if (side !== 'player') { toast('내 몬스터에게만 에너지를 붙일 수 있습니다'); return; }
      const t = sd.orb; if (!t) return;
      inst.energy.push(t); sd.orb = null; sd.flags.attached = true;
      UI.orbSel = false;
      Sound.orb();
      logBoth(b, '나: ' + defOf(inst).name + '에게 ' + TYPES[t].ko + ' 에너지 부착');
      renderBattlePanel();
      energyArcFX(inst.uid, t);
      return;
    }
    const tg = UI.target;
    if (!tg) {
      if (side === 'player' && zone === 'active' && b.turnSide === 'player' && !b.busy && !b.pending) {
        UI.zoomActive = !UI.zoomActive;
        Sound.tap();
        renderBattlePanel();
      }
      return;
    }
    if (tg.kind === 'evolve' && side === 'player') {
      const handInst = b.player.hand[tg.handIdx];
      if (!handInst || !validEvolveTarget(b, handInst, inst)) { toast('이 몬스터는 지금 진화할 수 없습니다'); return; }
      completeEvolve(tg.handIdx, inst);
    } else if (tg.kind === 'potion' && side === 'player') {
      if (inst.dmg <= 0) { toast('회복이 필요한 몬스터가 아닙니다'); return; }
      completePotion(tg.handIdx, inst);
    } else if (tg.kind === 'gale' && side === 'ai' && zone === 'bench') {
      completeGale(tg.handIdx, inst);
    } else if (tg.kind === 'retreat' && side === 'player' && zone === 'bench') {
      completeRetreat(inst);
    }
  }

  function evolveInst(sd, handIdx, targetInst) {
    const handInst = sd.hand.splice(handIdx, 1)[0];
    const newInst = makeInst(handInst.cid);
    newInst.energy = targetInst.energy.slice();
    newInst.dmg = targetInst.dmg;
    newInst.enterTurn = sd.turnNo;
    newInst.evolved = true;
    if (sd.active === targetInst) sd.active = newInst;
    else { const i = sd.bench.indexOf(targetInst); if (i >= 0) sd.bench[i] = newInst; }
    sd.discard.push(targetInst);
    return newInst;
  }

  function completeEvolve(handIdx, targetInst) {
    const b = battle, sd = b.player;
    const handInst = sd.hand[handIdx]; if (!handInst) return;
    const prevName = defOf(targetInst).name;
    const newInst = evolveInst(sd, handIdx, targetInst);
    UI.target = null;
    Sound.evolve();
    logBoth(b, '나: ' + prevName + ' → ' + defOf(newInst).name + ' 진화!');
    renderBattlePanel();
    flashEvolve();
  }

  function completePotion(handIdx, targetInst) {
    const b = battle, sd = b.player;
    const card = sd.hand[handIdx]; if (!card) return;
    sd.hand.splice(handIdx, 1); sd.discard.push(card);
    targetInst.dmg = Math.max(0, targetInst.dmg - 20);
    UI.target = null;
    Sound.heal();
    logBoth(b, '나: 상처약으로 ' + defOf(targetInst).name + ' HP 20 회복');
    renderBattlePanel();
  }

  function onRetreat() {
    const b = battle; if (!b || b.winner || b.setup) return;
    if (b.turnSide !== 'player' || b.busy || b.pending) return;
    UI.zoomActive = false;
    const sd = b.player; if (!sd.active) return;
    if (sd.flags.retreated) { toast('이번 턴에는 이미 후퇴했습니다'); return; }
    if (!sd.bench.length) { toast('교체할 벤치 몬스터가 없습니다'); return; }
    const cost = retreatCost(sd);
    if (sd.active.energy.length < cost) { toast('후퇴 에너지가 부족합니다 (필요 ' + cost + ')'); return; }
    UI.orbSel = false;
    UI.target = (UI.target && UI.target.kind === 'retreat') ? null : { kind: 'retreat' };
    Sound.tap();
    renderBattlePanel();
  }

  function completeRetreat(benchInst) {
    const b = battle, sd = b.player;
    const cost = retreatCost(sd);
    if (sd.flags.retreated || !sd.active || sd.active.energy.length < cost) return;
    sd.active.energy.splice(sd.active.energy.length - cost, cost);
    const oldActive = sd.active;
    const i = sd.bench.indexOf(benchInst); if (i < 0) return;
    sd.bench.splice(i, 1); sd.bench.push(oldActive); sd.active = benchInst;
    sd.flags.retreated = true;
    UI.target = null;
    Sound.tap();
    logBoth(b, '나: ' + defOf(oldActive).name + ' 후퇴 → ' + defOf(benchInst).name + ' 전진');
    renderBattlePanel();
  }

  function doRetreat(sd, benchInst) {
    const cost = Math.max(0, defOf(sd.active).retreat - sd.flags.retreatDiscount);
    if (sd.flags.retreated || !sd.active || sd.active.energy.length < cost) return false;
    const i = sd.bench.indexOf(benchInst); if (i < 0) return false;
    sd.active.energy.splice(sd.active.energy.length - cost, cost);
    const old = sd.active;
    sd.bench.splice(i, 1); sd.bench.push(old); sd.active = benchInst;
    sd.flags.retreated = true;
    return true;
  }

  function canPlayerAttack(idx) {
    const b = battle; if (!b || b.winner || b.setup || b.busy || b.pending) return false;
    if (b.turnSide !== 'player') return false;
    const sd = b.player; if (!sd.active || !b.ai.active) return false;
    if (sd.turnNo === 1 && b.playerFirst) return false;
    if (sd.flags.attacked) return false;
    const atk = defOf(sd.active).attacks[idx]; if (!atk) return false;
    return sd.active.energy.length >= atk.cost;
  }

  function fieldEl(side, uid) {
    return document.querySelector('#batStage .fcard[data-side="' + side + '"][data-uid="' + uid + '"]');
  }

  function syncFieldCard(el, inst) {
    const def = defOf(inst);
    const rem = Math.max(0, def.hp - inst.dmg);
    const pct = Math.max(0, Math.round(rem / def.hp * 100));
    const hpCls = pct <= 30 ? 'low' : pct <= 60 ? 'warn' : '';
    const hp = el.querySelector('.fc-hp'); if (hp) { hp.textContent = rem; hp.className = 'fc-hp ' + hpCls; }
    const bar = el.querySelector('.fc-hpbar i'); if (bar) { bar.style.width = pct + '%'; bar.className = hpCls; }
  }

  function spawnDmgPop(el, dmg, weak) {
    const stage = document.getElementById('batStage'); if (!stage) return;
    const r = el.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    if (!r.width) return;
    const d = document.createElement('div'); d.className = 'dmg-pop';
    d.style.left = (r.left - sr.left + r.width / 2) + 'px';
    d.style.top = (r.top - sr.top + r.height * 0.45) + 'px';
    d.innerHTML = '<b>-' + dmg + '</b>' + (weak ? '<span>약점 +20!</span>' : '');
    stage.appendChild(d);
    setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 1000);
  }

  function flashEvolve() {
    const stage = document.getElementById('batStage'); if (!stage) return;
    const f = document.createElement('div'); f.className = 'evo-flash';
    stage.appendChild(f);
    setTimeout(() => { if (f.parentNode) f.parentNode.removeChild(f); }, 640);
  }

  function energyArcFX(uid, type) {
    const stage = document.getElementById('batStage'); if (!stage) return;
    const orbEl = document.getElementById('energyOrb');
    const cardEl = fieldEl('player', uid);
    if (!orbEl || !cardEl) return;
    const sr = stage.getBoundingClientRect(), or = orbEl.getBoundingClientRect(), cr = cardEl.getBoundingClientRect();
    if (!sr.width || !or.width || !cr.width) return;
    const x0 = or.left - sr.left + or.width / 2, y0 = or.top - sr.top + or.height / 2;
    const x1 = cr.left - sr.left + cr.width / 2, y1 = cr.top - sr.top + cr.height / 2;
    const dx = x1 - x0, dy = y1 - y0;
    const c = TCOL[type] || ['#ffd166', '#fff6cf', 'rgba(255,220,120,.6)'];
    const el = document.createElement('i');
    el.className = 'orb-fly';
    el.style.left = x0 + 'px'; el.style.top = y0 + 'px';
    el.style.background = 'radial-gradient(circle at 34% 28%, #fff 0%, ' + c[1] + ' 30%, ' + c[0] + ' 70%, rgba(0,0,0,.4) 100%)';
    el.style.boxShadow = '0 0 18px ' + c[0] + ', 0 0 34px ' + c[2];
    stage.appendChild(el);
    const done = () => { if (el.parentNode) el.parentNode.removeChild(el); };
    try {
      const anim = el.animate([
        { transform: 'translate(-50%,-50%) scale(1)', offset: 0 },
        { transform: 'translate(calc(-50% + ' + (dx * 0.45).toFixed(1) + 'px), calc(-50% + ' + (dy * 0.45 - 64).toFixed(1) + 'px)) scale(1.18)', offset: 0.5 },
        { transform: 'translate(calc(-50% + ' + dx.toFixed(1) + 'px), calc(-50% + ' + dy.toFixed(1) + 'px)) scale(.5)', opacity: 0.15, offset: 1 }
      ], { duration: 470, easing: 'cubic-bezier(.3,.1,.3,1)' });
      anim.onfinish = done;
      setTimeout(done, 720);
    } catch (e) { done(); }
  }

  function gemFlyFX(fromEl, side, pts) {
    const stage = document.getElementById('batStage'); if (!stage || !fromEl) return;
    const sr = stage.getBoundingClientRect(), fr = fromEl.getBoundingClientRect();
    if (!sr.width || !fr.width) return;
    const targetId = side === 'player' ? 'pipsPlayer' : 'pipsAi';
    const target = document.getElementById(targetId);
    const x0 = fr.left - sr.left + fr.width / 2, y0 = fr.top - sr.top + fr.height / 2;
    const tr = target ? target.getBoundingClientRect() : null;
    const x1 = (tr && tr.width) ? (tr.left - sr.left + tr.width / 2) : sr.width / 2;
    const y1 = (tr && tr.height) ? (tr.top - sr.top + tr.height / 2) : 24;
    const dx = x1 - x0, dy = y1 - y0;
    for (let i = 0; i < pts; i++) {
      const el = document.createElement('i');
      el.className = 'gem-fly';
      el.style.left = x0 + 'px'; el.style.top = y0 + 'px';
      stage.appendChild(el);
      const done = () => { if (el.parentNode) el.parentNode.removeChild(el); };
      try {
        const anim = el.animate([
          { transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)', opacity: 0, offset: 0 },
          { transform: 'translate(calc(-50% + ' + (dx * 0.3).toFixed(1) + 'px), calc(-50% + ' + (dy * 0.3 - 44).toFixed(1) + 'px)) scale(1.3) rotate(90deg)', opacity: 1, offset: 0.35 },
          { transform: 'translate(calc(-50% + ' + dx.toFixed(1) + 'px), calc(-50% + ' + dy.toFixed(1) + 'px)) scale(.7) rotate(180deg)', opacity: 0.35, offset: 1 }
        ], { duration: 620, delay: i * 110, easing: 'cubic-bezier(.3,.2,.4,1)' });
        anim.onfinish = done;
        setTimeout(done, 1050 + i * 110);
      } catch (e) { done(); }
    }
    setTimeout(() => {
      const pp = document.getElementById(targetId);
      if (!pp) return;
      pp.classList.add('pip-flash');
      setTimeout(() => { if (pp) pp.classList.remove('pip-flash'); }, 620);
    }, 560);
  }

  async function playerAttack(idx) {
    const b = battle; if (!b) return;
    if (!canPlayerAttack(idx)) {
      const sd = b.player;
      if (sd.turnNo === 1 && b.playerFirst) toast('선공 첫 턴에는 공격할 수 없습니다');
      else if (sd.flags.attacked) toast('이번 턴에는 이미 공격했습니다');
      else if (sd.active && sd.active.energy.length < (defOf(sd.active).attacks[idx] || { cost: 0 }).cost) toast('에너지가 부족합니다');
      return;
    }
    b.busy = true; UI.orbSel = false; UI.target = null; UI.zoomActive = false;
    const sd = b.player;
    const atk = defOf(sd.active).attacks[idx];
    sd.flags.attacked = true;
    renderBattlePanel();
    await performAttack('player', atk);
    if (!alive(b)) return;
    await sleep(330); if (!alive(b)) return;
    startTurn('ai');
  }

  async function performAttack(side, atk) {
    const b = battle; if (!b || b.winner) return;
    const foeSide = side === 'player' ? 'ai' : 'player';
    const sd = b[side], fd = b[foeSide];
    const att = sd.active, dfd = fd.active;
    if (!att || !dfd) return;
    const aDef = defOf(att), dDef = defOf(dfd);
    const weak = dDef.weak.indexOf(aDef.type) >= 0;
    const dmg = atk.dmg + (weak ? 20 : 0);
    logBoth(b, (side === 'player' ? '나' : sd.name) + ': ' + aDef.name + '의 ' + atk.name + '! ' + dmg + ' 데미지' + (weak ? ' (약점 +20)' : ''));
    Sound.attack();
    const attEl = fieldEl(side, att.uid);
    const defEl = fieldEl(foeSide, dfd.uid);
    if (attEl) attEl.classList.add(side === 'player' ? 'lunge-up' : 'lunge-down');
    await sleep(270);
    if (!alive(b)) return;
    if (attEl) attEl.classList.remove('lunge-up', 'lunge-down');
    dfd.dmg = Math.min(dDef.hp, dfd.dmg + dmg);
    if (defEl) {
      defEl.classList.add('hit-shake');
      syncFieldCard(defEl, dfd);
      spawnDmgPop(defEl, dmg, weak);
      const stage = document.getElementById('batStage');
      if (stage) { stage.classList.remove('shake', 'flash'); void stage.offsetWidth; stage.classList.add('shake', 'flash'); }
      Sound.hit();
    }
    await sleep(540);
    if (!alive(b)) return;
    if (dfd.dmg >= dDef.hp) {
      const pts = dDef.ex ? 2 : 1;
      b.points[side] = Math.min(3, b.points[side] + pts);
      logBoth(b, 'KO! ' + dDef.name + ' 기절 → ' + (side === 'player' ? '나' : sd.name) + ' ' + pts + '포인트');
      Sound.ko();
      if (defEl) defEl.classList.add('ko');
      gemFlyFX(defEl, side, pts);
      const stage = document.getElementById('batStage');
      if (stage) {
        const kb = document.createElement('div'); kb.className = 'ko-banner';
        kb.innerHTML = 'KO!<small>+' + pts + ' 포인트</small>';
        stage.appendChild(kb);
      }
      await sleep(840);
      if (!alive(b)) return;
      fd.discard.push(dfd); fd.active = null;
      if (b.points[side] >= 3 || fd.bench.length === 0) { finishBattle(side); return; }
      if (fd.isAI) {
        renderBattlePanel();
        await sleep(420); if (!alive(b)) return;
        const pick = chooseAiPromote(fd);
        if (pick) {
          const i = fd.bench.indexOf(pick); fd.bench.splice(i, 1); fd.active = pick;
          logBoth(b, fd.name + ': ' + defOf(pick).name + '을(를) 내보냈다');
          Sound.tap();
        }
        renderBattlePanel();
      } else {
        b.pending = { kind: 'promote' };
        b.busy = false;
        renderBattlePanel();
        toast('벤치 몬스터를 배틀필드로 내보내세요');
      }
    } else {
      renderBattlePanel();
    }
  }

  function promotePlayer(uid) {
    const b = battle; if (!b || !b.pending || b.pending.kind !== 'promote') return;
    const sd = b.player; const i = sd.bench.findIndex(x => x.uid === uid); if (i < 0) return;
    const inst = sd.bench.splice(i, 1)[0]; sd.active = inst;
    b.pending = null;
    logBoth(b, '나: ' + defOf(inst).name + '을(를) 배틀필드로');
    Sound.tap(); renderBattlePanel();
    startTurn('player');
  }

  function finishBattle(winnerSide) {
    const b = battle; if (!b || b.winner) return;
    b.winner = winnerSide; b.busy = true; b.pending = null;
    logBoth(b, winnerSide === 'player' ? '배틀 승리!' : '배틀 패배...');
    renderBattlePanel();
    if (winnerSide === 'player') Sound.win(); else Sound.lose();
    setTimeout(() => { if (battle === b) applyBattleResult(b); }, 680);
  }

  function applyBattleResult(b) {
    if (b.resultApplied) return;
    b.resultApplied = true;
    const st = S.stats, eco = S.economy;
    st.battles = (st.battles || 0) + 1;
    const win = b.winner === 'player';
    const rewards = { xp: 0, glass: 0, gems: 0 };
    const tier = TIERS.find(t => t.id === b.tier);
    if (win) {
      st.wins = (st.wins || 0) + 1; st.streak = (st.streak || 0) + 1; st.best = Math.max(st.best || 0, st.streak);
      rewards.xp = tier ? tier.xp : 10;
      rewards.glass = 2;
      rewards.gems = 10 + (st.streak >= 3 ? 5 : 0);
    } else {
      st.losses = (st.losses || 0) + 1; st.streak = 0;
      if (!b.forfeited) { rewards.xp = 5; rewards.glass = 1; }
    }
    st.xp = (st.xp || 0) + rewards.xp;
    eco.gems += rewards.gems; eco.hourglasses += rewards.glass;
    saveStats(); saveEconomy();
    showResultOverlay(b, rewards, win, tier);
  }

  function showResultOverlay(b, rewards, win, tier) {
    closeOverlay('resultOverlay');
    const html = '<div class="result-wrap" id="resultOverlay" data-result="' + (win ? 'win' : 'lose') + '">' +
      '<div class="result-card ' + (win ? 'win' : 'lose') + '">' +
      '<div class="res-kicker">' + (win ? 'VICTORY' : 'DEFEAT') + '</div>' +
      '<div class="res-title">' + (win ? '승리!' : '패배') + '</div>' +
      '<div class="res-sub">' + (win ? (tier ? tier.name : '상대') + '을(를) 쓰러뜨렸다!' : (b.forfeited ? '배틀을 포기했다.' : (tier ? tier.name : '상대') + '에게 아쉽게 졌다.')) + '</div>' +
      '<div class="res-pips"><span class="side-p">나 ' + pipsHTML(b.points.player) + '</span><span>VS</span><span class="side-p">' + pipsHTML(b.points.ai) + ' 상대</span></div>' +
      '<div class="res-rewards">' +
      (rewards.xp ? '<div class="res-row"><span>경험치</span><b>+' + rewards.xp + ' XP</b></div>' : '') +
      (rewards.glass ? '<div class="res-row"><span>팩 모래시계</span><b>+' + rewards.glass + '</b></div>' : '') +
      (rewards.gems ? '<div class="res-row"><span>젬</span><b>+' + rewards.gems + '</b></div>' : '') +
      ((!rewards.xp && !rewards.glass && !rewards.gems) ? '<div class="res-row"><span>보상 없음</span><b>—</b></div>' : '') +
      '</div>' +
      (win ? '<div class="res-streak">연승 ' + S.stats.streak + (S.stats.streak >= 3 ? ' · 연승 보너스 +5 젬' : '') + '</div>' : '') +
      '<button type="button" class="gold-btn" data-act="result-ok">확인</button>' +
      '</div></div>';
    addOverlay('resultOverlayHost', html);
  }

  /* ---- AI ---- */
  function pickBestBasicIdx(hand) {
    let best = -1, bestScore = -1;
    hand.forEach((h, i) => {
      const d = CARDS[h.cid];
      if (d.kind !== 'monster' || d.stage !== 0) return;
      const sc = d.hp + d.rarity;
      if (sc > bestScore) { bestScore = sc; best = i; }
    });
    return best;
  }

  function findEvolveMoves(sd) {
    const moves = [];
    if (sd.turnNo <= 1) return moves;
    const targets = [sd.active].concat(sd.bench).filter(Boolean);
    sd.hand.forEach((h, hi) => {
      const d = CARDS[h.cid];
      if (d.kind !== 'monster' || !d.stage) return;
      targets.forEach(t => {
        const td = CARDS[t.cid];
        if (td.kind === 'monster' && td.line === d.evolvesFrom && td.stage === d.stage - 1 && t.enterTurn !== sd.turnNo) {
          moves.push({ handIdx: hi, target: t });
        }
      });
    });
    return moves;
  }

  function bestAttackIdx(inst, foe) {
    if (!inst || !foe.active) return -1;
    const def = defOf(inst), target = foe.active;
    if (!def.attacks) return -1;
    const tDef = defOf(target);
    let best = -1, bestScore = -1;
    def.attacks.forEach((a, i) => {
      if (inst.energy.length < a.cost) return;
      const dmg = a.dmg + (tDef.weak.indexOf(def.type) >= 0 ? 20 : 0);
      const ko = dmg >= (tDef.hp - target.dmg);
      const score = (ko ? 1000 : 0) + dmg;
      if (score > bestScore) { bestScore = score; best = i; }
    });
    return best;
  }

  function chooseAiPromote(sd) {
    if (!sd.bench.length) return null;
    const arr = sd.bench.slice();
    arr.sort((a, c) => {
      const ra = defOf(a).hp - a.dmg + a.energy.length * 6 + (defOf(a).ex ? 8 : 0);
      const rc = defOf(c).hp - c.dmg + c.energy.length * 6 + (defOf(c).ex ? 8 : 0);
      return rc - ra;
    });
    return arr[0];
  }

  async function aiUseTrainerCard(b, handIdx, mode) {
    const sd = b.ai;
    const inst = sd.hand[handIdx]; if (!inst) return;
    const d = defOf(inst);
    if (mode === 'researcher') {
      sd.hand.splice(handIdx, 1); sd.discard.push(inst); sd.flags.supporter = true;
      drawCards(sd, 2);
      logBoth(b, sd.name + ': 연구원의 메모 (2장 드로우)');
    } else if (mode === 'scanner') {
      const bi = sd.deck.findIndex(x => { const dd = defOf(x); return dd.kind === 'monster' && dd.stage === 0; });
      if (bi < 0) return;
      sd.hand.splice(handIdx, 1); sd.discard.push(inst);
      const got = sd.deck.splice(bi, 1)[0]; sd.hand.push(got); shuffle(sd.deck);
      logBoth(b, sd.name + ': 몬스터 스캐너 → ' + defOf(got).name);
    }
    Sound.tap(); renderBattlePanel(); await sleep(460);
  }

  async function aiTurn(b) {
    if (!alive(b)) return;
    const sd = b.ai, foe = b.player, level = b.aiLevel;
    b.busy = true;
    renderBattlePanel();
    await sleep(580); if (!alive(b)) return;

    /* 1. attach energy orb */
    if (sd.orb) {
      let target = sd.active;
      if (target && level !== 'basic') {
        const canAfter = defOf(target).attacks.some(a => a.cost <= target.energy.length + 1);
        if (!canAfter) {
          const alt = sd.bench.find(m => defOf(m).attacks.some(a => a.cost <= m.energy.length + 1));
          if (alt) target = alt;
        }
      }
      if (!target) target = sd.bench[0];
      if (target) {
        const t = sd.orb; target.energy.push(t); sd.orb = null; sd.flags.attached = true;
        logBoth(b, sd.name + ': ' + defOf(target).name + '에게 ' + TYPES[t].ko + ' 에너지 부착');
        renderBattlePanel(); await sleep(440); if (!alive(b)) return;
      }
    }

    /* 2. draw / search trainers */
    if (level !== 'basic') {
      const rIdx = sd.hand.findIndex(h => h.cid === 'researcher');
      if (rIdx >= 0 && !sd.flags.supporter && sd.hand.length <= 8) { await aiUseTrainerCard(b, rIdx, 'researcher'); if (!alive(b)) return; }
      const sIdx = sd.hand.findIndex(h => h.cid === 'scanner');
      const hasBasicInDeck = sd.deck.some(x => { const dd = defOf(x); return dd.kind === 'monster' && dd.stage === 0; });
      if (sIdx >= 0 && hasBasicInDeck && sd.bench.length < 3) { await aiUseTrainerCard(b, sIdx, 'scanner'); if (!alive(b)) return; }
    }

    /* 3. play basics to bench */
    let guard = 0;
    while (sd.bench.length < 3 && guard++ < 5) {
      const idx = pickBestBasicIdx(sd.hand); if (idx < 0) break;
      const inst = sd.hand.splice(idx, 1)[0]; inst.enterTurn = sd.turnNo; sd.bench.push(inst);
      logBoth(b, sd.name + ': ' + defOf(inst).name + ' 벤치 배치');
      Sound.tap(); renderBattlePanel(); await sleep(420); if (!alive(b)) return;
    }

    /* 4. evolve */
    if (sd.turnNo > 1) {
      let eg = 0;
      while (eg++ < 4) {
        const moves = findEvolveMoves(sd); if (!moves.length) break;
        moves.sort((x, y) => (y.target === sd.active ? 1 : 0) - (x.target === sd.active ? 1 : 0));
        const m = moves[0];
        const prevName = defOf(m.target).name;
        const newInst = evolveInst(sd, m.handIdx, m.target);
        logBoth(b, sd.name + ': ' + prevName + ' → ' + defOf(newInst).name + ' 진화!');
        Sound.evolve(); renderBattlePanel(); flashEvolve(); await sleep(580); if (!alive(b)) return;
      }
    }

    /* 5. potion */
    const pIdx = sd.hand.findIndex(h => h.cid === 'potion');
    if (pIdx >= 0) {
      const dmgd = [sd.active].concat(sd.bench).filter(Boolean).filter(x => x.dmg > 0).sort((a, c) => c.dmg - a.dmg);
      if (dmgd.length) {
        const tgt = dmgd[0];
        const card = sd.hand.splice(pIdx, 1)[0]; sd.discard.push(card);
        tgt.dmg = Math.max(0, tgt.dmg - 20);
        logBoth(b, sd.name + ': 상처약으로 ' + defOf(tgt).name + ' 회복');
        Sound.heal(); renderBattlePanel(); await sleep(440); if (!alive(b)) return;
      }
    }

    /* 6. boss-only tricks: red card / gale */
    if (level === 'boss') {
      const rcIdx = sd.hand.findIndex(h => h.cid === 'redcard');
      if (rcIdx >= 0 && foe.hand.length >= 4) {
        const card = sd.hand.splice(rcIdx, 1)[0]; sd.discard.push(card);
        const n = foe.hand.length; foe.hand.forEach(h => foe.deck.push(h)); foe.hand = []; shuffle(foe.deck); drawCards(foe, 3);
        logBoth(b, sd.name + ': 레드 카드! 내 손패 ' + n + '장을 덱으로 되돌리고 3장 드로우');
        Sound.tap(); renderBattlePanel(); await sleep(460); if (!alive(b)) return;
      }
      const gIdx = sd.hand.findIndex(h => h.cid === 'gale');
      if (gIdx >= 0 && !sd.flags.supporter && foe.bench.length) {
        const best = foe.bench.slice().sort((x, y) => (defOf(x).hp - x.dmg) - (defOf(y).hp - y.dmg))[0];
        const curRem = foe.active ? (defOf(foe.active).hp - foe.active.dmg) : 9999;
        if (best && (defOf(best).hp - best.dmg) < curRem) {
          const card = sd.hand.splice(gIdx, 1)[0]; sd.discard.push(card); sd.flags.supporter = true;
          const i = foe.bench.indexOf(best); foe.bench.splice(i, 1);
          const old = foe.active; foe.active = best; if (old) foe.bench.push(old);
          logBoth(b, sd.name + ': 돌풍 호출! ' + defOf(best).name + '을(를) 강제 교체');
          Sound.tap(); renderBattlePanel(); await sleep(500); if (!alive(b)) return;
        }
      }
    }

    /* 7. retreat if active cannot attack but a bench monster can */
    if (level !== 'basic' && sd.active && !sd.flags.retreated && sd.bench.length && bestAttackIdx(sd.active, foe) < 0) {
      const cost = Math.max(0, defOf(sd.active).retreat - sd.flags.retreatDiscount);
      if (sd.active.energy.length >= cost) {
        for (let i = 0; i < sd.bench.length; i++) {
          const bm = sd.bench[i];
          if (bestAttackIdx(bm, foe) >= 0) {
            const oldName = defOf(sd.active).name;
            if (doRetreat(sd, bm)) {
              logBoth(b, sd.name + ': ' + oldName + ' 후퇴 → ' + defOf(bm).name + ' 전진');
              Sound.tap(); renderBattlePanel(); await sleep(500); if (!alive(b)) return;
            }
            break;
          }
        }
      }
    }

    /* 8. attack */
    if (sd.active && foe.active) {
      const ai = bestAttackIdx(sd.active, foe);
      if (ai >= 0) {
        const atk = defOf(sd.active).attacks[ai];
        sd.flags.attacked = true;
        await performAttack('ai', atk);
        if (!alive(b)) return;
        if (b.pending) { b.busy = false; renderBattlePanel(); return; }
        await sleep(340); if (!alive(b)) return;
        startTurn('player'); return;
      }
    }
    await sleep(380); if (!alive(b)) return;
    startTurn('player');
  }

  /* ---------------------------------------------------------
     BATTLE — rendering
     --------------------------------------------------------- */
  function battleLobbyHTML() {
    const deck = currentDeck(); const st = S.stats;
    const tiers = TIERS.map(t => {
      const types = t.energy.map(ty => '<span class="chip t-' + ty + '">' + SVG[ty] + TYPES[ty].ko + '</span>').join('');
      return '<button type="button" class="tier-card" data-act="tier-start" data-tier="' + t.id + '" style="--tg:' + t.glow + '">' +
        '<div class="tc-emblem">' + t.emblem + '</div>' +
        '<div class="tc-body"><div class="tc-name">' + t.name + '</div><div class="tc-desc">' + t.desc + '</div>' +
        '<div class="tc-meta">' + types + '<span class="chip">승리 +' + t.xp + ' XP</span></div></div>' +
        '<div class="tc-go">도전</div></button>';
    }).join('');
    return '<div class="lobby">' +
      '<div class="decks-head"><div><h2 class="sec-title">배틀</h2><div class="sec-sub">20장 덱 · 에너지 존 · 3포인트 선취 승리</div></div></div>' +
      '<div class="lobby-rec">' +
      '<span class="rec-pill">전적 <b>' + st.wins + '승 ' + st.losses + '패</b></span>' +
      '<span class="rec-pill">연승 <b>' + st.streak + '</b></span>' +
      '<span class="rec-pill">최고 연승 <b>' + st.best + '</b></span>' +
      '<span class="rec-pill">XP <b>' + st.xp + '</b></span>' +
      '</div>' +
      '<div class="mydeck-pick"><div class="mdp-info"><div class="mdp-label">배틀 덱</div>' +
      '<div class="mdp-name">' + esc(deck.name) + '</div>' +
      '<div class="mdp-chips">' + deck.energy.map(ty => '<span class="chip t-' + ty + '">' + SVG[ty] + TYPES[ty].ko + '</span>').join('') + '<span class="chip">' + deck.cards.length + '장</span></div>' +
      '</div><button type="button" class="mdp-btn" data-act="battle-deck-pick">변경</button></div>' +
      '<div class="tier-list">' + tiers + '</div>' +
      '<div class="rules-card">' +
      '<div>' + orb('fire') + '<span>매 턴 <b>에너지 1개</b> 생성</span></div>' +
      '<div><span>기본 KO <b>+1점</b> · ex <b>+2점</b></span></div>' +
      '<div><span>약점 공격 시 <b>+20 데미지</b></span></div>' +
      '<div><span>선공 첫 턴은 <b>공격 불가</b></span></div>' +
      '</div></div>';
  }

  function hintInfo(b) {
    if (b.setup) return { text: '스타팅 몬스터를 선택하세요' };
    if (b.winner) return { text: b.winner === 'player' ? '승리!' : '배틀 종료' };
    if (b.pending && b.pending.kind === 'promote') return { text: '벤치 몬스터를 탭해 배틀필드로 내보내세요' };
    if (b.turnSide === 'ai') return { idle: '상대가 생각 중…' };
    if (b.busy) return { idle: '공격 중…' };
    if (UI.target) {
      const map = { evolve: '진화할 몬스터를 선택하세요', potion: '회복할 몬스터를 선택하세요', gale: '끌어낼 상대 벤치 몬스터를 선택하세요', retreat: '교체할 벤치 몬스터를 선택하세요' };
      return { text: map[UI.target.kind] || '대상을 선택하세요', cancel: true };
    }
    if (UI.orbSel) return { text: '에너지를 붙일 몬스터를 선택하세요', cancel: true };
    const me = b.player;
    if (me.turnNo === 1 && b.playerFirst && !me.flags.attacked) return { idle: '선공 첫 턴 · 공격 불가<br>에너지는 다음 턴부터' };
    if (me.orb) return { idle: '에너지 존의 오브를 탭하세요' };
    if (me.flags.attacked) return { idle: '공격 완료 · 턴을 종료하세요' };
    return { idle: '몬스터를 내거나 진화하고 공격하세요' };
  }

  function pileHTML(kind, n) {
    return '<div class="pile pile-' + kind + '"><i class="pile-back"></i><b>' + n + '</b></div>';
  }

  function oppHandHTML(n) {
    const show = Math.min(n, 8);
    const mid = (show - 1) / 2;
    let h = '';
    for (let i = 0; i < show; i++) h += '<i class="back-mini" style="--rot:' + ((i - mid) * 5).toFixed(1) + 'deg"></i>';
    if (n > show) h += '<span class="back-more">+' + (n - show) + '</span>';
    if (!n) h = '<span class="back-none"></span>';
    return h;
  }

  function atkButtonsHTML(b) {
    const me = b.player;
    if (!me.active) return '<div class="atk-none">배틀필드에 몬스터가 없습니다</div>';
    const actDef = defOf(me.active);
    return actDef.attacks.map((a, i) => {
      const ok = canPlayerAttack(i);
      const cost = orbs(a.cost, actDef.type, Math.min(me.active.energy.length, a.cost));
      return '<button type="button" class="atk-btn ' + (ok ? 'can' : '') + '" data-act="attack" data-atk="' + i + '" ' + (ok ? '' : 'disabled') + '>' +
        '<span class="atk-cost">' + cost + '</span><span class="atk-name">' + esc(a.name) + '</span><span class="atk-dmg">' + a.dmg + '</span></button>';
    }).join('');
  }

  function retreatButtonHTML(b) {
    const me = b.player;
    const canAct = b.turnSide === 'player' && !b.winner && !b.busy && !b.pending && !b.setup;
    const rcost = me.active ? retreatCost(me) : 0;
    const canRetreat = canAct && me.active && me.bench.length > 0 && !me.flags.retreated && me.active.energy.length >= rcost;
    return '<button type="button" class="retreat-btn ' + (canRetreat ? 'can' : '') + '" data-act="retreat" ' + (canRetreat ? '' : 'disabled') + '>' +
      '<span class="rb-t">후퇴' + (rcost === 0 ? ' 0' : '') + '</span>' +
      '<span class="rb-c">' + (rcost > 0 ? new Array(Math.min(rcost, 4)).fill('<i class="orb ret"></i>').join('') : '') + (rcost > 4 ? '<span style="font-size:9px">+' + (rcost - 4) + '</span>' : '') + '</span></button>';
  }

  function activeZoomHTML(b) {
    const me = b.player, ai = b.ai;
    if (!me.active) return '';
    const def = defOf(me.active);
    const weakTxt = def.weak && def.weak.length ? def.weak.map(w => TYPES[w].ko + ' +20').join(' · ') : '없음';
    const exploit = !!(ai.active && defOf(ai.active).weak.indexOf(def.type) >= 0);
    return '<div class="pocket-zoom" id="activeZoom" data-act="zoom-close">' +
      '<div class="zoom-inner" data-act="noop">' +
      '<div class="zoom-card">' + renderFullCard(def) + '</div>' +
      '<div class="zoom-meta"><span class="zoom-weak">약점 ' + weakTxt + '</span>' + (exploit ? '<span class="zoom-adv">상대 약점 공격!</span>' : '') + '</div>' +
      '<div class="zoom-controls">' + atkButtonsHTML(b) + retreatButtonHTML(b) + '</div>' +
      '<button type="button" class="zoom-close-btn" data-act="zoom-close">닫기</button>' +
      '</div></div>';
  }

  function battleViewHTML(b) {
    const me = b.player, ai = b.ai;
    const tier = TIERS.find(t => t.id === b.tier) || { name: '' };
    const canAct = b.turnSide === 'player' && !b.winner && !b.busy && !b.pending && !b.setup;
    const tset = computeTargetable();
    const extraCls = (inst) => tset.has(inst.uid) ? 'targetable tappable' : '';

    const emptySlot = '<div class="slot-empty"><span>빈 슬롯</span></div>';
    const aiBench = [];
    for (let i = 0; i < 3; i++) aiBench.push(ai.bench[i] ? fcHTML(ai.bench[i], 'mini', 'ai', 'bench', extraCls(ai.bench[i])) : emptySlot);
    const aiActive = ai.active ? fcHTML(ai.active, 'mid', 'ai', 'active', extraCls(ai.active)) : '<div class="slot-empty mid"><span>없음</span></div>';

    const myBench = [];
    for (let i = 0; i < 3; i++) myBench.push(me.bench[i] ? fcHTML(me.bench[i], 'mini', 'player', 'bench', extraCls(me.bench[i])) : emptySlot);
    const myActive = me.active ? fcHTML(me.active, 'mid', 'player', 'active', extraCls(me.active)) : '<div class="slot-empty mid"><span>없음</span></div>';

    const orbType = me.orb;
    const zoom = !!(UI.zoomActive && me.active && !b.winner && !b.setup);
    let ezCls = 'energy-zone ' + (orbType ? 'ready' : 'empty') + (UI.orbSel ? ' selected' : '');
    let ezStyle = '';
    if (orbType) { const c = TCOL[orbType]; ezStyle = ' style="--orb1:' + c[0] + ';--orb2:' + c[1] + ';--orbglow:' + c[2] + '"'; }
    const ezLabel = orbType ? (UI.orbSel ? '선택됨' : '에너지') : (me.turnNo === 1 && b.playerFirst ? '없음' : '사용됨');
    const nextType = (me.energyZone && me.energyZone.length) ? me.energyZone[me.altIdx % me.energyZone.length] : null;

    const h = hintInfo(b);
    let centerHTML;
    if (h.cancel) centerHTML = '<button type="button" class="hint-cancel" data-act="cancel-target">' + h.text + '<br><small>탭해서 취소</small></button>';
    else if (h.text) centerHTML = '<div class="bat-hint">' + h.text + '</div>';
    else centerHTML = '<div class="idle-hint">' + h.idle + '</div>';

    let pill;
    if (b.winner) pill = '<div class="turn-pill over">배틀 종료</div>';
    else if (b.turnSide === 'ai') pill = '<div class="turn-pill foe">상대 턴</div>';
    else pill = '<div class="turn-pill me">내 턴</div>';

    const handHTML = me.hand.length ? me.hand.map((inst, i) => handCardHTML(inst, i, me.hand.length)).join('') : '<span class="hand-empty">손패가 비었습니다</span>';

    const logItems = b.log.slice(0, 16).map(l => '<li>' + esc(l) + '</li>').join('') || '<li>배틀이 시작되었습니다</li>';
    const asideHTML = '<aside class="bat-side">' +
      '<div class="side-card"><h4>' + tier.name + '</h4><p>' + tier.desc + ' · 상대 덱 ' + ai.deck.length + '장</p></div>' +
      '<div class="side-card"><h4>배틀 로그</h4><ul class="side-log">' + logItems + '</ul></div>' +
      '<div class="side-card"><h4>규칙</h4><p>매 턴 에너지 1개 · 기본 KO +1점 · ex KO +2점 · 약점 공격 +20 데미지 · 3포인트 선취 승리 · 후퇴는 턴당 1회</p></div>' +
      '</aside>';

    return '<div class="battle-layout v2"><div class="battle-main">' +
      '<div class="bat-stage" id="batStage">' +
      /* 1. top opponent strip */
      '<div class="opp-strip">' +
        '<div class="opp-strip-l">' +
          '<button type="button" class="forfeit-btn" data-act="forfeit" aria-label="배틀 포기" ' + (b.winner ? 'disabled' : '') + '>포기</button>' +
          '<div class="opp-id"><span class="who">' + esc(ai.name) + '</span><span id="pipsAi" class="pips-wrap">' + pipsHTML(b.points.ai) + '</span></div>' +
        '</div>' +
        '<div class="opp-hand" aria-label="상대 손패 ' + ai.hand.length + '장" title="상대 손패 ' + ai.hand.length + '장">' + oppHandHTML(ai.hand.length) + '</div>' +
        '<div class="piles opp-piles" title="상대 덱 ' + ai.deck.length + '장 · 버림 ' + ai.discard.length + '장">' + pileHTML('deck', ai.deck.length) + pileHTML('disc', ai.discard.length) + '</div>' +
      '</div>' +
      /* 2+3. opponent bench + active */
      '<div class="side ai-side">' +
        '<div class="bench-row"><div class="bench">' + aiBench.join('') + '</div></div>' +
        '<div class="active-row"><div class="active-slot">' + aiActive + '</div></div>' +
      '</div>' +
      /* 4. center arena horizon */
      '<div class="arena-mid">' +
        '<div class="arena-ring" aria-hidden="true"></div>' +
        '<div class="turn-banner">' + pill + '<span class="bat-turnno">턴 ' + b.turnCount + '</span></div>' +
        '<div class="center-info">' + centerHTML + '</div>' +
      '</div>' +
      /* 5+6. player active + bench */
      '<div class="side me-side">' +
        '<div class="active-row"><div class="active-slot">' + myActive + '</div>' +
          (zoom ? '' : '<div class="bat-dock">' + atkButtonsHTML(b) + retreatButtonHTML(b) + '</div>') +
        '</div>' +
        '<div class="bench-row"><div class="bench">' + myBench.join('') + '</div></div>' +
      '</div>' +
      /* 7. bottom hud: piles + pips (left) | end turn + energy zone (right) */
      '<div class="hud-bottom">' +
        '<div class="hud-left">' +
          '<div class="me-id"><span class="who">' + esc(me.name) + ' · ' + esc(b.deckName || '') + '</span><span id="pipsPlayer" class="pips-wrap">' + pipsHTML(b.points.player) + '</span></div>' +
          '<div class="piles me-piles" title="내 덱 ' + me.deck.length + '장 · 버림 ' + me.discard.length + '장">' + pileHTML('deck', me.deck.length) + pileHTML('disc', me.discard.length) + '</div>' +
        '</div>' +
        '<div class="hud-right">' +
          '<button type="button" class="end-turn" data-act="end-turn" ' + (canAct ? '' : 'disabled') + '>턴 종료</button>' +
          '<div class="ez-wrap"><span class="ez-orbwrap">' +
            (nextType ? '<i class="ez-next t-' + nextType + '" aria-hidden="true"></i>' : '') +
            '<button type="button" class="' + ezCls + '" id="energyOrb" data-act="energy-tap" ' + ezStyle + ' aria-label="에너지 존"></button>' +
            '<span class="ez-lbl' + (orbType ? '' : ' dim') + '">' + ezLabel + '</span>' +
          '</span></div>' +
        '</div>' +
      '</div>' +
      (zoom ? activeZoomHTML(b) : '') +
      '</div>' +
      /* 8. bottom fanned hand arc */
      '<div class="hand-bar"><div class="hand-scroll" id="myHand">' + handHTML + '</div></div>' +
      '</div>' + asideHTML + '</div>';
  }

  function setupHTML(b) {
    const basics = [];
    b.player.hand.forEach((h, i) => { const d = defOf(h); if (d.kind === 'monster' && d.stage === 0) basics.push({ h: h, i: i }); });
    return '<div class="setup-wrap"><div class="setup-box">' +
      '<h3>스타팅 몬스터 선택</h3><p>배틀필드에 먼저 내보낼 기본 몬스터를 고르세요</p>' +
      '<div class="setup-row">' + basics.map(x => {
        const d = defOf(x.h);
        return '<button type="button" class="fcard r' + d.rarity + ' t-' + d.type + '" data-act="choose-starter" data-hand="' + x.i + '">' +
          '<div class="fc-top"><span class="fc-name">' + esc(d.name) + '</span>' + (d.ex ? '<span class="fc-ex">ex</span>' : '') + '<span class="fc-hp">' + d.hp + '</span></div>' +
          '<img class="fc-img" src="' + d.art + '" alt="" draggable="false">' +
          (d.rarity >= 4 ? '<div class="fc-holo"></div>' : '') +
          '<div class="fc-shade"></div>' +
          '</button>';
      }).join('') + '</div></div></div>';
  }

  function renderBattlePanel() {
    const panel = document.getElementById('panelBattle');
    if (!battle) { panel.innerHTML = battleLobbyHTML(); return; }
    panel.innerHTML = battleViewHTML(battle) + (battle.setup ? setupHTML(battle) : '');
  }

  function openBattleDeckPicker() {
    const rows = S.decks.decks.map(d => {
      const chips = d.energy.map(ty => '<span class="chip t-' + ty + '">' + SVG[ty] + TYPES[ty].ko + '</span>').join('');
      const isSel = d.id === S.decks.selected;
      return '<button type="button" class="act-btn ' + (isSel ? 'primary' : '') + '" data-act="bdeck-choose" data-deck="' + d.id + '"><b>' + esc(d.name) + (isSel ? ' · 선택됨' : '') + '</b><span>' + d.cards.length + '장 · ' + d.energy.map(ty => TYPES[ty].ko).join('·') + ' 에너지</span></button>';
    }).join('');
    closeOverlay('bdeckOverlay');
    addOverlay('bdeckOverlay', '<div class="sheet-wrap" data-act="sheet-dismiss"><div class="sheet"><div class="sheet-grab"></div><div class="sheet-title">배틀 덱 선택</div><div class="sheet-acts">' + rows +
      '<button type="button" class="act-btn" data-act="sheet-close"><b>닫기</b></button></div></div></div>');
  }

  /* ---------------------------------------------------------
     Hand card sheet / trainer flows
     --------------------------------------------------------- */
  function openHandSheet(handIdx) {
    const b = battle; if (!b || b.winner || b.setup) return;
    if (b.turnSide !== 'player' || b.busy || b.pending) { toast('내 턴에만 카드를 낼 수 있습니다'); return; }
    const sd = b.player; const inst = sd.hand[handIdx]; if (!inst) return;
    const def = defOf(inst);
    UI.orbSel = false; UI.target = null; UI.zoomActive = false;
    let acts = '';
    if (def.kind === 'monster' && def.stage === 0) {
      const ok = sd.bench.length < 3;
      acts += '<button type="button" class="act-btn primary" data-act="sheet-play" data-hand="' + handIdx + '" ' + (ok ? '' : 'disabled') + '><b>벤치로 내보내기</b><span>' + (ok ? ('벤치 슬롯 ' + (sd.bench.length + 1) + ' / 3 사용') : '벤치가 가득 찼습니다 (최대 3마리)') + '</span></button>';
    } else if (def.kind === 'monster' && def.stage > 0) {
      const why = evolveBlockReason(b, inst);
      acts += '<button type="button" class="act-btn primary" data-act="sheet-evolve" data-hand="' + handIdx + '" ' + (why ? 'disabled' : '') + '><b>진화하기</b><span>' + (why || '진화할 몬스터를 선택합니다') + '</span></button>';
    } else {
      const chk = trainerCheck(b, inst);
      acts += '<button type="button" class="act-btn primary" data-act="sheet-use" data-hand="' + handIdx + '" ' + (chk.ok ? '' : 'disabled') + '><b>' + (chk.needsTarget ? '사용하고 대상 선택' : chk.needsPicker ? '사용하고 몬스터 선택' : '사용하기') + '</b><span>' + esc(chk.ok ? def.text : chk.reason) + '</span></button>';
    }
    closeOverlay('sheetOverlay');
    addOverlay('sheetOverlay', '<div class="sheet-wrap" data-act="sheet-dismiss"><div class="sheet" data-act="sheet-panel">' +
      '<div class="sheet-grab"></div>' +
      '<div class="sheet-card">' + renderFullCard(def) + '</div>' +
      '<div class="sheet-acts">' + acts +
      '<button type="button" class="act-btn" data-act="sheet-close"><b>닫기</b></button>' +
      '</div></div></div>');
    bindTilt($$('#sheetOverlay .cardfull'));
  }

  function sheetPlay(handIdx) {
    const b = battle, sd = b && b.player; if (!b || b.turnSide !== 'player' || b.busy) return;
    UI.zoomActive = false;
    const inst = sd.hand[handIdx]; if (!inst) return;
    const def = defOf(inst);
    closeOverlay('sheetOverlay');
    if (!(def.kind === 'monster' && def.stage === 0) || sd.bench.length >= 3) { renderBattlePanel(); return; }
    sd.hand.splice(handIdx, 1);
    inst.enterTurn = sd.turnNo;
    let where = '벤치';
    if (!sd.active) { sd.active = inst; where = '배틀필드'; } else sd.bench.push(inst);
    logBoth(b, '나: ' + def.name + ' ' + where + ' 배치');
    Sound.tap(); renderBattlePanel();
  }

  function sheetEvolve(handIdx) {
    const b = battle, sd = b && b.player; if (!b || b.turnSide !== 'player' || b.busy) return;
    UI.zoomActive = false;
    const inst = sd.hand[handIdx]; if (!inst) return;
    const why = evolveBlockReason(b, inst); if (why) { toast(why); return; }
    closeOverlay('sheetOverlay');
    UI.orbSel = false;
    UI.target = { kind: 'evolve', handIdx: handIdx };
    Sound.tap(); renderBattlePanel();
  }

  function consumeTrainer(sd, handIdx) {
    const inst = sd.hand[handIdx]; if (!inst) return null;
    const def = defOf(inst);
    sd.hand.splice(handIdx, 1); sd.discard.push(inst);
    if (def.trainer === 'supporter') sd.flags.supporter = true;
    return def;
  }

  function useTrainerFromSheet(handIdx) {
    const b = battle, sd = b && b.player; if (!b || b.turnSide !== 'player' || b.busy) return;
    UI.zoomActive = false;
    const inst = sd.hand[handIdx]; if (!inst) return;
    const def = defOf(inst); const chk = trainerCheck(b, inst); if (!chk.ok) { toast(chk.reason); return; }
    UI.target = null;
    if (def.id === 'potion') { closeOverlay('sheetOverlay'); UI.target = { kind: 'potion', handIdx: handIdx }; renderBattlePanel(); return; }
    if (def.id === 'gale') { closeOverlay('sheetOverlay'); UI.target = { kind: 'gale', handIdx: handIdx }; renderBattlePanel(); return; }
    if (def.id === 'scanner') { openScannerPicker(handIdx); return; }
    consumeTrainer(sd, handIdx);
    if (def.id === 'researcher') { drawCards(sd, 2); logBoth(b, '나: 연구원의 메모 (2장 드로우)'); Sound.tap(); }
    else if (def.id === 'speedboots') { sd.flags.retreatDiscount += 1; logBoth(b, '나: 스피드 부츠 사용 (이번 턴 후퇴 비용 -1)'); Sound.tap(); }
    else if (def.id === 'redcard') {
      const n = b.ai.hand.length;
      b.ai.hand.forEach(h => b.ai.deck.push(h)); b.ai.hand = []; shuffle(b.ai.deck); drawCards(b.ai, 3);
      logBoth(b, '나: 레드 카드! 상대 손패 ' + n + '장을 덱으로 되돌리고 3장 드로우'); Sound.tap();
    }
    closeOverlay('sheetOverlay');
    renderBattlePanel();
  }

  function completeGale(handIdx, benchInst) {
    const b = battle, sd = b.player, ai = b.ai;
    const i = ai.bench.indexOf(benchInst); if (i < 0) return;
    consumeTrainer(sd, handIdx);
    ai.bench.splice(i, 1);
    const old = ai.active; ai.active = benchInst; if (old) ai.bench.push(old);
    UI.target = null;
    logBoth(b, '나: 돌풍 호출! 상대 ' + defOf(benchInst).name + '을(를) 강제 교체');
    Sound.tap(); renderBattlePanel();
  }

  function openScannerPicker(handIdx) {
    const b = battle, sd = b.player;
    const basics = [];
    sd.deck.forEach((d, i) => { const dd = CARDS[d.cid]; if (dd.kind === 'monster' && dd.stage === 0) basics.push(d); });
    if (!basics.length) { toast('덱에 기본 몬스터가 없습니다'); return; }
    const tiles = basics.map(d => {
      const dd = CARDS[d.cid];
      return '<button type="button" class="pk-tile in" data-act="scanner-pick" data-deck-uid="' + d.uid + '">' +
        '<div class="fcard r' + dd.rarity + ' t-' + dd.type + '"><div class="fc-top"><span class="fc-name">' + esc(dd.name) + '</span><span class="fc-hp">' + dd.hp + '</span></div><img class="fc-img" src="' + dd.art + '" alt="" draggable="false"><div class="fc-shade"></div></div>' +
        '<span class="pk-n">' + esc(dd.name) + '</span></button>';
    }).join('');
    UI.scanner = { handIdx: handIdx };
    closeOverlay('sheetOverlay');
    closeOverlay('pickerOverlay');
    addOverlay('pickerOverlay', '<div class="overlay picker" style="z-index:72">' +
      '<div class="pk-top"><div><div class="pk-title">몬스터 스캐너</div><div class="sheet-sub" style="margin:0">덱에서 가져올 기본 몬스터를 선택하세요</div></div>' +
      '<button type="button" class="ghost-btn" data-act="scanner-cancel" style="min-height:42px;padding:0 12px">취소</button></div>' +
      '<div class="pk-grid">' + tiles + '</div></div>');
  }

  function scannerPick(uid) {
    const b = battle, sd = b && b.player; if (!b || !UI.scanner) return;
    const handIdx = UI.scanner.handIdx;
    const idx = sd.deck.findIndex(d => d.uid === uid); if (idx < 0) return;
    if (!sd.hand[handIdx]) { closeOverlay('pickerOverlay'); UI.scanner = null; return; }
    consumeTrainer(sd, handIdx);
    const got = sd.deck.splice(idx, 1)[0]; sd.hand.push(got); shuffle(sd.deck);
    UI.scanner = null; closeOverlay('pickerOverlay');
    logBoth(b, '나: 몬스터 스캐너로 ' + defOf(got).name + ' 서치');
    Sound.tap(); renderBattlePanel();
  }

  function endTurn() {
    const b = battle; if (!b || b.winner || b.turnSide !== 'player' || b.busy || b.pending) return;
    UI.orbSel = false; UI.target = null; UI.zoomActive = false;
    logBoth(b, '나: 턴 종료');
    startTurn('ai');
  }

  function openConfirm(title, msg, okLabel, fn, danger) {
    UI.confirmFn = fn;
    closeOverlay('confirmHost');
    addOverlay('confirmHost', '<div class="confirm-wrap"><div class="confirm-box" data-act="noop">' +
      '<h3>' + esc(title) + '</h3><p>' + esc(msg) + '</p>' +
      '<div class="confirm-btns"><button type="button" data-act="confirm-no">취소</button>' +
      '<button type="button" class="' + (danger ? 'danger' : 'gold') + '" data-act="confirm-yes">' + esc(okLabel) + '</button></div></div></div>');
  }

  /* ---------------------------------------------------------
     DECKS
     --------------------------------------------------------- */
  function renderDecks() {
    const sel = S.decks.selected;
    const rows = S.decks.decks.map(d => deckRowHTML(d, d.id === sel)).join('');
    document.getElementById('panelDecks').innerHTML = '<div class="decks-wrap">' +
      '<div class="decks-head"><div><h2 class="sec-title">내 덱</h2><div class="sec-sub">20장 덱 · 같은 이름 최대 2장 · 에너지 존 1~2타입</div></div>' +
      '<button type="button" class="new-deck-btn" data-act="deck-new">+ 새 덱</button></div>' +
      '<div class="deck-list">' + rows + '</div></div>';
  }

  function deckRowHTML(d, isSel) {
    const mids = d.cards.filter(cid => CARDS[cid] && CARDS[cid].kind === 'monster').length;
    const uniq = [];
    d.cards.forEach(cid => { if (uniq.indexOf(cid) < 0 && CARDS[cid]) uniq.push(cid); });
    uniq.sort((a, c) => CARDS[c].rarity - CARDS[a].rarity);
    const thumbs = uniq.slice(0, 3).map(cid => { const c = CARDS[cid]; return '<div class="fcard r' + c.rarity + ' t-' + c.type + '"><img class="fc-img" src="' + c.art + '" alt="" draggable="false"><div class="fc-shade"></div></div>'; }).join('');
    const chips = d.energy.map(t => '<span class="chip t-' + t + '">' + SVG[t] + TYPES[t].ko + '</span>').join('');
    return '<article class="deck-row ' + (isSel ? 'is-sel' : '') + '" data-deck="' + d.id + '">' +
      '<div class="deck-row-top"><div class="deck-thumbs">' + thumbs + '</div>' +
      '<div class="deck-meta"><div class="deck-name">' + esc(d.name) + (isSel ? ' <span class="deck-badge">배틀 덱</span>' : '') + (d.starter ? ' <span class="deck-badge" style="background:linear-gradient(135deg,#bfe0ff,#7ea8ee)">기본</span>' : '') + '</div>' +
      '<div class="deck-sub">' + chips + '<span>' + d.cards.length + ' / 20장</span><span>몬스터 ' + mids + '</span></div></div></div>' +
      '<div class="deck-actions">' +
      '<button type="button" class="btn-sm ' + (isSel ? 'on' : '') + '" data-act="deck-select" data-deck="' + d.id + '" ' + (isSel ? 'disabled' : '') + '>' + (isSel ? '선택됨' : '배틀 덱 선택') + '</button>' +
      '<button type="button" class="btn-sm gold" data-act="deck-edit" data-deck="' + d.id + '">편집</button>' +
      '<button type="button" class="btn-sm" data-act="deck-copy" data-deck="' + d.id + '">복사</button>' +
      (d.starter ? '' : '<button type="button" class="btn-sm danger" data-act="deck-delete" data-deck="' + d.id + '">삭제</button>') +
      '</div></article>';
  }

  function selectDeck(id) {
    if (!S.decks.decks.some(d => d.id === id)) return;
    S.decks.selected = id; saveDecks(); Sound.tap(); renderDecks(); toast('배틀 덱으로 선택했습니다');
  }
  function copyDeck(id) {
    const src = S.decks.decks.find(d => d.id === id); if (!src) return;
    const copy = { id: 'd_' + Date.now().toString(36) + Math.floor(Math.random() * 90 + 10), name: (src.name + ' 복사').slice(0, 16), energy: src.energy.slice(), cards: src.cards.slice() };
    S.decks.decks.push(copy); saveDecks(); renderDecks(); toast('덱을 복사했습니다');
  }
  function askDeleteDeck(id) {
    const d = S.decks.decks.find(x => x.id === id); if (!d) return;
    if (S.decks.decks.length <= 1) { toast('마지막 덱은 삭제할 수 없습니다'); return; }
    openConfirm('덱 삭제', '"' + d.name + '" 덱을 삭제할까요?', '삭제', () => {
      S.decks.decks = S.decks.decks.filter(x => x.id !== id);
      if (S.decks.selected === id) S.decks.selected = S.decks.decks[0].id;
      saveDecks(); renderApp(); toast('덱을 삭제했습니다');
    }, true);
  }

  /* ---- deck editor ---- */
  function openDeckEditor(deckId) {
    if (deckId) {
      const d = S.decks.decks.find(x => x.id === deckId); if (!d) return;
      UI.editing = { id: d.id, name: d.name, energy: d.energy.slice(), cards: countCards(d.cards), starter: !!d.starter };
    } else {
      UI.editing = { id: null, name: '새 덱', energy: ['fire'], cards: {} };
    }
    renderDeckEditor();
  }
  function edTotal(ed) { let n = 0; Object.keys(ed.cards).forEach(k => { n += ed.cards[k]; }); return n; }
  function edCountByName(ed, name) { let n = 0; Object.keys(ed.cards).forEach(k => { if (CARDS[k] && CARDS[k].name === name) n += ed.cards[k]; }); return n; }
  function edCanAdd(ed, cid) { if (edTotal(ed) >= 20) return false; return edCountByName(ed, CARDS[cid].name) < 2; }
  function edAdd(ed, cid) {
    if (!edCanAdd(ed, cid)) { toast(edTotal(ed) >= 20 ? '덱은 20장까지입니다' : '같은 이름의 카드는 최대 2장까지입니다'); return false; }
    ed.cards[cid] = (ed.cards[cid] || 0) + 1; return true;
  }
  function edRemove(ed, cid) { if (!ed.cards[cid]) return; ed.cards[cid]--; if (!ed.cards[cid]) delete ed.cards[cid]; }

  function renderDeckEditor() {
    const ed = UI.editing; if (!ed) return;
    const total = edTotal(ed);
    const counts = { basic: 0, s1: 0, s2: 0, trainer: 0 };
    Object.keys(ed.cards).forEach(cid => {
      const c = CARDS[cid]; if (!c) return; const n = ed.cards[cid];
      if (c.kind === 'trainer') counts.trainer += n; else if (c.stage === 0) counts.basic += n; else if (c.stage === 1) counts.s1 += n; else counts.s2 += n;
    });
    const maxCurve = Math.max(1, counts.basic, counts.s1, counts.s2, counts.trainer);
    const curve = [['기본', counts.basic, ''], ['1진화', counts.s1, ''], ['2진화', counts.s2, ''], ['트레이너', counts.trainer, 'tr']].map(it =>
      '<div class="col"><span class="cv">' + it[1] + '</span><div class="bar ' + it[2] + '" style="height:' + Math.max(4, Math.round(it[1] / maxCurve * 40)) + 'px"></div><span class="cl">' + it[0] + '</span></div>'
    ).join('');
    const ez = TYPE_ORDER.map(t => '<button type="button" class="ez-chip t-' + t + ' ' + (ed.energy.indexOf(t) >= 0 ? 'on' : '') + '" data-act="ed-energy" data-type="' + t + '"><i class="orb t-' + t + '"></i>' + TYPES[t].ko + '</button>').join('');
    const rows = Object.keys(ed.cards).filter(cid => ed.cards[cid] > 0 && CARDS[cid]).map(cid => {
      const c = CARDS[cid], n = ed.cards[cid];
      return '<div class="ed-row"><div class="ed-thumb"><img src="' + c.art + '" alt=""></div>' +
        '<div class="ed-info"><div class="ed-name">' + esc(c.name) + (c.ex ? ' ex' : '') + '</div>' +
        '<div class="ed-sub">' + (c.type === 'trainer' ? '트레이너' : TYPES[c.type].ko) + ' · <span class="rar-txt">' + rarityText(c.rarity) + '</span></div></div>' +
        '<div class="ed-step"><button type="button" class="stepbtn" data-act="ed-minus" data-cid="' + cid + '" aria-label="빼기">−</button><span class="ed-num">' + n + '</span><button type="button" class="stepbtn" data-act="ed-plus" data-cid="' + cid + '" aria-label="더하기">+</button></div></div>';
    }).join('');
    const html = '<div id="deckEditor" class="overlay">' +
      '<div class="de-top"><button type="button" class="de-cancel" data-act="ed-cancel">취소</button>' +
      '<input class="de-name" id="deName" maxlength="14" value="' + esc(ed.name) + '" placeholder="덱 이름" aria-label="덱 이름">' +
      '<span class="de-count ' + (total === 20 ? 'full' : '') + '">' + total + '/20</span></div>' +
      '<div class="de-body">' +
      '<div class="de-sec"><div class="de-h"><b>에너지 존 타입</b><span>1~2가지 선택</span></div><div class="ez-row">' + ez + '</div></div>' +
      '<div class="de-sec"><div class="de-h"><b>덱 구성 비율</b><span>' + total + '장</span></div><div class="curve">' + curve + '</div></div>' +
      '<div class="de-sec"><div class="de-h"><b>덱 카드</b><span>같은 이름 최대 2장</span></div>' +
      '<div class="ed-tools"><button type="button" class="gold" data-act="ed-picker">+ 카드 추가</button><button type="button" data-act="ed-auto">추천 20장</button><button type="button" data-act="ed-clear">비우기</button></div>' +
      '<div class="ed-list">' + (rows || '<div class="ed-empty">아직 카드가 없습니다.<br>"카드 추가"로 20장을 채워보세요.</div>') + '</div></div>' +
      '</div>' +
      '<div class="de-foot"><button type="button" class="ghost-btn" data-act="ed-cancel">닫기</button>' +
      '<button type="button" class="gold-btn" data-act="ed-save">덱 저장' + (total === 20 ? '' : ' (' + total + '/20)') + '</button></div>' +
      '</div>';
    closeOverlay('editorHost');
    addOverlay('editorHost', html);
    const nameInput = document.getElementById('deName');
    if (nameInput) nameInput.addEventListener('input', () => { ed.name = nameInput.value; });
  }

  function toggleEdEnergy(type) {
    const ed = UI.editing; if (!ed) return;
    const i = ed.energy.indexOf(type);
    if (i >= 0) {
      if (ed.energy.length <= 1) { toast('에너지 존 타입은 최소 1가지 필요합니다'); return; }
      ed.energy.splice(i, 1);
    } else {
      if (ed.energy.length >= 2) { toast('에너지 존 타입은 최대 2가지까지 선택할 수 있습니다'); return; }
      ed.energy.push(type);
    }
    TYPE_ORDER.forEach(t => { if (ed.energy.indexOf(t) < 0 && ed.energy.length) { } });
    renderDeckEditor();
  }

  function openCardPicker() {
    const ed = UI.editing; if (!ed) return;
    const tiles = CARD_IDS.map(cid => {
      const c = CARDS[cid]; const cnt = ed.cards[cid] || 0;
      const max = edCountByName(ed, c.name) >= 2 || edTotal(ed) >= 20;
      const owned = S.cards[cid] || 0;
      return '<button type="button" class="pk-tile ' + (cnt > 0 ? 'in ' : '') + (max ? 'max' : '') + '" data-act="picker-add" data-cid="' + cid + '">' +
        '<div class="fcard r' + c.rarity + ' t-' + c.type + '"><img class="fc-img" src="' + c.art + '" alt="" draggable="false">' + (c.rarity >= 4 ? '<div class="fc-holo"></div>' : '') + '<div class="fc-shade"></div>' +
        '<div class="fc-top"><span class="fc-name">' + esc(c.name) + '</span>' + (c.kind === 'monster' ? '<span class="fc-hp">' + c.hp + '</span>' : '') + '</div></div>' +
        (cnt > 0 ? '<span class="pk-cnt">×' + cnt + '</span>' : '') +
        '<span class="pk-n">' + esc(c.name) + (c.ex ? ' ex' : '') + '</span>' +
        '<span class="pk-owned">' + (c.type === 'trainer' ? '트레이너' : TYPES[c.type].ko) + ' · 보유 ' + owned + '</span></button>';
    }).join('');
    closeOverlay('pickerOverlay');
    addOverlay('pickerOverlay', '<div class="overlay picker" style="z-index:72">' +
      '<div class="pk-top"><div class="pk-title">카드 추가</div><div class="pk-count">' + edTotal(ed) + '/20</div>' +
      '<button type="button" class="ghost-btn" data-act="picker-close" style="min-height:42px;padding:0 12px">완료</button></div>' +
      '<div class="pk-grid">' + tiles + '</div></div>');
  }

  function refreshPicker() {
    const grid = document.querySelector('#pickerOverlay .pk-grid');
    const st = grid ? grid.scrollTop : 0;
    renderDeckEditor(); openCardPicker();
    const g2 = document.querySelector('#pickerOverlay .pk-grid'); if (g2) g2.scrollTop = st;
  }

  function edAuto() {
    const ed = UI.editing; if (!ed) return;
    ed.cards = {};
    const types = ed.energy.length ? ed.energy : ['fire'];
    const add = (cid) => { if (edTotal(ed) < 20 && edCountByName(ed, CARDS[cid].name) < 2) ed.cards[cid] = (ed.cards[cid] || 0) + 1; };
    types.forEach(t => {
      const list = CARD_IDS.map(id => CARDS[id]).filter(c => c.type === t);
      const basic = list.find(c => c.kind === 'monster' && c.stage === 0 && !c.ar);
      const s1 = list.find(c => c.kind === 'monster' && c.stage === 1);
      const s2 = list.find(c => c.kind === 'monster' && c.stage === 2);
      const solo = list.find(c => c.kind === 'monster' && c.stage === 0 && c.rarity === 3);
      const ar = list.find(c => c.ar);
      if (basic) { add(basic.id); add(basic.id); }
      if (s1) { add(s1.id); add(s1.id); }
      if (s2) add(s2.id);
      if (solo) { add(solo.id); add(solo.id); }
      if (ar) { add(ar.id); add(ar.id); }
    });
    ['researcher', 'potion', 'scanner', 'speedboots', 'gale', 'redcard'].forEach(tid => { add(tid); add(tid); });
    renderDeckEditor();
    toast('추천 20장 구성을 채웠습니다');
  }

  function saveEditing() {
    const ed = UI.editing; if (!ed) return;
    const total = edTotal(ed);
    if (total !== 20) { toast('덱은 정확히 20장이어야 합니다 (현재 ' + total + '장)'); return; }
    if (!ed.energy.length || ed.energy.length > 2) { toast('에너지 존 타입은 1~2가지 선택하세요'); return; }
    const name = (ed.name || '').trim() || '내 덱';
    const cids = [];
    CARD_IDS.forEach(id => { const n = ed.cards[id] || 0; for (let i = 0; i < n; i++) cids.push(id); });
    if (ed.id) {
      const d = S.decks.decks.find(x => x.id === ed.id);
      if (d) { d.name = name; d.energy = ed.energy.slice(); d.cards = cids; }
    } else {
      const id = 'd_' + Date.now().toString(36) + Math.floor(Math.random() * 90 + 10);
      S.decks.decks.push({ id: id, name: name, energy: ed.energy.slice(), cards: cids });
      S.decks.selected = id;
    }
    saveDecks();
    UI.editing = null;
    closeOverlay('pickerOverlay'); closeOverlay('editorHost');
    toast('덱이 저장되었습니다');
    renderApp();
  }

  /* ---------------------------------------------------------
     COLLECTION
     --------------------------------------------------------- */
  function renderCollection() {
    const owned = S.cards;
    const total = CARD_IDS.length;
    const ownedUnique = CARD_IDS.filter(id => (owned[id] || 0) > 0).length;
    const f = UI.filter || 'all';
    const list = CARD_IDS.map(id => CARDS[id]).filter(c => {
      if (f === 'all') return true;
      if (f === 'ex') return c.rarity >= 4;
      return c.type === f;
    });
    const filters = [['all', '전체'], ['fire', '불꽃'], ['water', '물'], ['lightning', '번개'], ['grass', '풀'], ['trainer', '트레이너'], ['ex', 'ex · ★']].map(x => {
      const isOn = f === x[0];
      const ic = (x[0] === 'all') ? '' : (x[0] === 'ex' ? '<span class="rar-txt" style="font-size:11px">♦♦♦♦</span>' : (x[0] === 'trainer' ? '' : '<i class="orb t-' + x[0] + '"></i>'));
      return '<button type="button" class="fchip ' + (isOn ? 'on' : '') + '" data-act="filter" data-filter="' + x[0] + '">' + ic + x[1] + '</button>';
    }).join('');
    document.getElementById('panelCollection').innerHTML = '<div class="coll-wrap">' +
      '<div class="coll-head"><div><h2 class="sec-title">도감</h2><div class="sec-sub">카드를 탭하면 홀로그램 인스펙터가 열립니다</div></div>' +
      '<div class="coll-count">' + ownedUnique + ' <small>/ ' + total + ' 수집</small></div></div>' +
      '<div class="coll-bar"><i style="width:' + Math.round(ownedUnique / total * 100) + '%"></i></div>' +
      '<div class="filter-row">' + filters + '</div>' +
      '<div class="coll-grid">' + list.map(c => tileHTML(c, owned[c.id] || 0)).join('') + '</div>' +
      '</div>';
  }

  function openInspector(cid) {
    const c = CARDS[cid]; if (!c) return;
    const owned = S.cards[cid] || 0;
    const typeChip = c.type === 'trainer' ? '<span class="chip t-trainer">' + SVG.trainer + '트레이너</span>' : '<span class="chip t-' + c.type + '">' + SVG[c.type] + TYPES[c.type].ko + '</span>';
    const html = '<div id="inspector" class="overlay">' +
      '<button type="button" class="ov-close" data-act="insp-close" aria-label="닫기">' + SVG.x + '</button>' +
      '<div class="insp-card ' + (owned > 0 ? '' : 'sil') + '">' + renderFullCard(c) + '</div>' +
      '<div class="insp-info">' +
      '<div class="insp-name">' + esc(c.name) + (c.ex ? ' ex' : '') + '</div>' +
      '<div class="insp-meta">' + typeChip + '<span class="rar-txt">' + rarityText(c.rarity) + '</span>' + (owned > 0 ? '<span class="insp-own">보유 ×' + owned + '</span>' : '<span class="insp-missing">미수집</span>') + '</div>' +
      '<div class="insp-flavor">' + esc(c.flavor || c.text || '') + '</div>' +
      (owned > 0 ? '<div class="insp-tip">카드 위를 드래그하면 홀로그램이 기울어집니다</div>' : '<div class="insp-tip">팩에서 이 카드를 만나면 도감에 기록됩니다</div>') +
      '</div></div>';
    closeOverlay('inspectorHost');
    addOverlay('inspectorHost', html);
    bindTilt($$('#inspector .cardfull'));
  }

  /* ---------------------------------------------------------
     Event delegation
     --------------------------------------------------------- */
  function handleAction(act, t) {
    switch (act) {
      case 'tab': switchTab(t.dataset.tab); break;
      case 'goto-tab': switchTab(t.dataset.tab); break;
      case 'sound-toggle': S.settings.sound = !S.settings.sound; Sound.on = S.settings.sound; saveSettings(); if (S.settings.sound) { Sound.resume(); Sound.tap(); } renderHome(); break;

      /* packs */
      case 'pack-open-method': Sound.tap(); openPackMethod(t.dataset.pack); break;
      case 'pack-method-go': openPack(t.dataset.pack, t.dataset.method); break;
      case 'pack-close': closePackOverlay(); break;
      case 'pack-next': packRevealFlip(); break;
      case 'pack-all': packRevealAll(); break;
      case 'pack-done': closePackOverlay(); break;
      case 'pack-again': {
        const pid = UI.packReveal && UI.packReveal.packId;
        closeOverlay('packOverlayHost'); UI.packReveal = null; UI.revealBusy = false; renderApp();
        if (pid) openPackMethod(pid);
        break;
      }

      /* sheets */
      case 'sheet-close': case 'sheet-dismiss':
        closeOverlay('sheetOverlay'); closeOverlay('methodOverlay'); closeOverlay('bdeckOverlay'); break;
      case 'sheet-panel': case 'noop': break;

      /* battle */
      case 'hand-card': openHandSheet(parseInt(t.dataset.hand, 10)); break;
      case 'sheet-play': sheetPlay(parseInt(t.dataset.hand, 10)); break;
      case 'sheet-evolve': sheetEvolve(parseInt(t.dataset.hand, 10)); break;
      case 'sheet-use': useTrainerFromSheet(parseInt(t.dataset.hand, 10)); break;
      case 'field-card': onFieldTap(t.dataset.side, t.dataset.zone, t.dataset.uid); break;
      case 'energy-tap': onEnergyTap(); break;
      case 'retreat': onRetreat(); break;
      case 'cancel-target': UI.target = null; UI.orbSel = false; UI.zoomActive = false; Sound.tap(); renderBattlePanel(); break;
      case 'zoom-close': UI.zoomActive = false; Sound.tap(); renderBattlePanel(); break;
      case 'attack': playerAttack(parseInt(t.dataset.atk, 10)); break;
      case 'end-turn': endTurn(); break;
      case 'tier-start': Sound.resume(); Sound.tap(); startBattle(t.dataset.tier); break;
      case 'battle-deck-pick': openBattleDeckPicker(); break;
      case 'bdeck-choose': {
        if (S.decks.decks.some(d => d.id === t.dataset.deck)) { S.decks.selected = t.dataset.deck; saveDecks(); }
        closeOverlay('bdeckOverlay'); Sound.tap(); renderBattlePanel(); break;
      }
      case 'choose-starter': chooseStarter(parseInt(t.dataset.hand, 10)); break;
      case 'forfeit':
        if (battle && !battle.winner) openConfirm('배틀 포기', '지금 포기하면 패배로 기록됩니다.', '포기', () => { if (battle && !battle.winner) { battle.forfeited = true; finishBattle('ai'); } }, true);
        break;
      case 'confirm-yes': { const fn = UI.confirmFn; UI.confirmFn = null; closeOverlay('confirmHost'); if (fn) fn(); break; }
      case 'confirm-no': UI.confirmFn = null; closeOverlay('confirmHost'); break;
      case 'scanner-pick': scannerPick(t.dataset.deckUid); break;
      case 'scanner-cancel': UI.scanner = null; closeOverlay('pickerOverlay'); break;
      case 'result-ok':
        closeOverlay('resultOverlayHost');
        battle = null; UI.tab = 'battle'; renderApp();
        break;

      /* decks */
      case 'deck-new': Sound.tap(); openDeckEditor(null); break;
      case 'deck-edit': openDeckEditor(t.dataset.deck); break;
      case 'deck-select': selectDeck(t.dataset.deck); break;
      case 'deck-copy': copyDeck(t.dataset.deck); break;
      case 'deck-delete': askDeleteDeck(t.dataset.deck); break;
      case 'ed-energy': toggleEdEnergy(t.dataset.type); break;
      case 'ed-plus': if (UI.editing && edAdd(UI.editing, t.dataset.cid)) renderDeckEditor(); break;
      case 'ed-minus': if (UI.editing) { edRemove(UI.editing, t.dataset.cid); renderDeckEditor(); } break;
      case 'ed-picker': Sound.tap(); openCardPicker(); break;
      case 'ed-auto': edAuto(); break;
      case 'ed-clear': if (UI.editing) { UI.editing.cards = {}; renderDeckEditor(); } break;
      case 'ed-save': saveEditing(); break;
      case 'ed-cancel': UI.editing = null; closeOverlay('pickerOverlay'); closeOverlay('editorHost'); break;
      case 'picker-add': if (UI.editing && edAdd(UI.editing, t.dataset.cid)) refreshPicker(); break;
      case 'picker-close': closeOverlay('pickerOverlay'); break;

      /* collection */
      case 'coll-card': openInspector(t.dataset.cid); break;
      case 'insp-close': closeOverlay('inspectorHost'); break;
      case 'filter': UI.filter = t.dataset.filter; renderCollection(); break;
    }
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t) return;
    const act = t.dataset.act;
    if (t.disabled) return;
    handleAction(act, t);
  });

  /* keyboard-free; pointerdown unlocks audio */
  document.addEventListener('pointerdown', () => { Sound.resume(); }, { capture: true, passive: true });

  /* ---------------------------------------------------------
     Timer loop
     --------------------------------------------------------- */
  function tickLoop() {
    const eco = tickEconomy();
    if (UI.tab === 'home' && !UI.packReveal) {
      if (lastFreePacks !== null && lastFreePacks !== eco.freePacks) { renderHome(); }
      else {
        const c = document.getElementById('freeCountdown');
        const b = document.getElementById('freeBadge');
        const nextTxt = fmtCountdown(eco.nextFreeAt - Date.now());
        if (c && eco.freePacks > 0) c.textContent = '다음 무료 팩까지 ' + nextTxt;
        if (b) b.textContent = eco.freePacks > 0 ? (eco.freePacks + ' / 3') : nextTxt;
      }
    }
    lastFreePacks = eco.freePacks;
  }

  /* ---------------------------------------------------------
     Test hooks (deterministic E2E helpers)
     --------------------------------------------------------- */
  function sideSnap(s) {
    const f = x => x ? { cid: x.cid, dmg: x.dmg, energy: x.energy.slice(), enterTurn: x.enterTurn } : null;
    return { active: f(s.active), bench: s.bench.map(f), hand: s.hand.map(h => h.cid), deck: s.deck.map(h => h.cid), orb: s.orb, turnNo: s.turnNo, flags: JSON.parse(JSON.stringify(s.flags)), energyZone: s.energyZone.slice() };
  }
  window.__PA_TEST__ = {
    rig(spec) {
      // test-only: deterministically set up a battle situation
      if (!battle) return false;
      const mk = (s) => {
        if (!s) return null;
        if (typeof s === 'string') s = { cid: s };
        const i = makeInst(s.cid); i.enterTurn = (s.enterTurn == null ? -1 : s.enterTurn); i.dmg = s.dmg || 0; i.energy = (s.energy || []).slice(); return i;
      };
      const applySide = (sd, sp) => {
        if (!sp) return;
        if ('active' in sp) sd.active = mk(sp.active);
        if (sp.bench) sd.bench = sp.bench.map(mk);
        if (sp.hand) sd.hand = sp.hand.map(mk);
        if (sp.deck) sd.deck = sp.deck.map(mk);
        if ('orb' in sp) sd.orb = sp.orb;
        if (sp.flags) sd.flags = Object.assign({ attached: false, retreated: false, supporter: false, attacked: false, retreatDiscount: 0 }, sp.flags);
        if (sp.turnNo != null) sd.turnNo = sp.turnNo;
      };
      applySide(battle.player, spec.player);
      applySide(battle.ai, spec.ai);
      if (spec.points) battle.points = { player: spec.points.player || 0, ai: spec.points.ai || 0 };
      if (spec.turnCount != null) battle.turnCount = spec.turnCount;
      if (spec.log) battle.log = spec.log.concat(battle.log).slice(0, 40);
      if (spec.turnSide) battle.turnSide = spec.turnSide;
      if (spec.busy != null) battle.busy = spec.busy;
      if (spec.winner !== undefined) battle.winner = spec.winner;
      battle.pending = null; battle.setup = false;
      UI.orbSel = false; UI.target = null;
      renderBattlePanel();
      return true;
    },
    cardMeta() {
      const o = {};
      CARD_IDS.forEach(id => { const c = CARDS[id]; o[id] = { id: id, name: c.name, type: c.type, kind: c.kind, stage: c.stage || 0, line: c.line || null, evolvesFrom: c.evolvesFrom || null, hp: c.hp || 0, ex: !!c.ex, ar: !!c.ar, rarity: c.rarity, pokemon: c.kind === 'monster', trainer: c.trainer || null }; });
      return o;
    },
    queuePack(list) { UI.testQueue = (list || []).slice(); },
    snapshot() {
      if (!battle) return null;
      return { tier: battle.tier, aiLevel: battle.aiLevel, turnSide: battle.turnSide, turnCount: battle.turnCount, points: { player: battle.points.player, ai: battle.points.ai }, busy: battle.busy, pending: battle.pending, winner: battle.winner, setup: battle.setup, player: sideSnap(battle.player), ai: sideSnap(battle.ai) };
    },
    addRes(gems, glass) { S.economy.gems += (gems || 0); S.economy.hourglasses += (glass || 0); saveEconomy(); if (UI.tab === 'home') renderHome(); },
    giveCard(id, n) { if (CARDS[id]) { S.cards[id] = (S.cards[id] || 0) + (n || 1); saveCards(); } },
    giveAll(n) { CARD_IDS.forEach(id => { S.cards[id] = (S.cards[id] || 0) + (n || 1); }); saveCards(); },
    getState() { return { cards: JSON.parse(JSON.stringify(S.cards)), economy: JSON.parse(JSON.stringify(S.economy)), stats: JSON.parse(JSON.stringify(S.stats)), decks: JSON.parse(JSON.stringify(S.decks)), tab: UI.tab, hasBattle: !!battle, packReveal: UI.packReveal ? { idx: UI.packReveal.idx, cards: UI.packReveal.cards.slice(), revealed: UI.packReveal.revealed.slice() } : null }; }
  };

  /* ---------------------------------------------------------
     Init
     --------------------------------------------------------- */
  function init() {
    loadState();
    Sound.on = S.settings.sound !== false;
    UI.tab = 'home';
    renderApp();
    setInterval(tickLoop, 1000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();
