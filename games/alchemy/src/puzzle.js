export const CAPACITY = 4;

/** Returns the number of same-colour layers at the top of a tube. */
export function topRunLength(tube) {
  if (!tube.length) return 0;
  const color = tube[tube.length - 1];
  let count = 1;
  for (let i = tube.length - 2; i >= 0 && tube[i] === color; i--) count++;
  return count;
}

/** Describes a legal pour without mutating the supplied tubes. */
export function getPour(tubes, from, to) {
  if (!Number.isInteger(from) || !Number.isInteger(to)) return null;
  if (from < 0 || to < 0 || from >= tubes.length || to >= tubes.length || from === to) return null;
  const source = tubes[from];
  const target = tubes[to];
  if (!source.length || target.length >= CAPACITY) return null;
  const color = source[source.length - 1];
  if (target.length && target[target.length - 1] !== color) return null;
  const amount = Math.min(topRunLength(source), CAPACITY - target.length);
  if (amount <= 0) return null;
  return { color, amount };
}

/** Creates a copied state after a legal pour, or returns null for an illegal move. */
export function pour(tubes, from, to) {
  const move = getPour(tubes, from, to);
  if (!move) return null;
  const next = tubes.map(tube => [...tube]);
  const moved = next[from].splice(next[from].length - move.amount, move.amount);
  next[to].push(...moved);
  return next;
}

/** A solved tube is either empty or full and contains one colour only. */
export function isSolved(tubes) {
  return tubes.every(tube =>
    tube.length === 0 ||
    (tube.length === CAPACITY && tube.every(color => color === tube[0]))
  );
}

export function listLegalMoves(tubes) {
  const result = [];
  for (let from = 0; from < tubes.length; from++) {
    for (let to = 0; to < tubes.length; to++) {
      const move = getPour(tubes, from, to);
      if (move) result.push({ from, to, ...move });
    }
  }
  return result;
}

// A reinforced reactor seals automatically when its four layers match.
// Such a reactor is never needed as a source by the certified route or solver.
export const isFullUniform=t=>t.length===CAPACITY&&t.every(c=>c===t[0]);
export function gamePour(tubes,from,to,sealed=false){
  if(sealed&&tubes[from]&&isFullUniform(tubes[from]))return null;
  return pour(tubes,from,to);
}
