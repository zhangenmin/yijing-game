// 浮动粒子背景
export function createParticles() {
  const container = document.getElementById("particles")!;
  const colors = ["#f48fb1", "#ce93d8", "#90caf9", "#80deea", "#ffe082", "#a5d6a7", "#ffab91"];
  for (let i = 0; i < 20; i++) {
    const p = document.createElement("div");
    p.className = "particle";
    const size = 6 + Math.random() * 14;
    p.style.width = size + "px";
    p.style.height = size + "px";
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    p.style.left = Math.random() * 100 + "%";
    p.style.top = Math.random() * 100 + "%";
    p.style.animationDelay = Math.random() * 6 + "s";
    p.style.animationDuration = 4 + Math.random() * 6 + "s";
    container.appendChild(p);
  }
}