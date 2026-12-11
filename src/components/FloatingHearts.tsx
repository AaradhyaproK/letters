"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

interface FloatingHeartsProps {
  count?: number;
}

export function FloatingHearts({ count = 14 }: FloatingHeartsProps) {
  const hearts = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${(i * 7.3 + 4) % 94}%`,
      size: 14 + (i % 4) * 6,
      duration: 7 + (i % 5) * 2.2,
      delay: (i % 6) * 0.9,
      opacity: 0.2 + (i % 3) * 0.14,
    }));
  }, [count]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {hearts.map((h) => (
        <motion.div
          key={h.id}
          initial={{ y: "105vh", opacity: 0, rotate: -10 }}
          animate={{
            y: "-12vh",
            opacity: [0, h.opacity, h.opacity, 0],
            rotate: [0, 15, -15, 10],
          }}
          transition={{
            duration: h.duration,
            delay: h.delay,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{
            left: h.left,
            fontSize: `${h.size}px`,
          }}
          className="absolute text-rose-400 select-none"
        >
          ♥
        </motion.div>
      ))}
    </div>
  );
}
