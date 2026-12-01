import { useEffect } from "react";

import confetti from "canvas-confetti";

const BURST_COUNT = 5;
const BURST_INTERVAL_IN_MS = 600;

const fireBurst = () => {
  const options: confetti.Options = {
    particleCount: 80,
    spread: 70,
    startVelocity: 55,
    disableForReducedMotion: true,
  };

  confetti({ ...options, angle: 60, origin: { x: 0, y: 0.7 } });
  confetti({ ...options, angle: 120, origin: { x: 1, y: 0.7 } });
  confetti({ ...options, spread: 360, startVelocity: 35, origin: { y: 0.4 } });
};

export const useConfetti = (isActive: boolean) => {
  useEffect(() => {
    if (!isActive) return;

    let bursts = 1;

    fireBurst();

    const interval = setInterval(() => {
      if (bursts === BURST_COUNT) {
        clearInterval(interval);
        return;
      }

      bursts += 1;
      fireBurst();
    }, BURST_INTERVAL_IN_MS);

    return () => {
      clearInterval(interval);
      confetti.reset();
    };
  }, [isActive]);
};
