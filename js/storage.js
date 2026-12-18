// Small persistence layer. Handles older or malformed saved data safely.
const GameStorage = (() => {
  const KEY = "ticTacToeArena_v1";
  const empty = () => ({ scores:{X:0,O:0,draw:0}, history:[] });
  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY));
      if (!data || !data.scores || !Array.isArray(data.history)) return empty();
      return { scores:{X:Number(data.scores.X)||0,O:Number(data.scores.O)||0,draw:Number(data.scores.draw)||0}, history:data.history.slice(0,10) };
    } catch { return empty(); }
  }
  function save(data) { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* Storage may be disabled. */ } }
  return { load, save, empty };
})();