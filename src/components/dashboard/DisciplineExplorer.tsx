import React from 'react';
import { ArrowRight } from 'lucide-react';
import { SportCategory, Product } from '../../types';
import { SPORTS_LIST, SEGMENTS_LIST } from '../../data/initialProducts';
import { SportIcon, getSportDisplayName } from '../common/SportIcon';

interface DisciplineExplorerProps {
  products: Product[];
  onSelectSport: (sport: SportCategory) => void;
}

export const DisciplineExplorer: React.FC<DisciplineExplorerProps> = ({
  products,
  onSelectSport,
}) => {
  return (
    <div className="p-4 sm:p-8 space-y-8 max-w-[1600px] mx-auto">
      {/* Title */}
      <div className="pb-4 border-b border-slate-200">
        <h1 className="font-sans text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Athletic Disciplines &amp; Equipment Standards
        </h1>
        <p className="text-xs text-slate-500 mt-1 font-medium">
          Official competition equipment specifications, training gear requirements, and club standards verified for Uganda.
        </p>
      </div>

      {/* Sports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {SPORTS_LIST.map((sport) => {
          const sportProducts = products.filter((p) => p.sport === sport.id && p.isActive);
          const displayName = getSportDisplayName(sport.id);

          return (
            <div
              key={sport.id}
              onClick={() => onSelectSport(sport.id)}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 flex flex-col justify-between hover:border-[#245BFF] hover:shadow-md transition-all duration-200 cursor-pointer group"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="w-11 h-11 rounded-xl bg-blue-50 text-[#245BFF] group-hover:bg-[#245BFF] group-hover:text-white flex items-center justify-center transition-all duration-200 shadow-xs">
                    <SportIcon sportId={sport.id} size="md" />
                  </span>
                  <span className="text-xs font-bold text-[#245BFF] tabular-nums bg-blue-50/80 px-2.5 py-1 rounded-full">
                    {sportProducts.length} items
                  </span>
                </div>

                <h3 className="font-bold text-base text-slate-900 group-hover:text-[#245BFF] transition-colors tracking-tight">
                  {displayName}
                </h3>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  {sport.description}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Equipment Catalog</span>
                <span className="text-[#245BFF] font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  <span>Browse</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Equipment Range Standard Matrix */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4 shadow-2xs">
        <h2 className="font-sans text-base font-bold text-slate-900">
          Equipment Segmentation Framework
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {SEGMENTS_LIST.map((sg) => (
            <div key={sg.id} className="p-3.5 bg-[#F8FAFC] border border-slate-100 rounded-xl space-y-1">
              <span className="text-[10px] font-bold text-[#245BFF] uppercase tracking-wider block">
                {sg.badge}
              </span>
              <h4 className="font-bold text-xs text-slate-900">{sg.name}</h4>
              <p className="text-[11px] text-slate-500 leading-normal">{sg.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
