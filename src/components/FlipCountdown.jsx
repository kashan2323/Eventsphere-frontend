import { useEffect, useMemo, useRef, useState } from "react";

const pad = (value) => String(Math.max(0, value)).padStart(2, "0");
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function getRemaining(targetTime) {
  const total = Math.max(0, targetTime - Date.now());
  return {
    total,
    days: Math.floor(total / DAY),
    hours: Math.floor((total / HOUR) % 24),
    minutes: Math.floor((total / MINUTE) % 60),
    seconds: Math.floor((total / SECOND) % 60),
  };
}

function FlipUnit({ value, label }) {
  const digits = pad(value);
  return (
    <div className="flip-unit">
      <div className="flip-box">
        <span key={digits} className="flip-digit">
          {digits}
        </span>
      </div>
      <small className="flip-label">{label}</small>
    </div>
  );
}

export default function FlipCountdown({ targetDate, onComplete }) {
  const targetTime = useMemo(
    () =>
      typeof targetDate === "string" || targetDate instanceof Date
        ? new Date(targetDate).getTime()
        : NaN,
    [targetDate],
  );
  const [remaining, setRemaining] = useState(() =>
    Number.isNaN(targetTime)
      ? { total: 0, days: 0, hours: 0, minutes: 0, seconds: 0 }
      : getRemaining(targetTime),
  );
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  useEffect(() => {
    if (Number.isNaN(targetTime)) return undefined;
    const tick = () => {
      const next = getRemaining(targetTime);
      setRemaining(next);
      if (next.total <= 0) {
        if (!completedRef.current) {
          completedRef.current = true;
          onCompleteRef.current?.();
        }
        window.clearInterval(interval);
      }
    };
    const interval = window.setInterval(tick, 1000);
    tick();
    return () => window.clearInterval(interval);
  }, [targetTime]);

  if (Number.isNaN(targetTime)) return null;

  if (remaining.total <= 0) {
    return (
      <div className="flip-live" role="status">
        <span className="flip-live-dot" aria-hidden="true" />
        Live now
      </div>
    );
  }

  return (
    <div
      className="flip-countdown"
      role="timer"
      aria-label={`${remaining.days} days, ${remaining.hours} hours, ${remaining.minutes} minutes and ${remaining.seconds} seconds until the event starts`}
    >
      <FlipUnit value={remaining.days} label="days" />
      <FlipUnit value={remaining.hours} label="hrs" />
      <FlipUnit value={remaining.minutes} label="min" />
      <FlipUnit value={remaining.seconds} label="sec" />
    </div>
  );
}
