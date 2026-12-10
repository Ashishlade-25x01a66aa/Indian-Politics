import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  className = '',
}) => {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const start = display;
    const diff = value - start;
    if (Math.abs(diff) < 0.01) {
      setDisplay(value);
      return;
    }
    const duration = 420;
    const startTime = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(start + diff * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <span className={className}>
      {prefix}
      {decimals > 0 ? display.toFixed(decimals) : Math.round(display).toLocaleString()}
      {suffix}
    </span>
  );
};

interface StatBarProps {
  label: string;
  value: number;
  max?: number;
  colorClass?: string;
}

export const StatBar: React.FC<StatBarProps> = ({
  label,
  value,
  max = 100,
  colorClass = 'from-saffron-500 to-gold-400',
}) => {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[11px]">
        <span className="text-slate-400">{label}</span>
        <span className="text-slate-100 font-semibold">{Math.round(value)}/{max}</span>
      </div>
      <div className="h-2 rounded-full bg-navy-950 border border-slate-800 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className={`h-full rounded-full bg-gradient-to-r ${colorClass}`}
        />
      </div>
    </div>
  );
};

interface RadialGaugeProps {
  value: number;
  max?: number;
  label: string;
  color?: string;
  size?: number;
}

export const RadialGauge: React.FC<RadialGaugeProps> = ({
  value,
  max = 100,
  label,
  color = '#f97316',
  size = 76,
}) => {
  const r = (size - 12) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(1, Math.max(0, value / max));

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="#1a2742"
            strokeWidth="6"
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: circ * (1 - pct) }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
          />
        </svg>
        <span className="absolute text-xs font-bold text-slate-100">{Math.round(value)}%</span>
      </div>
      <span className="text-[11px] text-slate-400 text-center leading-tight">{label}</span>
    </div>
  );
};

interface ParliamentHemicycleProps {
  partySeats: Record<string, number>;
  partyColors: Record<string, string>;
  partyNames: Record<string, string>;
  totalSeats: number;
  majorityMark: number;
}

export const ParliamentHemicycle: React.FC<ParliamentHemicycleProps> = ({
  partySeats,
  partyColors,
  partyNames,
  totalSeats,
  majorityMark,
}) => {
  // Build visual hemicycle dots (up to 180 dots scaled proportionally for crisp rendering)
  const dotBudget = Math.min(totalSeats, 160);
  const sorted = Object.entries(partySeats)
    .filter(([, s]) => s > 0)
    .sort((a, b) => b[1] - a[1]);

  const dots: Array<{ color: string; party: string }> = [];
  sorted.forEach(([pid, seats]) => {
    const count = Math.max(1, Math.round((seats / Math.max(1, totalSeats)) * dotBudget));
    for (let i = 0; i < count; i++) {
      dots.push({ color: partyColors[pid] ?? '#64748b', party: partyNames[pid] ?? pid });
    }
  });

  const rows = 5;
  const positionedDots: Array<{ x: number; y: number; color: string; party: string }> = [];
  let idx = 0;
  for (let row = 0; row < rows && idx < dots.length; row++) {
    const radius = 58 + row * 17;
    const rowCapacity = Math.round((dots.length / rows) * (0.65 + row * 0.17));
    const countInRow = row === rows - 1 ? dots.length - idx : Math.min(rowCapacity, dots.length - idx);
    for (let j = 0; j < countInRow; j++) {
      const angle = Math.PI - (countInRow <= 1 ? 0.5 : j / (countInRow - 1)) * Math.PI;
      const x = 160 + Math.cos(angle) * radius;
      const y = 148 - Math.sin(angle) * radius;
      positionedDots.push({ x, y, ...dots[idx++] });
    }
  }

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 320 165" className="w-full max-w-[340px]">
        {positionedDots.map((d, i) => (
          <motion.circle
            key={i}
            cx={d.x}
            cy={d.y}
            r={3.5}
            fill={d.color}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: i * 0.004, duration: 0.25 }}
          >
            <title>{d.party}</title>
          </motion.circle>
        ))}
        <text x="160" y="142" textAnchor="middle" fill="#fde047" fontSize="14" fontWeight="700">
          {totalSeats} Seats
        </text>
        <text x="160" y="157" textAnchor="middle" fill="#94a3b8" fontSize="10">
          Majority: {majorityMark}
        </text>
      </svg>
    </div>
  );
};
