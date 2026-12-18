// Minimax AI: Hard mode is unbeatable when it plays optimally.
const TicTacToeAI = (() => {
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function winner(board) {
    for (const line of wins) {
      const [a,b,c] = line;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
    }
    return board.every(Boolean) ? "draw" : null;
  }
  function minimax(board, depth, maximizing, ai, human) {
    const result = winner(board);
    if (result === ai) return 10 - depth;
    if (result === human) return depth - 10;
    if (result === "draw") return 0;
    let best = maximizing ? -Infinity : Infinity;
    for (let i=0;i<9;i++) if (!board[i]) {
      board[i] = maximizing ? ai : human;
      const score = minimax(board, depth+1, !maximizing, ai, human);
      board[i] = null;
      best = maximizing ? Math.max(best, score) : Math.min(best, score);
    }
    return best;
  }
  function bestMove(board, ai, human) {
    let bestScore = -Infinity, move = null;
    for (let i=0;i<9;i++) if (!board[i]) {
      board[i] = ai;
      const score = minimax(board, 0, false, ai, human);
      board[i] = null;
      if (score > bestScore) { bestScore = score; move = i; }
    }
    return move;
  }
  function chooseMove(board, ai, human, difficulty) {
    const available = board.map((v,i)=>v ? null : i).filter(v=>v!==null);
    if (!available.length) return null;
    if (difficulty === "easy") return available[Math.floor(Math.random()*available.length)];
    if (difficulty === "medium") {
      // Tactical: take a win, block an immediate loss, otherwise mix strategy and randomness.
      for (const i of available) { const copy=[...board]; copy[i]=ai; if(winner(copy)===ai) return i; }
      for (const i of available) { const copy=[...board]; copy[i]=human; if(winner(copy)===human) return i; }
      if (Math.random() < .45) return bestMove([...board],ai,human);
      return available[Math.floor(Math.random()*available.length)];
    }
    return bestMove([...board], ai, human);
  }
  return { winner, chooseMove, bestMove };
})();