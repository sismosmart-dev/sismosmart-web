/**
 * Pulse-S mark: two S hooks that are 180° rotations of each other around the
 * centre of a 64 × 64 grid, with a seismic trace passing between them.
 * Shared by the interface and the generated public assets.
 */
export const brandGeometry = {
  top: "M16 22C16 14.82 21.82 9 29 9H49",
  bottom: "M48 42C48 49.18 42.18 55 35 55H15",
  wave: "M7 32H19L23 38L29 20L35 44L41 26L45 32H57",
  hookWidth: 7,
  waveWidth: 3.8,
  compactWave: "M7 32H21L28 21L36 43L43 32H57",
  compactHookWidth: 8,
  compactWaveWidth: 5,
  /** Blue hooks and green wave on light surfaces and paper. */
  hookColor: "#1d3f8f",
  waveColor: "#22a04a",
  /** The navy disappears on dark surfaces, so the hooks switch to a light blue. */
  inverseHookColor: "#5b8ff0",
  wordmarkColor: "#0b1f1a",
  inverseWordmarkColor: "#eaf5ec",
} as const;
