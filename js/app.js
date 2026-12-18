(() => {
  const $ = (selector) => document.querySelector(selector);
  const cells = [...document.querySelectorAll(".cell")];
  const state = {
    board:Array(9).fill(null), current:"X", mode:"ai", human:"X", difficulty:"medium",
    gameOver:false, round:1, scores:GameStorage.load().scores,
    history:GameStorage.load().history
  };
  let toastTimer;
  const other = (p) => p === "X" ? "O" : "X";
  const winningLines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const symbol = (p) => p === "X" ? "×" : "○";

  function toast(message) {
    const el=$("#toast"); el.textContent=message; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),2200);
  }
  function render() {
    cells.forEach((cell,i)=>{
      const mark=state.board[i];
      cell.textContent=mark ? symbol(mark) : "";
      cell.classList.toggle("mark-x",mark==="X");
      cell.classList.toggle("mark-o",mark==="O");
      cell.disabled=Boolean(mark)||state.gameOver||(state.mode==="ai"&&state.current!==state.human);
      cell.setAttribute("aria-label",`Square ${i+1}${mark ? `, ${mark}` : ", empty"}`);
    });
    $("#turnSymbol").textContent=symbol(state.current);
    $("#turnSymbol").className=`turn-symbol ${state.current==="X"?"x-symbol":"o-symbol"}`;
    $("#turnText").textContent=state.gameOver ? "Match complete" : (state.mode==="ai"&&state.current!==state.human ? "Computer thinking…" : (state.mode==="ai" ? "Your turn" : `Player ${state.current}'s turn`));
    $("#modeTitle").textContent=state.mode==="ai"?"You vs Computer":"Player X vs Player O";
    $("#roundLabel").textContent=`ROUND ${String(state.round).padStart(2,"0")}`;
    $("#difficultyWrap").hidden=state.mode!=="ai";
    $("#scoreX").textContent=state.scores.X; $("#scoreO").textContent=state.scores.O; $("#scoreDraw").textContent=state.scores.draw;
    const total=state.scores.X+state.scores.O+state.scores.draw;
    const rate=total ? Math.round(state.scores.X/total*100) : 0;
    $("#winRate").textContent=`${rate}%`; $("#winRateBar").style.width=`${rate}%`;
    renderHistory();
  }
  function renderHistory() {
    const list=$("#historyList");
    if(!state.history.length){list.innerHTML='<p class="empty-history">Your match history will appear here.</p>';return;}
    list.innerHTML=state.history.slice(0,6).map(item=>`<div class="history-item"><span class="history-result">${escapeHTML(item.result)}</span><span>${escapeHTML(item.mode)} · ${escapeHTML(item.time)}</span></div>`).join("");
  }
  function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function play(index) {
    if(state.gameOver||state.board[index]||(state.mode==="ai"&&state.current!==state.human)) return;
    state.board[index]=state.current;
    const result=TicTacToeAI.winner(state.board);
    if(result){finish(result);return;}
    state.current=other(state.current); render();
    if(state.mode==="ai"&&state.current!==state.human) {
      cells.forEach(c=>c.disabled=true);
      window.setTimeout(()=>{
        if(state.gameOver)return;
        const move=TicTacToeAI.chooseMove(state.board,other(state.human),state.human,state.difficulty);
        if(move!==null) playAI(move);
      },420);
    }
  }
  function playAI(index) {
    state.board[index]=other(state.human);
    const result=TicTacToeAI.winner(state.board);
    if(result){finish(result);return;}
    state.current=state.human; render();
  }
  function finish(result) {
    state.gameOver=true;
    const line=winningLines.find(items=>items.every(i=>state.board[i]===result));
    if(result==="draw"){state.scores.draw++;toast("It's a draw! Good game.");}
    else {
      state.scores[result]++;
      if(line) line.forEach(i=>cells[i].classList.add("winning"));
      const message=state.mode==="ai" ? (result===state.human?"You won the round!":"Computer won this round.") : `Player ${result} wins the round!`;
      toast(message);
    }
    const label=result==="draw"?"Draw":state.mode==="ai"?(result===state.human?"You won":"Computer won"):`Player ${result} won`;
    state.history.unshift({result:label,mode:state.mode==="ai"?"VS AI":"2 PLAYERS",time:new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})});
    state.history=state.history.slice(0,10);
    GameStorage.save(state); render();
  }
  function newRound() {
    state.board=Array(9).fill(null);state.current="X";state.gameOver=false;state.round++;
    cells.forEach(c=>c.classList.remove("winning"));render();
    if(state.mode==="ai"&&state.human==="O") {
      state.current="X";render();
      window.setTimeout(()=>{if(!state.gameOver)playAI(TicTacToeAI.chooseMove(state.board,"X","O",state.difficulty));},350);
    }
  }
  function resetScores() {
    state.scores={X:0,O:0,draw:0};state.history=[];GameStorage.save(state);
    newRound();state.round=1;render();toast("Scores and history reset.");
  }
  function changeMode(mode) {
    state.mode=mode;document.querySelectorAll("[data-mode]").forEach(b=>b.classList.toggle("active",b.dataset.mode===mode));
    newRound();
  }
  cells.forEach(cell=>cell.addEventListener("click",()=>play(Number(cell.dataset.index))));
  document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>changeMode(b.dataset.mode)));
  document.querySelectorAll("[data-symbol]").forEach(b=>b.addEventListener("click",()=>{
    state.human=b.dataset.symbol;document.querySelectorAll("[data-symbol]").forEach(x=>x.classList.toggle("selected",x===b));newRound();
  }));
  $("#difficulty").addEventListener("change",e=>{state.difficulty=e.target.value;toast(`Difficulty: ${e.target.options[e.target.selectedIndex].text}`);});
  $("#newRoundBtn").addEventListener("click",newRound);
  $("#resetBtn").addEventListener("click",resetScores);
  $("#clearHistoryBtn").addEventListener("click",()=>{state.history=[];GameStorage.save(state);render();toast("Match history cleared.");});
  $("#themeBtn").addEventListener("click",()=>document.body.classList.toggle("light"));
  document.addEventListener("keydown",e=>{
    if(/^[1-9]$/.test(e.key)) play(Number(e.key)-1);
    if(e.key.toLowerCase()==="r") newRound();
  });
  render();
  if(state.mode==="ai"&&state.human==="O") newRound();
})();