/** Normalised geometry shared by the Android mark and the motion study. */
export const JET_RATIO = 1.86;
export const CRUISE_MS = 1200;
export const LAUNCH_MS = 950;
export const ENTRY = 0.49;
export const launchTimes = [0, 0.11, 0.19, 0.27, 0.35, 0.43, 0.4899, ENTRY, 0.62, 0.76, 0.89, 1];
export const cruiseTimes = [0, 0.18, 0.39, 0.6, 0.75, 0.85, 1];
export const drift = [0, 0.04, 0.02, -0.04, -0.08, 0.07, 0];
export const thrust = [0.73, 0.98, 0.7, 0.92, 0.55, 1, 0.73];
export const trails = [
  { y: 0.087, length: 0.71, offset: 0.07, alpha: 0.78 },
  { y: 0.438, length: 0.99, offset: 0.28, alpha: 1 },
  { y: 0.55, length: 0.87, offset: 0.54, alpha: 1 },
  { y: 0.90, length: 0.64, offset: 0.77, alpha: 0.78 },
];

/** The discontinuity is offscreen. Never interpolate a flight backwards across the toolbar. */
export const flightPath = (left: number, right: number, height: number) =>
  [0, -height * 0.12, 0, right * 0.09, right * 0.34, right * 0.74, right, -left, -left * 0.44,
    -left * 0.14, -left * 0.025, 0];
