import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CINEMATIC_SKILLS } from '../../cinematic/data';
import { GigPassFallbackCard } from './GigPassFallbackCard';

interface CinematicEarningSimProps {
  anchorRef: React.RefObject<HTMLDivElement | null>;
  webglOk: boolean;
  onStartEarning: () => void;
}

export const CinematicEarningSim: React.FC<CinematicEarningSimProps> = ({
  anchorRef,
  webglOk,
  onStartEarning,
}) => {
  return (
    <section
      id="earnings"
      className="relative py-24 sm:py-32 px-5 sm:px-8 lg:px-12 overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse 65% 55% at 50% 48%, rgba(215,25,32,0.16) 0%, transparent 64%), #0A0A0A',
      }}
    >
      <div className="max-w-4xl mx-auto relative z-10 text-center flex flex-col items-center">
        <p className="cine-mono text-xs uppercase tracking-[0.22em] text-[#FF3038] mb-3">
          04 // Earnings
        </p>
        <h2 className="cine-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight leading-[0.98] text-white">
          TURN YOUR SKILLS <span className="text-[#FF3038]">INTO EARNINGS.</span>
        </h2>

        <div
          ref={anchorRef}
          className="relative h-[320px] sm:h-[360px] w-full max-w-[340px] flex items-center justify-center my-8 pointer-events-none"
        >
          {!webglOk && (
            <GigPassFallbackCard
              skill={CINEMATIC_SKILLS[0]}
              faceMode="earnings"
              flipped={false}
              className="w-[215px] h-[300px]"
            />
          )}
          <span className="sr-only">Travelling 3D Gig Pass displayed in Earnings mode</span>
        </div>

        <button
          type="button"
          onClick={onStartEarning}
          className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#D71920] hover:bg-[#A30F18] text-white font-bold text-sm sm:text-base transition-colors cursor-pointer shadow-xl"
        >
          Start earning with st. Gigs
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
