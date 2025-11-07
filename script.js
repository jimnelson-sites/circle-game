const els = {
  step: document.getElementById("step"),
  start: document.getElementById("start"),
  target: document.getElementById("target"),
  autoflip: document.getElementById("autoflip"),
  players: document.getElementById("players"),
  startBtn: document.getElementById("startBtn"),
  callBtn: document.getElementById("callBtn"),
  switchBtn: document.getElementById("switchBtn"),
  resetBtn: document.getElementById("resetBtn"),
  current: document.getElementById("current"),
  direction: document.getElementById("direction"),
  calls: document.getElementById("calls"),
  nextPlayer: document.getElementById("nextPlayer"),
  remainingCount: document.getElementById("remainingCount"),
  playerList: document.getElementById("playerList"),
  history: document.getElementById("history"),
  exportBtn: document.getElementById("exportBtn"),
  clearHistoryBtn: document.getElementById("clearHistoryBtn"),
};

let state = {
  current: null,
  step: 5,
  direction: 1, // 1 forward, -1 backward
  calls: 0,
  target: 100,
  autoflipEvery: 0,
  players: [], // {name, out:boolean}
  turnIndex: 0,
  history: [],
};

function renderStatus() {
  els.current.textContent = state.current ?? "—";
  els.direction.textContent = state.direction === 1 ? "Forward" : "Backward";
  els.calls.textContent = state.calls;
  const alive = state.players.filter(p => !p.out);
  els.remainingCount.textContent = alive.length;
  els.nextPlayer.textContent = alive.length ? alive[state.turnIndex % alive.length].name : "—";
}

function renderPlayers() {
  els.playerList.innerHTML = "";
  state.players.forEach((p, idx) => {
    const li = document.createElement("li");
    li.className = p.out ? "out" : "";
    li.innerHTML = `<span>${p.name}</span>`;
    const btn = document.createElement("button");
    btn.textContent = p.out ? "Reinstate" : "Eliminate";
    btn.addEventListener("click", () => {
      p.out = !p.out;
      if (!p.out && state.turnIndex >= state.players.length) state.turnIndex = 0;
      renderPlayers();
      renderStatus();
    });
    li.appendChild(btn);
    els.playerList.appendChild(li);
  });
}

function addHistory(entry) {
  state.history.push(entry);
  const li = document.createElement("li");
  li.textContent = entry;
  els.history.appendChild(li);
  els.history.scrollTop = els.history.scrollHeight;
}

function startGame() {
  state.step = Math.max(1, parseInt(els.step.value || "5", 10));
  state.current = parseInt(els.start.value || "0", 10);
  state.target = parseInt(els.target.value || "100", 10);
  state.autoflipEvery = Math.max(0, parseInt(els.autoflip.value || "0", 10));
  const list = (els.players.value || "")
    .split(",")
    .map(s => s.trim())
    .filter(Boolean);
  state.players = list.map(n => ({ name: n, out: false }));
  state.turnIndex = 0;
  state.calls = 0;
  state.history = [];
  els.history.innerHTML = "";
  renderPlayers();
  renderStatus();

  els.callBtn.disabled = false;
  els.switchBtn.disabled = false;
}

function callNext() {
  if (!state.players.filter(p => !p.out).length) return;
  // Who is up?
  const alive = state.players.filter(p => !p.out);
  const player = alive[state.turnIndex % alive.length];
  // Compute value
  state.current = state.current + state.direction * state.step;
  state.calls += 1;
  addHistory(`${player.name}: ${state.current}`);

  // Elimination check
  if (state.current === state.target) {
    player.out = true;
    addHistory(`🔻 ${player.name} hits ${state.target} and sits.`);
    // Winner check
    const remaining = state.players.filter(p => !p.out);
    if (remaining.length === 1) {
      addHistory(`🏆 ${remaining[0].name} wins!`);
      els.callBtn.disabled = true;
      els.switchBtn.disabled = true;
    }
  } else {
    // advance to next alive
    state.turnIndex = (state.turnIndex + 1) % alive.length;
  }

  // Auto flip
  if (state.autoflipEvery && state.calls % state.autoflipEvery === 0) {
    flipDirection();
    addHistory("↔️ Auto‑Switch!");
  }

  renderPlayers();
  renderStatus();
}

function flipDirection() {
  state.direction *= -1;
  renderStatus();
}

function resetGame() {
  state = {
    current: null,
    step: 5,
    direction: 1,
    calls: 0,
    target: 100,
    autoflipEvery: 0,
    players: [],
    turnIndex: 0,
    history: [],
  };
  els.history.innerHTML = "";
  els.playerList.innerHTML = "";
  els.callBtn.disabled = true;
  els.switchBtn.disabled = true;
  renderStatus();
}

function exportHistory() {
  const blob = new Blob([state.history.join("\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "circle-game-history.txt";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

els.startBtn.addEventListener("click", startGame);
els.callBtn.addEventListener("click", callNext);
els.switchBtn.addEventListener("click", flipDirection);
els.resetBtn.addEventListener("click", resetGame);
els.exportBtn.addEventListener("click", exportHistory);
els.clearHistoryBtn.addEventListener("click", () => { state.history = []; els.history.innerHTML = ""; });
renderStatus();
