// Shared look & layout for the Intro composition. Everything is drawn with
// code: system fonts only, no images or remote assets.

export const FONT_FAMILY = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';

export const BACKGROUND =
  "radial-gradient(circle at 50% 35%, rgba(255, 255, 255, 0.06), transparent 60%), " +
  "linear-gradient(135deg, #0a1640 0%, #171150 50%, #2c0a47 100%)";

// Cards and bars share the same three columns so they line up vertically.
export const COLUMN_WIDTH = 380;
export const COLUMN_GAP = 60;
export const ROW_WIDTH = COLUMN_WIDTH * 3 + COLUMN_GAP * 2;

export const ACCENTS = ["#2dd4bf", "#60a5fa", "#fbbf24"] as const;
export const ACCENTS_DARK = ["#0f766e", "#1d4ed8", "#b45309"] as const;

// Vertical layout (px from the top of a 1080px frame).
export const TITLE_TOP = 80;
export const CARDS_TOP = 330;
export const CARD_HEIGHT = 190;
export const CHART_BASELINE = 960;
export const CHART_HEIGHT = 360;
