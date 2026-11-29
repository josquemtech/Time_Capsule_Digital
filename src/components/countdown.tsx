"use client";

import { useEffect, useState } from "react";
import { durationLabel, splitDuration } from "@/lib/time";

export function Countdown({ target, created }: { target: string; created?: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (now === null) {
    return (
      <div aria-hidden="true">
        <div className="skeleton" />
        <div className="skeleton" />
      </div>
    );
  }

  const parts = splitDuration(target, now);
  const units = [
    ["jours", parts.days],
    ["heures", parts.hours],
    ["min", parts.minutes],
    ["sec", parts.seconds],
  ] as const;
  const start = created ? new Date(created).getTime() : now;
  const end = new Date(target).getTime();
  const progress = parts.done ? 1 : Math.min(1, Math.max(0, (now - start) / Math.max(end - start, 1)));
  const radius = 48;
  const circumference = 2 * Math.PI * radius;

  return (
    <div>
      <div className="ring-wrap">
        <svg width="130" height="130" viewBox="0 0 130 130" role="img" aria-hidden="true">
          <defs>
            <linearGradient id="liquidGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f6d365" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
            <filter id="liquidGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <circle
            cx="65"
            cy="65"
            r={radius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth="4"
          />
          <circle
            cx="65"
            cy="65"
            r={radius}
            fill="none"
            stroke="url(#liquidGrad)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            transform="rotate(-90 65 65)"
            filter="url(#liquidGlow)"
            style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.16, 1, 0.3, 1)" }}
          />
        </svg>
      </div>
      <div className="digits" role="timer" aria-label={durationLabel(target, now)} tabIndex={0}>
        {units.map(([label, value]) => (
          <div className="digit" key={label}>
            <b>{String(value).padStart(2, "0")}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
