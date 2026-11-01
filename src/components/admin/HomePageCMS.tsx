import React, { useState } from 'react';
import {
  Save,
  RotateCcw,
  Plus,
  Trash2,
  Check,
  AlertTriangle,
  Compass,
  Trophy,
  ShieldCheck,
  PhoneCall,
  Sparkles,
  RefreshCw,
  Eye,
  Sliders,
} from 'lucide-react';
import { HomePageContent, DisciplineItem } from '../../services/siteContent';
import { AdvertsAndBannerCMS } from './AdvertsAndBannerCMS';

interface HomePageCMSProps {
  content: HomePageContent;
  onSave: (updated: HomePageContent) => Promise<void> | void;
  onReset: () => void;
  isSaving: boolean;
  successMessage: string | null;
}

export const HomePageCMS: React.FC<HomePageCMSProps> = ({
  content,
  onSave,
  onReset,
  isSaving,
  successMessage,
}) => {
  const [form, setForm] = useState<HomePageContent>(content);
  const [activeSection, setActiveSection] = useState<
    'adverts' | 'disciplines' | 'hero' | 'pillars' | 'curated' | 'support'
  >('adverts');

  // Discipline addition form
  const [newDisciplineId, setNewDisciplineId] = useState('');
  const [newDisciplineName, setNewDisciplineName] = useState('');
  const [newDisciplineShort, setNewDisciplineShort] = useState('');
  const [newDisciplineIcon, setNewDisciplineIcon] = useState('🏆');
  const [newDisciplineDesc, setNewDisciplineDesc] = useState('');
  const [newDisciplineBadge, setNewDisciplineBadge] = useState('New');
  const [isAddingDiscipline, setIsAddingDiscipline] = useState(false);

  // Sync state if external content changes
  React.useEffect(() => {
    setForm(content);
  }, [content]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  const handleAddDiscipline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDisciplineName.trim()) return;

    const slug =
      newDisciplineId.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_') ||
      newDisciplineName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_');

    const newItem: DisciplineItem = {
      id: slug,
      name: newDisciplineName.trim(),
      shortName: newDisciplineShort.trim() || newDisciplineName.split('/')[0].trim(),
      icon: newDisciplineIcon.trim() || '🏆',
      description: newDisciplineDesc.trim() || 'Official athletic equipment and training gear.',
      badge: newDisciplineBadge.trim() || undefined,
      isActive: true,
    };

    setForm({
      ...form,
      disciplinesSection: {
        ...form.disciplinesSection,
        disciplines: [...form.disciplinesSection.disciplines, newItem],
      },
    });

    // Reset inputs
    setNewDisciplineId('');
    setNewDisciplineName('');
    setNewDisciplineShort('');
    setNewDisciplineIcon('🏆');
    setNewDisciplineDesc('');
    setNewDisciplineBadge('New');
    setIsAddingDiscipline(false);
  };

  const handleUpdateDiscipline = (index: number, field: keyof DisciplineItem, value: any) => {
    const list = [...form.disciplinesSection.disciplines];
    list[index] = { ...list[index], [field]: value };
    setForm({
      ...form,
      disciplinesSection: {
        ...form.disciplinesSection,
        disciplines: list,
      },
    });
  };

  const handleDeleteDiscipline = (index: number) => {
    const list = form.disciplinesSection.disciplines.filter((_, i) => i !== index);
    setForm({
      ...form,
      disciplinesSection: {
        ...form.disciplinesSection,
        disciplines: list,
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Save Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-blue-500/20 shadow-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#245BFF] text-white uppercase tracking-wider">
              Live Home CMS
            </span>
            <h3 className="font-sans text-base font-bold text-white">
              Home Page Content &amp; Sports Disciplines Manager
            </h3>
          </div>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl">
            Control every headline, sports discipline badge, value pillar, and support banner
            shown on the front page of Sportech Athlete Shop.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto">
          <button
            type="button"
            onClick={onReset}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-white/10 hover:bg-white/20 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
            title="Reset Home Page content back to defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSaving}
            className="px-5 py-2.5 rounded-xl bg-[#245BFF] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md shadow-blue-500/20 flex items-center gap-2 disabled:opacity-50"
          >
            {isSaving ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Saving CMS...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Home Page</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Success Notification */}
      {successMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-in fade-in duration-200 font-medium">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="flex overflow-x-auto no-scrollbar gap-2 border-b border-slate-200 pb-2 text-xs font-bold">
        <button
          type="button"
          onClick={() => setActiveSection('adverts')}
          className={`px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeSection === 'adverts'
              ? 'bg-[#EEF3FF] text-[#245BFF] border border-blue-200 shadow-2xs font-bold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Sparkles className="w-4 h-4 text-[#245BFF]" />
          <span>Top Ribbon &amp; Advert Flyers ({form.heroAdverts?.slides?.length || 0})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('disciplines')}
          className={`px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeSection === 'disciplines'
              ? 'bg-[#EEF3FF] text-[#245BFF] border border-blue-200 shadow-2xs font-bold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Compass className="w-4 h-4 text-[#245BFF]" />
          <span>Sports Disciplines ({form.disciplinesSection.disciplines.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('hero')}
          className={`px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeSection === 'hero'
              ? 'bg-[#EEF3FF] text-[#245BFF] border border-blue-200 shadow-2xs font-bold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Hero Banner &amp; Taglines</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('pillars')}
          className={`px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeSection === 'pillars'
              ? 'bg-[#EEF3FF] text-[#245BFF] border border-blue-200 shadow-2xs font-bold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Value Pillars &amp; Why Us</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('curated')}
          className={`px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeSection === 'curated'
              ? 'bg-[#EEF3FF] text-[#245BFF] border border-blue-200 shadow-2xs font-bold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Trophy className="w-4 h-4 text-purple-500" />
          <span>Curated Showcase Headers</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('support')}
          className={`px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeSection === 'support'
              ? 'bg-[#EEF3FF] text-[#245BFF] border border-blue-200 shadow-2xs font-bold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <PhoneCall className="w-4 h-4 text-emerald-600" />
          <span>Direct Athlete Support Banner</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* 0. TOP RIBBON & HERO ADVERTS CMS TAB                      */}
      {/* ======================================================== */}
      {activeSection === 'adverts' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <AdvertsAndBannerCMS content={form} onChange={(updated) => setForm(updated)} />
        </div>
      )}

      {/* ======================================================== */}
      {/* 1. SPORTS DISCIPLINES MANAGER TAB                        */}
      {/* ======================================================== */}
      {activeSection === 'disciplines' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Section Titles */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#245BFF]" />
              <span>Disciplines Section Headings</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-medium">Section Heading</label>
                <input
                  type="text"
                  value={form.disciplinesSection.title}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      disciplinesSection: { ...form.disciplinesSection, title: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">Section Subtitle</label>
                <input
                  type="text"
                  value={form.disciplinesSection.subtitle}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      disciplinesSection: { ...form.disciplinesSection, subtitle: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">View All Button Label</label>
                <input
                  type="text"
                  value={form.disciplinesSection.viewAllButtonText}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      disciplinesSection: {
                        ...form.disciplinesSection,
                        viewAllButtonText: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Add New Sport Discipline Button & Form */}
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Home Page Sport Disciplines Grid ({form.disciplinesSection.disciplines.length})
              </h4>
              <p className="text-[11px] text-slate-500">
                Edit sport names, emoji icons, descriptions, and toggle visibility on the home page.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsAddingDiscipline(!isAddingDiscipline)}
              className="px-3.5 py-1.5 rounded-xl bg-[#EEF3FF] hover:bg-blue-100 text-[#245BFF] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAddingDiscipline ? 'Close Add Form' : 'Add New Discipline'}</span>
            </button>
          </div>

          {/* Add Discipline Form */}
          {isAddingDiscipline && (
            <form
              onSubmit={handleAddDiscipline}
              className="p-5 rounded-2xl bg-blue-50/60 border border-blue-200 text-xs space-y-4 animate-in fade-in duration-150"
            >
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#245BFF]" />
                <span>Create New Sport Discipline</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Volleyball / Beach"
                    value={newDisciplineName}
                    onChange={(e) => setNewDisciplineName(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-[#245BFF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Short Name (Card Label) *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Volleyball"
                    value={newDisciplineShort}
                    onChange={(e) => setNewDisciplineShort(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-[#245BFF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Icon (Emoji or Symbol) *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 🏐"
                    value={newDisciplineIcon}
                    onChange={(e) => setNewDisciplineIcon(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-[#245BFF] focus:outline-none text-base"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Description</label>
                  <input
                    type="text"
                    placeholder="e.g. Tournament balls, knee pads & netting"
                    value={newDisciplineDesc}
                    onChange={(e) => setNewDisciplineDesc(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-[#245BFF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 mb-1 font-medium">Badge Tag (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Match Ready"
                    value={newDisciplineBadge}
                    onChange={(e) => setNewDisciplineBadge(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:border-[#245BFF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingDiscipline(false)}
                  className="px-4 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#245BFF] hover:bg-blue-600 text-white font-bold cursor-pointer shadow-sm"
                >
                  Insert Discipline
                </button>
              </div>
            </form>
          )}

          {/* Disciplines Grid Table */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAFC] border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3 w-14 text-center">Icon</th>
                    <th className="py-2.5 px-3">Discipline Name</th>
                    <th className="py-2.5 px-3">Card Label</th>
                    <th className="py-2.5 px-3">Description / Gear Focus</th>
                    <th className="py-2.5 px-3 w-28">Badge Tag</th>
                    <th className="py-2.5 px-3 w-20 text-center">Home Page</th>
                    <th className="py-2.5 px-3 w-16 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {form.disciplinesSection.disciplines.map((d, index) => (
                    <tr key={d.id || index} className="hover:bg-slate-50/70 transition-colors">
                      {/* Icon */}
                      <td className="py-2.5 px-3 text-center">
                        <input
                          type="text"
                          value={d.icon}
                          onChange={(e) => handleUpdateDiscipline(index, 'icon', e.target.value)}
                          className="w-10 text-center py-1 bg-[#F8FAFC] border border-slate-200 rounded-md text-base focus:bg-white focus:border-[#245BFF] focus:outline-none"
                          title="Change icon emoji"
                        />
                      </td>

                      {/* Full Name */}
                      <td className="py-2.5 px-3 font-semibold text-slate-900">
                        <input
                          type="text"
                          value={d.name}
                          onChange={(e) => handleUpdateDiscipline(index, 'name', e.target.value)}
                          className="w-full px-2.5 py-1 bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#245BFF] rounded-md transition-colors"
                        />
                      </td>

                      {/* Short Name */}
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={d.shortName}
                          onChange={(e) =>
                            handleUpdateDiscipline(index, 'shortName', e.target.value)
                          }
                          className="w-full px-2.5 py-1 bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#245BFF] rounded-md transition-colors font-medium text-slate-700"
                        />
                      </td>

                      {/* Description */}
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={d.description}
                          onChange={(e) =>
                            handleUpdateDiscipline(index, 'description', e.target.value)
                          }
                          className="w-full px-2.5 py-1 bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-slate-200 focus:border-[#245BFF] rounded-md transition-colors text-slate-500 text-[11px]"
                        />
                      </td>

                      {/* Badge Tag */}
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={d.badge || ''}
                          placeholder="e.g. Popular"
                          onChange={(e) => handleUpdateDiscipline(index, 'badge', e.target.value)}
                          className="w-full px-2 py-1 bg-[#F8FAFC] border border-slate-200 rounded-md text-[11px] font-semibold text-blue-600 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                        />
                      </td>

                      {/* Toggle Active */}
                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateDiscipline(index, 'isActive', d.isActive === false ? true : false)
                          }
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                            d.isActive !== false
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border border-slate-200'
                          }`}
                        >
                          {d.isActive !== false ? 'Shown' : 'Hidden'}
                        </button>
                      </td>

                      {/* Delete */}
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteDiscipline(index)}
                          className="p-1.5 text-slate-400 hover:text-[#D92D20] hover:bg-red-50 rounded transition-colors cursor-pointer"
                          title={`Delete ${d.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. HERO BANNER & TAGLINES TAB                            */}
      {/* ======================================================== */}
      {activeSection === 'hero' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Main Hero Headings */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span>Main Hero Headings &amp; Subtitle</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-medium">Live Hub Kicker</label>
                <input
                  type="text"
                  value={form.hero.kicker}
                  onChange={(e) =>
                    setForm({ ...form, hero: { ...form.hero, kicker: e.target.value } })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">Location Pill Label</label>
                <input
                  type="text"
                  value={form.hero.kickerLocation}
                  onChange={(e) =>
                    setForm({ ...form, hero: { ...form.hero, kickerLocation: e.target.value } })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-medium">Main Headline Line 1</label>
                <input
                  type="text"
                  value={form.hero.title}
                  onChange={(e) =>
                    setForm({ ...form, hero: { ...form.hero, title: e.target.value } })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 font-bold focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">Headline Line 2 (Glowing Gradient)</label>
                <input
                  type="text"
                  value={form.hero.titleGradient}
                  onChange={(e) =>
                    setForm({ ...form, hero: { ...form.hero, titleGradient: e.target.value } })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 font-bold focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-slate-600 mb-1 font-medium">Hero Subtitle Paragraph</label>
              <textarea
                rows={3}
                value={form.hero.subtitle}
                onChange={(e) =>
                  setForm({ ...form, hero: { ...form.hero, subtitle: e.target.value } })
                }
                className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-medium">Primary CTA Button</label>
                <input
                  type="text"
                  value={form.hero.primaryButtonText}
                  onChange={(e) =>
                    setForm({ ...form, hero: { ...form.hero, primaryButtonText: e.target.value } })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">Secondary CTA Button</label>
                <input
                  type="text"
                  value={form.hero.secondaryButtonText}
                  onChange={(e) =>
                    setForm({ ...form, hero: { ...form.hero, secondaryButtonText: e.target.value } })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">Track Order CTA Button</label>
                <input
                  type="text"
                  value={form.hero.trackOrderButtonText}
                  onChange={(e) =>
                    setForm({ ...form, hero: { ...form.hero, trackOrderButtonText: e.target.value } })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* 3 Hero Trust Badges */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Hero 3 Trust Badges (Delivery, Authenticity, MoMo)</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              {/* Badge 1 */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <span className="font-bold text-blue-600 block">Badge 1 (Express Delivery)</span>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Title</label>
                  <input
                    type="text"
                    value={form.hero.badge1.title}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        hero: {
                          ...form.hero,
                          badge1: { ...form.hero.badge1, title: e.target.value },
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-md font-bold text-slate-900 focus:border-[#245BFF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Subtitle</label>
                  <input
                    type="text"
                    value={form.hero.badge1.subtitle}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        hero: {
                          ...form.hero,
                          badge1: { ...form.hero.badge1, subtitle: e.target.value },
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-md text-slate-700 focus:border-[#245BFF] focus:outline-none"
                  />
                </div>
              </div>

              {/* Badge 2 */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <span className="font-bold text-emerald-600 block">Badge 2 (Certification)</span>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Title</label>
                  <input
                    type="text"
                    value={form.hero.badge2.title}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        hero: {
                          ...form.hero,
                          badge2: { ...form.hero.badge2, title: e.target.value },
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-md font-bold text-slate-900 focus:border-[#245BFF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Subtitle</label>
                  <input
                    type="text"
                    value={form.hero.badge2.subtitle}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        hero: {
                          ...form.hero,
                          badge2: { ...form.hero.badge2, subtitle: e.target.value },
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-md text-slate-700 focus:border-[#245BFF] focus:outline-none"
                  />
                </div>
              </div>

              {/* Badge 3 */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <span className="font-bold text-amber-600 block">Badge 3 (Local Payment)</span>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Title</label>
                  <input
                    type="text"
                    value={form.hero.badge3.title}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        hero: {
                          ...form.hero,
                          badge3: { ...form.hero.badge3, title: e.target.value },
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-md font-bold text-slate-900 focus:border-[#245BFF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Subtitle</label>
                  <input
                    type="text"
                    value={form.hero.badge3.subtitle}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        hero: {
                          ...form.hero,
                          badge3: { ...form.hero.badge3, subtitle: e.target.value },
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-md text-slate-700 focus:border-[#245BFF] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Hero Showcase Card */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-blue-600" />
              <span>Hero Live Showcase Card &amp; Coach Prompt</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-medium">Card Title</label>
                <input
                  type="text"
                  value={form.hero.testingBayTitle}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      hero: { ...form.hero, testingBayTitle: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">Location Subtext</label>
                <input
                  type="text"
                  value={form.hero.testingBayLocation}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      hero: { ...form.hero, testingBayLocation: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-medium">Coach Prompt Question</label>
                <input
                  type="text"
                  value={form.hero.coachPrompt}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      hero: { ...form.hero, coachPrompt: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">Coach Button Label</label>
                <input
                  type="text"
                  value={form.hero.coachButtonText}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      hero: { ...form.hero, coachButtonText: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. VALUE PILLARS & WHY US TAB                            */}
      {/* ======================================================== */}
      {activeSection === 'pillars' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Why Choose Sportech Headings
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-medium">Kicker Tag</label>
                <input
                  type="text"
                  value={form.whyChooseSection.kicker}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      whyChooseSection: { ...form.whyChooseSection, kicker: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">Section Heading</label>
                <input
                  type="text"
                  value={form.whyChooseSection.title}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      whyChooseSection: { ...form.whyChooseSection, title: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 font-bold focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">Section Subtitle</label>
                <input
                  type="text"
                  value={form.whyChooseSection.subtitle}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      whyChooseSection: { ...form.whyChooseSection, subtitle: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {form.whyChooseSection.pillars.map((pillar, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3 text-xs"
              >
                <span className="font-bold text-[#245BFF] uppercase tracking-wider text-[11px] block">
                  Pillar {idx + 1}
                </span>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Pillar Title</label>
                  <input
                    type="text"
                    value={pillar.title}
                    onChange={(e) => {
                      const updated = [...form.whyChooseSection.pillars];
                      updated[idx] = { ...updated[idx], title: e.target.value };
                      setForm({
                        ...form,
                        whyChooseSection: { ...form.whyChooseSection, pillars: updated },
                      });
                    }}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg font-bold text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Pillar Description</label>
                  <textarea
                    rows={4}
                    value={pillar.description}
                    onChange={(e) => {
                      const updated = [...form.whyChooseSection.pillars];
                      updated[idx] = { ...updated[idx], description: e.target.value };
                      setForm({
                        ...form,
                        whyChooseSection: { ...form.whyChooseSection, pillars: updated },
                      });
                    }}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-700 leading-relaxed focus:bg-white focus:border-[#245BFF] focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. CURATED SHOWCASE TAB                                  */}
      {/* ======================================================== */}
      {activeSection === 'curated' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Curated Equipment Showcase Headers
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-medium">Tag Badge</label>
                <input
                  type="text"
                  value={form.sampleGearSection.badge}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      sampleGearSection: { ...form.sampleGearSection, badge: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">Section Heading</label>
                <input
                  type="text"
                  value={form.sampleGearSection.title}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      sampleGearSection: { ...form.sampleGearSection, title: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 font-bold focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-medium">Section Subtitle</label>
                <input
                  type="text"
                  value={form.sampleGearSection.subtitle}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      sampleGearSection: { ...form.sampleGearSection, subtitle: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">Explore All Button Label</label>
                <input
                  type="text"
                  value={form.sampleGearSection.exploreButtonText}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      sampleGearSection: {
                        ...form.sampleGearSection,
                        exploreButtonText: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 5. DIRECT ATHLETE SUPPORT BANNER TAB                     */}
      {/* ======================================================== */}
      {activeSection === 'support' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Bottom Support &amp; WhatsApp Callout Banner
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-medium">Banner Kicker</label>
                <input
                  type="text"
                  value={form.supportCallout.kicker}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      supportCallout: { ...form.supportCallout, kicker: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">Banner Main Heading</label>
                <input
                  type="text"
                  value={form.supportCallout.title}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      supportCallout: { ...form.supportCallout, title: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 font-bold focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-slate-600 mb-1 font-medium">Banner Description</label>
              <textarea
                rows={2}
                value={form.supportCallout.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    supportCallout: { ...form.supportCallout, description: e.target.value },
                  })
                }
                className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-medium">Track Order Button Text</label>
                <input
                  type="text"
                  value={form.supportCallout.trackButtonText}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      supportCallout: {
                        ...form.supportCallout,
                        trackButtonText: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">WhatsApp Button Text</label>
                <input
                  type="text"
                  value={form.supportCallout.whatsappButtonText}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      supportCallout: {
                        ...form.supportCallout,
                        whatsappButtonText: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#245BFF] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Save Callout */}
      <div className="flex justify-end pt-4 border-t border-slate-200">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSaving}
          className="px-6 py-2.5 rounded-xl bg-[#245BFF] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md shadow-blue-500/20 flex items-center gap-2 disabled:opacity-50"
        >
          {isSaving ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Saving Home CMS...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save All Home Page Content</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
