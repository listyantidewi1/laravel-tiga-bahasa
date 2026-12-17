import { Group, Rect, Text, Rectangle } from "react-native";
import { interpolate } from "remotion";

const BACKGROUND_START = "#0a0a2e"; // Deep blue
const BACKGROUND_END = "#2d006b"; // Deep purple;

// Helper: interpolate between two values
const interpolate = (value, inMin, inMax, outMin, outMax) => {
  return outMin + (outMax - outMin) * ((value - inMin) / (inMax - inMin));
};

export const Intro: React.FC = () => {
  // Remotion will provide the canvas/context, so we don't need to import Canvas
  return null;
};