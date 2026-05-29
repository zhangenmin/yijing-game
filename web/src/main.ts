// 易途 PvP — 双人对战主入口
import { ALL_HEXAGRAMS } from "./engine/hexagrams.ts";
import { createPvPEngine } from "./engine/pvp-battle.ts";
import { createEnergySystem } from "./engine/energy.ts";
import { createDeckSystem } from "./engine/deck.ts";
import {
  renderSelectScreen, renderFlipScreen, renderRevealScreen,
  renderPvPVictory, renderDeckSelect,
} from "./ui/renderer.ts";
import { createParticles } from "./ui/particles.ts";
import type { PvPBattleState, PlayerState } from "./types.ts";

// ---- 全局回调 ----
(window as any).__onSelectCard = null;
(window as any).__onConfirm = null;
(window as any).__onClear = null;
(window as any).__onFlipReady = null;
(window as any).__onNext = null;

const energySys = createEnergySystem();
const deckSys = createDeckSystem();
const pvp = createPvPEngine();

let battle: PvPBattleState;

// ---- 启动 ----
createParticles();
renderDeckSelect(onStartBattle);

function onStartBattle(p1DeckIds: number[], p2DeckIds: number[]) {
  const p1 = createPlayer(1, "玩家1", p1DeckIds);
  const p2 = createPlayer(2, "玩家2", p2DeckIds);
  battle = pvp.initBattle(p1, p2);
  startRound();
}

function createPlayer(id: 1 | 2, name: string, deckIds: number[]): PlayerState {
  const deck = deckIds.map(id => ({ ...ALL_HEXAGRAMS.find(h => h.id === id)! }));
  return {
    id, name,
    hp: 80, maxHp: 80,
    yangEnergy: 0, yinEnergy: 0,
    maxYangEnergy: 10, maxYinEnergy: 10,
    shield: 0, strength: 0,
    deck, hand: [], drawPile: [], discardPile: [],
    selectedCards: [],
  };
}

// ---- 回合循环 ----
function startRound() {
  pvp.startRound(battle);
  showP1Select();
}

// ---- P1 选牌 ----
function showP1Select() {
  battle.phase = "p1_select";
  renderSelectScreen(battle, battle.player1, battle.player2, "玩家1", "玩家2");

  (window as any).__onSelectCard = (idx: number) => {
    const err = pvp.selectCard(battle.player1, idx);
    if (err) {
      // 显示错误提示
      const el = document.createElement("div");
      el.style.cssText = "position:fixed;top:20px;left:50%;transform:translateX(-50%);background:#ff5252;color:white;padding:8px 20px;border-radius:20px;font-weight:700;z-index:200;";
      el.textContent = err;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1500);
      return;
    }
    showP1Select(); // 刷新
  };

  (window as any).__onClear = () => {
    battle.player1.selectedCards = [];
    showP1Select();
  };

  (window as any).__onConfirm = () => {
    if (battle.player1.selectedCards.length === 0) return;
    battle.p1Confirmed = true;
    battle.revealCards.player1 = pvp.confirmSelection(battle.player1);
    showFlipScreen();
  };
}

// ---- 翻屏 ----
function showFlipScreen() {
  battle.phase = "flip_screen";
  renderFlipScreen("玩家2");

  (window as any).__onFlipReady = () => {
    showP2Select();
  };
}

// ---- P2 选牌 ----
function showP2Select() {
  battle.phase = "p2_select";
  renderSelectScreen(battle, battle.player2, battle.player1, "玩家2", "玩家1");

  (window as any).__onSelectCard = (idx: number) => {
    const err = pvp.selectCard(battle.player2, idx);
    if (err) {
      const el = document.createElement("div");
      el.style.cssText = "position:fixed;top:20px;left:50%;transform:translateX(-50%);background:#ff5252;color:white;padding:8px 20px;border-radius:20px;font-weight:700;z-index:200;";
      el.textContent = err;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1500);
      return;
    }
    showP2Select();
  };

  (window as any).__onClear = () => {
    battle.player2.selectedCards = [];
    showP2Select();
  };

  (window as any).__onConfirm = () => {
    if (battle.player2.selectedCards.length === 0) return;
    battle.p2Confirmed = true;
    battle.revealCards.player2 = pvp.confirmSelection(battle.player2);
    showReveal();
  };
}

// ---- 揭晓 ----
function showReveal() {
  battle.phase = "reveal";
  pvp.resolve(battle);
  renderRevealScreen(battle);

  (window as any).__onNext = () => {
    if (battle.phase === "victory_p1") {
      renderPvPVictory("玩家1", battle, () => renderDeckSelect(onStartBattle));
    } else if (battle.phase === "victory_p2") {
      renderPvPVictory("玩家2", battle, () => renderDeckSelect(onStartBattle));
    } else {
      startRound();
    }
  };
}