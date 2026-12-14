import { motion, useReducedMotion } from "motion/react";

const PIECES: Array<[number, number, string]> = [
  [-90, -80, "#d99169"],
  [-55, -120, "#ffbd91"],
  [-20, -95, "#beb6f4"],
  [30, -120, "#d99169"],
  [75, -85, "#ffbd91"],
  [100, -35, "#beb6f4"],
  [-105, -25, "#beb6f4"],
  [50, -65, "#653844"],
];

export function Confetti() {
  const reduced = useReducedMotion();
  if (reduced) return null;
  return (
    <div className="pointer-events-none absolute left-1/2 top-16 z-20" aria-hidden="true">
      {PIECES.map(([x, y, color], index) => (
        <motion.i
          key={index}
          className="absolute block h-2.5 w-1.5 rounded-sm"
          style={{ backgroundColor: color }}
          initial={{ opacity: 0, x: 0, y: 0, rotate: 0 }}
          animate={{ opacity: [0, 1, 1, 0], x, y: [0, y, y + 110], rotate: 240 + index * 30 }}
          transition={{ duration: 1.25, delay: index * 0.025, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}
