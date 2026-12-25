import React, { createContext, useContext } from 'react';
import { Pause, Play, SkipForward, X } from 'lucide-react';
import { GuidedTourController } from '../utils/guidedTour';

const GuidedTourContext = createContext<GuidedTourController | null>(null);

export const GuidedTourProvider: React.FC<{
  controller: GuidedTourController;
  children: React.ReactNode;
}> = ({ controller, children }) => (
  <GuidedTourContext.Provider value={controller}>{children}</GuidedTourContext.Provider>
);

export function useGuidedTourContext(): GuidedTourController | null {
  return useContext(GuidedTourContext);
}

/**
 * Compact Apple frosted-glass Pause / Resume pill displayed inside active cards ONLY
 * when the optional Guided Tour is running. Renders nothing when the tour is OFF.
 */
export const TourCardPauseButton: React.FC<{
  className?: string;
  tabIndex?: number;
}> = ({ className = '', tabIndex = 0 }) => {
  const tour = useGuidedTourContext();
  if (!tour || !tour.isActive) return null;

  return (
    <button
      type="button"
      tabIndex={tabIndex}
      data-tour-control="true"
      data-testid="tour-card-pause-btn"
      onClick={(e) => {
        e.stopPropagation();
        tour.togglePause();
      }}
      aria-label={tour.isPaused ? 'Resume guided tour' : 'Pause guided tour'}
      className={`apple-glass-pill inline-flex min-h-[28px] shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#F4F7FA] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${className}`}
    >
      {tour.isPaused ? (
        <>
          <Play className="h-3 w-3 fill-current text-[#64C8F0]" aria-hidden="true" />
          <span>Resume</span>
        </>
      ) : (
        <>
          <Pause className="h-3 w-3 text-[#F2845C]" aria-hidden="true" />
          <span>Pause</span>
        </>
      )}
    </button>
  );
};

/**
 * Sleek floating Apple frosted-glass Tour HUD pill (top-right below navbar, safely clear of
 * bottom waypoint docks). Completely hidden when the Guided Tour is OFF.
 */
export const GuidedTourHUD: React.FC = () => {
  const tour = useGuidedTourContext();
  if (!tour || !tour.isActive) return null;

  const isAtFinalStop =
    tour.totalStops > 0 && tour.currentStopIndex >= tour.totalStops - 1;

  return (
    <aside
      data-tour-control="true"
      data-testid="guided-tour-hud"
      aria-label="Guided Tour controls"
      className="fixed top-[62px] right-3 sm:top-[68px] sm:right-5 z-[60] max-w-[calc(100vw-1.5rem)]"
    >
      <div className="apple-glass-track relative overflow-hidden rounded-2xl sm:rounded-full px-2.5 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_14px_34px_rgba(0,0,0,0.42)]">
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Live Status Indicator + Current Stop */}
          <div className="flex items-center gap-1.5 pl-1 pr-1 min-w-0">
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rounded-full ${
                tour.isPlaying ? 'bg-[#64C8F0] animate-pulse' : 'bg-[#F2845C]'
              }`}
            />
            <span className="text-[11px] font-semibold text-[#F4F7FA] whitespace-nowrap">
              {tour.isPlaying ? (tour.phase === 'traveling' ? 'Gliding' : 'Playing') : 'Paused'}
            </span>
            {tour.currentStopLabel && (
              <span className="hidden md:inline max-w-[160px] truncate text-[11px] font-medium text-[#C4D2DF]">
                · {tour.currentStopLabel}
              </span>
            )}
            {tour.totalStops > 0 && (
              <span className="text-[10.5px] font-medium tabular-nums text-[#C4D2DF] whitespace-nowrap">
                {tour.currentStopIndex + 1}/{tour.totalStops}
              </span>
            )}
          </div>

          <span className="h-3.5 w-px bg-white/18 shrink-0" aria-hidden="true" />

          {/* Pause / Resume */}
          <button
            type="button"
            data-tour-control="true"
            data-testid="tour-hud-toggle"
            onClick={tour.togglePause}
            className={`apple-bubble-btn inline-flex min-h-[30px] items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0] ${
              tour.isPaused
                ? 'border-[#64C8F0]/75 bg-[#3AA7D6] text-[#0A0E12] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                : 'border-white/22 bg-white/12 text-[#F4F7FA] hover:bg-white/20 hover:text-white'
            }`}
          >
            {tour.isPaused ? (
              <>
                <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                <span>{isAtFinalStop ? 'Replay' : 'Resume'}</span>
              </>
            ) : (
              <>
                <Pause className="h-3 w-3" aria-hidden="true" />
                <span>Pause</span>
              </>
            )}
          </button>

          {/* Next Stop */}
          {!isAtFinalStop && (
            <button
              type="button"
              data-tour-control="true"
              data-testid="tour-hud-next"
              onClick={tour.nextStop}
              aria-label="Next stop"
              className="apple-bubble-btn inline-flex min-h-[30px] items-center gap-1 rounded-full border border-white/18 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-[#F4F7FA] hover:bg-white/20 hover:text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
            >
              <span className="hidden sm:inline">Next</span>
              <SkipForward className="h-3 w-3" aria-hidden="true" />
            </button>
          )}

          {/* Exit Tour */}
          <button
            type="button"
            data-tour-control="true"
            data-testid="tour-hud-exit"
            onClick={tour.stopTour}
            aria-label="Exit guided tour"
            className="apple-bubble-btn inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full border border-white/18 bg-white/10 text-[#DCE5EE] hover:bg-white/22 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64C8F0]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Subtle Dwell Progress Bar along bottom edge of HUD */}
        <div
          aria-hidden="true"
          className="mt-1.5 mx-1 h-[2px] overflow-hidden rounded-full bg-white/14"
        >
          <div
            className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#E0633C] to-[#3AA7D6]"
            style={{
              transform: `scaleX(${
                tour.phase === 'dwelling' ? Math.max(0.02, tour.dwellProgress) : 0.02
              })`,
            }}
          />
        </div>
      </div>
    </aside>
  );
};
