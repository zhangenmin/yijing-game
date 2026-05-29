// PvP UI 渲染器 — 蛋仔派对风格
import type { PvPBattleState, PlayerState, HexagramCard } from "../types.ts";

const app = document.getElementById("app")!;

function renderScreen(html: string): HTMLElement {
  app.innerHTML = html;
  return app.firstElementChild as HTMLElement;
}

// ---- P1 选牌屏 ----
export function renderSelectScreen(state: PvPBattleState, player: PlayerState, opponent: PlayerState, playerLabel: string, opponentLabel: string): HTMLElement {
  const yangPct = Math.round((player.yangEnergy / player.maxYangEnergy) * 100);
  const yinPct = Math.round((player.yinEnergy / player.maxYinEnergy) * 100);
  const myHp = Math.round((player.hp / player.maxHp) * 100);
  const oppHp = Math.round((opponent.hp / opponent.maxHp) * 100);

  const selectedSet = new Set(player.selectedCards);
  const playable = player.hand.map((card, i) => {
    const selCostYang = player.selectedCards.reduce((s, si) => s + player.hand[si].yangCost, 0);
    const selCostYin = player.selectedCards.reduce((s, si) => s + player.hand[si].yinCost, 0);
    const alreadySelected = selectedSet.has(i);
    const canAfford = !alreadySelected && (player.yangEnergy >= selCostYang + card.yangCost && player.yinEnergy >= selCostYin + card.yinCost);
    return { card, index: i, selected: alreadySelected, playable: canAfford || alreadySelected };
  });

  const html = `
    <div class="screen active" style="gap:10px;">
      <!-- 顶部双方状态 -->
      <div style="display:flex;gap:8px;">
        <div style="flex:1;background:rgba(255,255,255,0.85);border-radius:20px;padding:10px;text-align:center;box-shadow:0 4px 16px rgba(124,77,255,0.15);">
          <div style="font-weight:900;font-size:14px;color:#7c4dff;">🧙 ${playerLabel}</div>
          <div style="font-size:11px;color:#888;">HP ${player.hp}/${player.maxHp}  🛡${player.shield}</div>
          <div style="display:flex;gap:4px;justify-content:center;margin-top:4px;">
            <span style="background:#fff3e0;border-radius:10px;padding:2px 8px;font-size:11px;color:#e65100;font-weight:700;">☀${player.yangEnergy}</span>
            <span style="background:#ede7f6;border-radius:10px;padding:2px 8px;font-size:11px;color:#4527a0;font-weight:700;">☽${player.yinEnergy}</span>
            ${player.strength > 0 ? `<span style="background:#e8f5e9;border-radius:10px;padding:2px 8px;font-size:11px;color:#2e7d32;">💪+${player.strength}</span>` : ""}
          </div>
        </div>
        <div style="font-weight:900;font-size:24px;color:#aaa;align-self:center;">VS</div>
        <div style="flex:1;background:rgba(255,255,255,0.7);border-radius:20px;padding:10px;text-align:center;box-shadow:0 4px 16px rgba(0,0,0,0.08);">
          <div style="font-weight:900;font-size:14px;color:#888;">🤫 ${opponentLabel}</div>
          <div style="font-size:11px;color:#aaa;">HP ${opponent.hp}/${opponent.maxHp}  🛡${opponent.shield}</div>
          <div style="display:flex;gap:4px;justify-content:center;margin-top:4px;">
            <span style="background:#f5f5f5;border-radius:10px;padding:2px 8px;font-size:11px;color:#bbb;">☀${opponent.yangEnergy}</span>
            <span style="background:#f5f5f5;border-radius:10px;padding:2px 8px;font-size:11px;color:#bbb;">☽${opponent.yinEnergy}</span>
          </div>
        </div>
      </div>

      <!-- 选牌提示 -->
      <div style="text-align:center;font-weight:900;font-size:15px;color:#7c4dff;">
        🃏 ${playerLabel} — 选择要打出的牌 (可多选)
      </div>
      <div style="text-align:center;font-size:11px;color:#aaa;">
        已选 ${player.selectedCards.length} 张 | 剩余能量: ☀${player.yangEnergy} ☽${player.yinEnergy}
      </div>

      <!-- 手牌 -->
      <div style="display:flex;gap:8px;overflow-x:auto;padding:4px;">
        ${playable.map(({ card, index, selected, playable }) => `
          <div class="card ${selected ? 'selected' : ''} ${!playable && !selected ? 'unplayable' : ''}"
               data-card-idx="${index}"
               style="flex:0 0 130px;${!playable && !selected ? 'opacity:0.35;' : ''}${selected ? 'border-color:#ff6d00;box-shadow:0 8px 32px rgba(255,109,0,0.3);' : ''}">
            <span class="wuxing-tag wuxing-${card.wuXing}">${card.wuXing}</span>
            <div class="card-body">
              <span class="card-symbol"><span class="trigram-upper">${card.upperTrigram}</span><span class="trigram-lower">${card.lowerTrigram}</span></span>
              <div class="card-name">${card.name}</div>
              <div class="card-effect" style="font-size:10px;">${card.activeEffect.description}</div>
              <div class="card-cost">
                <span class="cost-badge cost-yang">⚊${card.yangCost}</span>
                <span class="cost-badge cost-yin">⚋${card.yinCost}</span>
              </div>
              ${selected ? '<div style="color:#ff6d00;font-weight:900;font-size:12px;">✅ 已选</div>' : ''}
            </div>
          </div>
        `).join("")}
      </div>

      <!-- 按钮 -->
      <div class="btn-row">
        <button class="btn btn-primary" id="btn-confirm" ${player.selectedCards.length === 0 ? 'disabled style="opacity:0.5;"' : ""}>
          ✅ 确认出牌 (${player.selectedCards.length}张)
        </button>
        <button class="btn btn-secondary" id="btn-clear">🔄 清空重选</button>
      </div>

      <!-- 日志 -->
      <div class="log-area" style="max-height:80px;">
        ${state.log.slice(-4).map(l => `<div class="log-entry">${l}</div>`).join("")}
      </div>
    </div>
  `;

  const el = renderScreen(html);

  el.querySelectorAll(".card[data-card-idx]").forEach(cardEl => {
    cardEl.addEventListener("click", () => {
      const idx = parseInt((cardEl as HTMLElement).dataset.cardIdx!);
      (window as any).__onSelectCard?.(idx);
    });
  });
  el.querySelector("#btn-confirm")?.addEventListener("click", () => (window as any).__onConfirm?.());
  el.querySelector("#btn-clear")?.addEventListener("click", () => (window as any).__onClear?.());

  return el;
}

// ---- 翻屏遮罩 ----
export function renderFlipScreen(playerLabel: string): HTMLElement {
  const html = `
    <div class="screen active" style="align-items:center;justify-content:center;min-height:80vh;text-align:center;">
      <span style="font-size:80px;">📱</span>
      <h2 style="font-weight:900;font-size:22px;color:#7c4dff;margin-top:12px;">传给 ${playerLabel}</h2>
      <p style="color:#aaa;font-size:14px;">不要让对手看到你的选择！</p>
      <button class="btn btn-primary" style="margin-top:20px;">👀 ${playerLabel} 准备好了</button>
    </div>
  `;
  const el = renderScreen(html);
  el.querySelector("button")!.addEventListener("click", () => (window as any).__onFlipReady?.());
  return el;
}

// ---- 揭晓屏 ----
export function renderRevealScreen(state: PvPBattleState): HTMLElement {
  const c1 = state.revealCards.player1;
  const c2 = state.revealCards.player2;

  const cardHtml = (cards: HexagramCard[], label: string) => `
    <div style="flex:1;min-width:0;">
      <div style="font-weight:900;font-size:14px;text-align:center;margin-bottom:8px;color:#7c4dff;">${label}</div>
      ${cards.length === 0 ? '<div style="text-align:center;color:#aaa;">未出牌</div>' :
        cards.map(c => `
          <div style="background:white;border-radius:16px;padding:12px;margin-bottom:6px;box-shadow:0 4px 12px rgba(0,0,0,0.08);text-align:center;">
            <span class="wuxing-tag wuxing-${c.wuXing}" style="position:static;display:inline-block;margin-bottom:4px;">${c.wuXing}</span>
            <span class="card-symbol" style="font-size:24px;"><span class="trigram-upper">${c.upperTrigram}</span><span class="trigram-lower">${c.lowerTrigram}</span></span>
            <div style="font-weight:900;font-size:14px;">${c.name}</div>
            <div style="font-size:10px;color:#888;">${c.activeEffect.description}</div>
          </div>
        `).join("")}
    </div>
  `;

  const html = `
    <div class="screen active" style="gap:10px;">
      <div style="text-align:center;font-weight:900;font-size:20px;color:#7c4dff;">⚡ 揭晓！</div>
      <div style="display:flex;gap:12px;">
        ${cardHtml(c1, "🧙 玩家1")}
        <div style="align-self:center;font-size:24px;font-weight:900;color:#aaa;">VS</div>
        ${cardHtml(c2, "🤫 玩家2")}
      </div>
      <div class="log-area" style="max-height:150px;">
        ${state.log.slice(-10).map(l => `<div class="log-entry">${l}</div>`).join("")}
      </div>
      <button class="btn btn-primary" id="btn-next">▶ 继续</button>
    </div>
  `;
  const el = renderScreen(html);
  el.querySelector("#btn-next")?.addEventListener("click", () => (window as any).__onNext?.());
  return el;
}

// ---- 胜利屏 ----
export function renderPvPVictory(winner: string, state: PvPBattleState, onRestart: () => void): HTMLElement {
  const html = `
    <div class="screen active" style="align-items:center;justify-content:center;min-height:80vh;text-align:center;">
      <span style="font-size:80px;">🏆</span>
      <h2 style="font-weight:900;font-size:24px;color:#ff6d00;">${winner} 获胜！</h2>
      <p style="color:#888;">历经 ${state.turn} 回合</p>
      <p style="color:#aaa;font-size:13px;">易有太极，是生两仪。再来一局！</p>
      <button class="btn btn-primary" style="margin-top:20px;">🔄 再来一局</button>
    </div>
  `;
  const el = renderScreen(html);
  el.querySelector("button")!.addEventListener("click", onRestart);
  return el;
}

// ---- 牌组选择屏 ----
export function renderDeckSelect(onStart: (p1Deck: number[], p2Deck: number[]) => void): HTMLElement {
  const decks = [
    { name: "纯阳爆发", ids: [1, 14, 34, 43, 25, 51, 55, 13, 50, 49, 30, 21], desc: "高伤害、高阳耗", icon: "☀" },
    { name: "纯阴壁垒", ids: [2, 15, 52, 23, 27, 24, 19, 46, 36, 39, 62, 8], desc: "护盾回复、高阴耗", icon: "☽" },
    { name: "交泰平衡", ids: [11, 63, 31, 32, 17, 53, 41, 42, 59, 60, 61, 64], desc: "阴阳均衡、灵活", icon: "☯" },
  ];

  const html = `
    <div class="screen active" style="gap:12px;">
      <div style="text-align:center;font-weight:900;font-size:22px;color:#7c4dff;">🃏 选择牌组</div>
      <div style="text-align:center;font-size:13px;color:#888;">双方各选一套牌组</div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        <div style="font-weight:700;color:#7c4dff;font-size:14px;">玩家1 选择:</div>
        <div style="display:flex;gap:8px;" id="p1-decks">
          ${decks.map((d, i) => `
            <div class="reward-card" data-p1="${i}" style="flex:1;">
              <span style="font-size:28px;">${d.icon}</span>
              <div style="font-weight:900;font-size:14px;">${d.name}</div>
              <div style="font-size:10px;color:#888;">${d.desc}</div>
            </div>
          `).join("")}
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px;">
        <div style="font-weight:700;color:#ec407a;font-size:14px;">玩家2 选择:</div>
        <div style="display:flex;gap:8px;" id="p2-decks">
          ${decks.map((d, i) => `
            <div class="reward-card" data-p2="${i}" style="flex:1;">
              <span style="font-size:28px;">${d.icon}</span>
              <div style="font-weight:900;font-size:14px;">${d.name}</div>
              <div style="font-size:10px;color:#888;">${d.desc}</div>
            </div>
          `).join("")}
        </div>
      </div>
      <button class="btn btn-primary" id="btn-start-battle" disabled style="opacity:0.5;">⚔ 开始对战</button>
    </div>
  `;

  const el = renderScreen(html);
  let p1Choice = -1, p2Choice = -1;

  el.querySelectorAll("[data-p1]").forEach(card => {
    card.addEventListener("click", () => {
      el.querySelectorAll("[data-p1]").forEach(c => (c as HTMLElement).style.border = "2px solid transparent");
      (card as HTMLElement).style.border = "2px solid #7c4dff";
      (card as HTMLElement).style.boxShadow = "0 8px 24px rgba(124,77,255,0.3)";
      p1Choice = parseInt((card as HTMLElement).dataset.p1!);
      updateStartBtn();
    });
  });
  el.querySelectorAll("[data-p2]").forEach(card => {
    card.addEventListener("click", () => {
      el.querySelectorAll("[data-p2]").forEach(c => (c as HTMLElement).style.border = "2px solid transparent");
      (card as HTMLElement).style.border = "2px solid #ec407a";
      (card as HTMLElement).style.boxShadow = "0 8px 24px rgba(236,64,122,0.3)";
      p2Choice = parseInt((card as HTMLElement).dataset.p2!);
      updateStartBtn();
    });
  });

  function updateStartBtn() {
    const btn = el.querySelector("#btn-start-battle") as HTMLButtonElement;
    if (p1Choice >= 0 && p2Choice >= 0) {
      btn.disabled = false; btn.style.opacity = "1";
    }
  }

  el.querySelector("#btn-start-battle")?.addEventListener("click", () => {
    onStart(decks[p1Choice].ids, decks[p2Choice].ids);
  });

  return el;
}