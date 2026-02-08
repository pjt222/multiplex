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
    <div className="bg-gray-900 rounded-lg p-3">
      <div className="flex items-center gap-3">
        {/* Play/Stop buttons */}
        <div className="flex gap-1">
          {!animating ? (
            <button
              onClick={onPlay}
              className="px-3 py-1 bg-green-600 hover:bg-green-500 rounded text-xs font-mono"
            >
              Play
            </button>
          ) : (
            <button
              onClick={onPause}
              className="px-3 py-1 bg-yellow-600 hover:bg-yellow-500 rounded text-xs font-mono"
            >
              Pause
            </button>
          )}
          <button
            onClick={onReset}
            className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs font-mono"
          >
            Reset
          </button>
        </div>

        {/* Speed slider */}
        <div className="flex items-center gap-2 flex-1">
          <span className="text-xs text-gray-500">Speed:</span>
          <input
            type="range"
            min="50"
            max="500"
            step="50"
            value={SPEED_SLIDER_OFFSET - speed}
            onChange={(e) => onSpeedChange(SPEED_SLIDER_OFFSET - parseInt(e.target.value))}
            className="flex-1 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-xs text-gray-400 w-12">{speed}ms</span>
        </div>

        {/* Progress */}
        <span className="text-xs text-gray-500">
          {displayCount}/{totalCount}
        </span>
      </div>

      {/* Progress bar */}
      <div className="mt-2 h-1 bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-green-500 transition-all duration-100"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
