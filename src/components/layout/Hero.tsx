import React from 'react';
import { ArrowRight, Trophy, ShieldCheck, Zap, Sparkles } from 'lucide-react';
import { SportCategory } from '../../types';

interface HeroProps {
  onExploreSports: () => void;
  onSelectSpecificSport: (sport: SportCategory) => void;
}

export const Hero: React.FC<HeroProps> = ({ onExploreSports, onSelectSpecificSport }) => {
  return (
    <section className="relative bg-white text-[#111111] border-b border-slate-200/90 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Academic & Athletic Briefing */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#EEF3FF] border border-blue-200 text-xs text-[#245BFF] font-semibold">
              <Trophy className="w-3.5 h-3.5 text-[#245BFF]" />
              <span>National Athletic Performance &amp; Gear Center</span>
            </div>

            <h1 className="font-galgo text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-black uppercase tracking-tight text-[#111111] leading-[1.1] text-balance">
              Equipping Champions <span className="text-[#245BFF]">On and Off</span> The Pitch.
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              Equip yourself with competition-tested football boots, marathon carbon racers, court equipment, agility conditioning kits, and academy travel tracksuits. Officially verified for Ugandan athletes, clubs, and sports faculties.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={onExploreSports}
                className="inline-flex items-center gap-2 px-5 py-2.5 btn-vivid-blue text-xs uppercase tracking-wider rounded-lg cursor-pointer"
              >
                <span>Browse All Equipment</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onSelectSpecificSport('football')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 btn-secondary text-xs uppercase tracking-wider rounded-lg cursor-pointer"
              >
                <span>⚽ Football Matchday</span>
              </button>

              <button
                onClick={() => onSelectSpecificSport('running')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 btn-secondary text-xs uppercase tracking-wider rounded-lg cursor-pointer"
              >
                <span>🏃 Distance Running</span>
              </button>
            </div>

            {/* Dashboard Trust Metrics Strip */}
            <div className="pt-5 border-t border-slate-100 grid grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-[#F8FAFC] border border-slate-200/80 rounded-lg">
                <p className="font-bold text-[#111111] text-sm tabular-nums">UGX Pricing</p>
                <p className="text-slate-500 text-[11px] mt-0.5">Transparent local currency</p>
              </div>
              <div className="p-3 bg-[#F8FAFC] border border-slate-200/80 rounded-lg">
                <p className="font-bold text-[#111111] text-sm tabular-nums">Kampala Hub</p>
                <p className="text-slate-500 text-[11px] mt-0.5">Same-day courier dispatch</p>
              </div>
              <div className="p-3 bg-[#F8FAFC] border border-slate-200/80 rounded-lg">
                <p className="font-bold text-[#111111] text-sm tabular-nums">Pro Verified</p>
                <p className="text-slate-500 text-[11px] mt-0.5">Club &amp; academy approved</p>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Showcase Frame */}
          <div className="lg:col-span-5">
            <div className="relative rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100 aspect-[4/3] group">
              <img
                src="/src/assets/images/hero_sportech_athlete_1792492061127.jpg"
                alt="Sportech Performance Training Center"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-5">
                <div className="text-white space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300">
                    High Performance Athletic Training
                  </span>
                  <p className="text-sm font-bold">Kampala Sports &amp; Conditioning Center</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
