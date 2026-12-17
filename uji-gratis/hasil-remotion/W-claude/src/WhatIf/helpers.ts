import { interpolate, random } from "remotion";

// interpolate yang selalu di-clamp di kedua ujung
export const ip = (
  f: number,
  input: number[],
  output: number[],
  easing?: (t: number) => number,
) =>
  interpolate(f, input, output, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

// squash & stretch yang menjaga "volume": tinggi naik -> lebar mengecil
export const stretch = (s: number) => ({ sx: 1 / Math.sqrt(s), sy: s });

// getaran acak tapi deterministik per frame
export const jitter = (frame: number, seed: string, amp: number) => ({
  x: (random(`${seed}-x-${frame}`) - 0.5) * 2 * amp,
  y: (random(`${seed}-y-${frame}`) - 0.5) * 2 * amp,
});

export const C = {
  outline: "#3b1f10",
  fur: "#f7a134",
  furDark: "#d9701a",
  cream: "#fff3dc",
  pink: "#ff8fa3",
  mouth: "#7a1f2b",
  tongue: "#ff6b81",
  ink: "#1d1d2b",
};

// garis atas meja (bagian tubuh Oyen di bawah garis ini tertutup meja)
export const DESK_TOP = 796;

// font sistem (tidak mengunduh apa pun)
export const FONT_TITLE = "'Arial Black', 'Segoe UI Black', Impact, sans-serif";
export const FONT_COMIC =
  "'Comic Sans MS', 'Segoe Print', 'Trebuchet MS', sans-serif";
export const FONT_MONO = "Consolas, 'Cascadia Mono', 'Courier New', monospace";
