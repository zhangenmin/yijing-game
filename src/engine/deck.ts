// ============================================================
// 牌组管理系统
// ============================================================
import type { HexagramCard, PlayerState } from "../types/index.js";
import { getHexagramById } from "../data/hexagrams.js";

/** 洗牌 (Fisher-Yates) */
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const MAX_HAND_SIZE = 7;

export function createDeckSystem() {
  return {
    /** 初始化牌组: 给定卦序列表 */
    initDeck(cardIds: number[]): HexagramCard[] {
      return cardIds.map(id => {
        const card = getHexagramById(id);
        if (!card) throw new Error(`Invalid hexagram id: ${id}`);
        return { ...card }; // 浅拷贝即可
      });
    },

    /** 回合开始抽牌, 直到手牌满或抽牌堆空 */
    drawToMax(player: PlayerState): void {
      while (player.hand.length < MAX_HAND_SIZE && player.drawPile.length > 0) {
        player.hand.push(player.drawPile.pop()!);
      }
      // 如果抽牌堆空, 洗入弃牌堆
      if (player.drawPile.length === 0 && player.discardPile.length > 0) {
        player.drawPile = shuffle(player.discardPile);
        player.discardPile = [];
      }
    },

    /** 从手牌打出 */
    playCard(player: PlayerState, handIndex: number): HexagramCard | null {
      if (handIndex < 0 || handIndex >= player.hand.length) return null;
      const [card] = player.hand.splice(handIndex, 1);
      player.discardPile.push(card);
      return card;
    },

    /** 抽指定数量 */
    drawCards(player: PlayerState, count: number): void {
      for (let i = 0; i < count; i++) {
        if (player.drawPile.length === 0) {
          if (player.discardPile.length === 0) break;
          player.drawPile = shuffle(player.discardPile);
          player.discardPile = [];
        }
        if (player.drawPile.length > 0) {
          player.hand.push(player.drawPile.pop()!);
        }
      }
    },

    /** 弃牌 */
    discardHand(player: PlayerState): void {
      player.discardPile.push(...player.hand);
      player.hand = [];
    },

    /** 精简牌组: 移除指定卡牌 */
    removeFromDeck(player: PlayerState, cardId: number): boolean {
      const idx = player.deck.findIndex(c => c.id === cardId);
      if (idx >= 0) {
        player.deck.splice(idx, 1);
        // 同时从手牌/抽牌堆/弃牌堆移除
        player.hand = player.hand.filter(c => c.id !== cardId);
        player.drawPile = player.drawPile.filter(c => c.id !== cardId);
        player.discardPile = player.discardPile.filter(c => c.id !== cardId);
        return true;
      }
      return false;
    },

    /** 添加新卡到牌组 */
    addToDeck(player: PlayerState, cardId: number): void {
      const card = getHexagramById(cardId);
      if (!card) return;
      player.deck.push({ ...card });
      player.discardPile.push({ ...card }); // 加入弃牌堆, 等待洗入
    },
  };
}
