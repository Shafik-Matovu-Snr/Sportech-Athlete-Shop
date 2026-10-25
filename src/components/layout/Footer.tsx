import React from 'react';
import { ShieldCheck, Phone, Mail, MapPin } from 'lucide-react';
import { SportCategory, ProductSegment } from '../../types';
import { SPORTS_LIST, SEGMENTS_LIST } from '../../data/initialProducts';
import { BrandLogo } from './BrandLogo';
import { SportIcon, getSportDisplayName } from '../common/SportIcon';

interface FooterProps {
  onOpenAdmin: () => void;
  onSelectSport: (sport: SportCategory | null) => void;
  onSelectSegment: (segment: ProductSegment | null) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenAdmin,
  onSelectSport,
  onSelectSegment,
}) => {
  return (
    <footer className="bg-white text-slate-600 border-t border-slate-200/90 pt-12 pb-10 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-slate-200">
          {/* Brand & Academy Overview */}
          <div className="lg:col-span-2 space-y-3.5">
            <BrandLogo variant="footer" />
            <p className="text-slate-600 leading-relaxed max-w-sm text-xs">
              Uganda's official athletic outfitter. Supplying elite competitors, clubs, and sports faculties with competition matchday equipment, conditioning gear, and off-the-pitch travel apparel.
            </p>
            <div className="space-y-1.5 text-slate-600 text-xs pt-1">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#245BFF] shrink-0" />
                <span>Lugogo Sports Complex / Plot 12 Hannington Road, Kampala</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#245BFF] shrink-0" />
                <span>+256 700 888 999 · Athlete Equipment Desk</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#245BFF] shrink-0" />
                <span>performance@sportech.ug</span>
              </p>
            </div>
          </div>

          {/* Sports Disciplines */}
          <div>
            <h4 className="text-slate-900 font-bold mb-3 uppercase tracking-wider text-xs">
              Disciplines
            </h4>
            <ul className="space-y-2 text-slate-600">
              {SPORTS_LIST.slice(0, 6).map((sp) => (
                <li key={sp.id}>
                  <button
                    onClick={() => {
                      onSelectSport(sp.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-[#245BFF] transition-colors cursor-pointer text-left flex items-center gap-2 group"
                  >
                    <span className="w-5 h-5 rounded bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-[#245BFF] flex items-center justify-center transition-colors">
                      <SportIcon sportId={sp.id} size="xs" />
                    </span>
                    <span className="font-medium text-xs text-slate-700 group-hover:text-[#245BFF]">
                      {getSportDisplayName(sp.id)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Equipment Range */}
          <div>
            <h4 className="text-[#111111] font-bold mb-3 uppercase tracking-wider text-xs">
              Equipment Range
            </h4>
            <ul className="space-y-2 text-slate-600">
              {SEGMENTS_LIST.map((sg) => (
                <li key={sg.id}>
                  <button
                    onClick={() => {
                      onSelectSegment(sg.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-[#245BFF] transition-colors cursor-pointer text-left"
                  >
                    {sg.name}
                  </button>
                </li>
              ))}
              <li className="pt-2 text-slate-900 font-semibold">Payment Methods:</li>
              <li className="text-[11px] text-slate-500">Cash on Doorstep Inspection</li>
              <li className="text-[11px] text-slate-500">MTN Mobile Money (*165#)</li>
              <li className="text-[11px] text-slate-500">Airtel Money (*185#)</li>
            </ul>
          </div>

          {/* Admin Management */}
          <div>
            <h4 className="text-[#111111] font-bold mb-3 uppercase tracking-wider text-xs">
              Staff Portal
            </h4>
            <p className="text-slate-500 text-xs mb-3 leading-relaxed">
              Authorized equipment managers can update real-time stock levels, SKU pricing, and order dispatch records.
            </p>
            <button
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#EEF3FF] hover:bg-blue-100 text-[#245BFF] font-bold text-xs rounded-lg transition-colors cursor-pointer border border-blue-200 shadow-2xs"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#245BFF]" />
              <span>Admin Management</span>
            </button>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-slate-400 text-[11px] gap-4">
          <p>© {new Date().getFullYear()} Sportech Athlete Shop. All rights reserved · Lugogo, Uganda.</p>
          <div className="flex items-center gap-4">
            <span>Verified Genuine Brands</span>
            <span>·</span>
            <span>Nationwide Courier Dispatch</span>
            <span>·</span>
            <span>UGX Live Rates</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
