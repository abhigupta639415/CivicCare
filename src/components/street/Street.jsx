import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, Pause, Play, RotateCcw } from "lucide-react";
import CategoryIcon from "../CategoryIcon";
import { prefersReducedMotion } from "../Motion";
import StreetArt from "./StreetArt";

// Where each pin points, in the units of the drawing (1000 x 620).
const PROBLEMS = [
  { id: "pothole", category: "Pothole / Roads", x: 790, y: 356 },
  { id: "light", category: "Streetlight / Electrical", x: 372, y: 82 },
  { id: "water", category: "Water Leakage", x: 480, y: 436 },
  { id: "garbage", category: "Garbage / Sanitation", x: 246, y: 272 },
  { id: "drain", category: "Drainage", x: 914, y: 532 },
];

const BROKEN = Object.fromEntries(PROBLEMS.map(({ id }) => [id, "broken"]));
const TO_DEPARTMENT_MS = 1100;
const NEXT_MS = 3000;

/** The product in one picture: point at what is broken, and see it reported, sent on and fixed. */
export default function Street() {
  const { t } = useTranslation();
  const [state, setState] = useState(BROKEN);
  const [current, setCurrent] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false); // Stops everything that moves by itself
  const fixing = useRef({});

  const fixedCount = PROBLEMS.filter(({ id }) => state[id] === "fixed").length;
  const isAllFixed = fixedCount === PROBLEMS.length;

  const report = useCallback((id) => {
    clearTimeout(fixing.current[id]);
    setCurrent(id);
    setState((now) => ({ ...now, [id]: "sent" }));
    fixing.current[id] = setTimeout(() => setState((now) => ({ ...now, [id]: "fixed" })), TO_DEPARTMENT_MS);
  }, []);

  const breakAgain = useCallback((ids) => {
    ids.forEach((id) => clearTimeout(fixing.current[id]));
    setState((now) => ({ ...now, ...Object.fromEntries(ids.map((id) => [id, "broken"])) }));
    setCurrent(null);
  }, []);

  useEffect(() => {
    const timers = fixing.current;
    if (!prefersReducedMotion()) setIsPlaying(true);
    return () => Object.values(timers).forEach(clearTimeout);
  }, []);

  // Goes through the five once, then stops.
  useEffect(() => {
    if (!isPlaying) return undefined;
    const next = PROBLEMS.find(({ id }) => state[id] === "broken");
    if (!next) {
      const timer = setTimeout(() => setIsPlaying(false), TO_DEPARTMENT_MS);
      return () => clearTimeout(timer);
    }
    const isFirst = PROBLEMS.every(({ id }) => state[id] === "broken");
    const timer = setTimeout(() => report(next.id), isFirst ? 1900 : NEXT_MS - TO_DEPARTMENT_MS);
    return () => clearTimeout(timer);
  }, [isPlaying, state, report]);

  function handlePin(id) {
    setIsPlaying(false);
    setIsPaused(false);
    if (state[id] === "fixed") breakAgain([id]);
    else report(id);
  }

  function handleControl() {
    setIsPaused(isPlaying);
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (isAllFixed) breakAgain(PROBLEMS.map(({ id }) => id));
    setIsPlaying(true);
  }

  const now = current && state[current] !== "broken" ? current : null;
  const step = now ? (state[now] === "fixed" ? 2 : 1) : 0;
  const ControlIcon = isPlaying ? Pause : isAllFixed ? RotateCcw : Play;

  return (
    <div className="street" data-paused={isPaused} {...Object.fromEntries(PROBLEMS.map(({ id }) => [`data-${id}`, state[id]]))}>
      <div className="street__stage">
        <StreetArt />
        {PROBLEMS.map(({ id, category, x, y }, index) => (
          <button
            key={id}
            type="button"
            className="pin"
            data-state={state[id]}
            style={{ left: `${x / 10}%`, top: `${(y / 620) * 100}%`, "--i": index }}
            onClick={() => handlePin(id)}
            aria-label={t(state[id] === "fixed" ? "street.pinFixed" : "street.pinBroken", { what: t(`street.${id}.name`) })}
          >
            <span className="pin__body">
              {state[id] === "fixed" ? <Check size={20} strokeWidth={3} aria-hidden="true" /> : <CategoryIcon category={category} size={20} strokeWidth={2.1} />}
            </span>
          </button>
        ))}
      </div>

      <div className="street__caption">
        <div aria-live="polite" className="street__story">
          <p className="street__title">
            {isAllFixed && step === 2 && !isPlaying ? t("street.allFixed") : now ? t(`street.${now}.title`) : t("street.start")}
          </p>
          <ol className="street__steps">
            {[t("street.reported"), now ? t(`street.${now}.sent`) : t("street.sent"), t("street.fixed")].map((label, index) => (
              <li key={index} data-done={Boolean(now) && index <= step}>
                {label}
              </li>
            ))}
          </ol>
        </div>
        <button type="button" className="icon-btn street__control" onClick={handleControl} aria-label={t(isPlaying ? "street.pause" : isAllFixed ? "street.replay" : "street.play")}>
          <ControlIcon size={18} strokeWidth={2.25} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
