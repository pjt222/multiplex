'use client';

// Speed slider inversion offset: min (50) + max (500) = 550
const SPEED_SLIDER_OFFSET = 550;

interface AnimationControlsProps {
  animating: boolean;
  speed: number;
  visibleCount: number;
  totalCount: number;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
}

export function AnimationControls({
  animating,
  speed,
  visibleCount,
  totalCount,
  onPlay,
  onPause,
  onReset,
  onSpeedChange,
}: AnimationControlsProps) {
  const displayCount = visibleCount === Infinity ? totalCount : visibleCount;
  const progress = visibleCount === Infinity ? 100 : Math.round((visibleCount / totalCount) * 100);

  return (
    <div className="panel rounded-lg p-3">
      <div className="flex items-center gap-3">
        {/* Play/Stop buttons */}
        <div className="flex gap-1">
          {!animating ? (
            <button
              onClick={onPlay}
              aria-label="Play animation"
              className="px-3 py-1 min-h-[44px] bg-accent/20 text-accent border border-accent/40 hover:bg-accent/30 rounded text-xs font-display uppercase tracking-wider transition-all"
            >
              Play
            </button>
          ) : (
            <button
              onClick={onPause}
              aria-label="Pause animation"
              className="px-3 py-1 min-h-[44px] bg-yellow-500/20 text-yellow-400 border border-yellow-500/40 hover:bg-yellow-500/30 rounded text-xs font-display uppercase tracking-wider transition-all"
            >
              Pause
            </button>
          )}
          <button
            onClick={onReset}
            aria-label="Reset animation"
            className="px-3 py-1 min-h-[44px] bg-white/[0.06] text-text-muted border border-border-panel hover:border-accent/30 hover:text-accent rounded text-xs font-display uppercase tracking-wider transition-all"
          >
            Reset
          </button>
        </div>

        {/* Speed slider */}
        <div className="flex items-center gap-2 flex-1">
          <label htmlFor="speed-slider" className="text-xs text-text-muted font-display uppercase tracking-wider">Speed:</label>
          <input
            id="speed-slider"
            type="range"
            min="50"
            max="500"
            step="50"
            value={SPEED_SLIDER_OFFSET - speed}
            onChange={(e) => onSpeedChange(SPEED_SLIDER_OFFSET - parseInt(e.target.value))}
            className="flex-1"
          />
          <span className="text-xs text-text-muted w-12">{speed}ms</span>
        </div>

        {/* Progress */}
        <span className="text-xs text-text-muted">
          {displayCount}/{totalCount}
        </span>
      </div>

      {/* Progress bar */}
      <div className="mt-2 h-1 bg-white/[0.06] rounded-full overflow-hidden">
        <div
          className="h-full bg-accent transition-all duration-100"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
