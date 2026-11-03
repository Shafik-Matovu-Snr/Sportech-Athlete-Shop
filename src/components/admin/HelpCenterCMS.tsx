import React, { useState, useEffect } from 'react';
import {
  HelpCircle,
  Save,
  RotateCcw,
  CheckCircle2,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  ShoppingBag,
  CreditCard,
  Truck,
  RotateCcw as ReturnIcon,
  ShieldCheck,
  Headphones,
  MessageCircle,
  Mail,
  Search,
  Eye,
  EyeOff,
  Sparkles,
  Phone,
  FileText,
} from 'lucide-react';
import {
  siteContentService,
  HelpCenterContent,
  HelpMenuItem,
  FaqItem,
  DEFAULT_HELP_CONTENT,
} from '../../services/siteContent';

const ICON_MAP: Record<string, React.ReactNode> = {
  ShoppingBag: <ShoppingBag className="w-4 h-4 text-[#245BFF]" />,
  CreditCard: <CreditCard className="w-4 h-4 text-amber-500" />,
  Truck: <Truck className="w-4 h-4 text-blue-600" />,
  RotateCcw: <ReturnIcon className="w-4 h-4 text-purple-600" />,
  ShieldCheck: <ShieldCheck className="w-4 h-4 text-emerald-600" />,
  HelpCircle: <HelpCircle className="w-4 h-4 text-slate-600" />,
  Headphones: <Headphones className="w-4 h-4 text-[#245BFF]" />,
  MessageCircle: <MessageCircle className="w-4 h-4 text-emerald-500" />,
  Mail: <Mail className="w-4 h-4 text-rose-500" />,
};

export const HelpCenterCMS: React.FC = () => {
  const [helpForm, setHelpForm] = useState<HelpCenterContent>(() => {
    return siteContentService.getSiteContent().help || DEFAULT_HELP_CONTENT;
  });

  const [activeSubTab, setActiveSubTab] = useState<'menu' | 'faqs' | 'policies'>('menu');
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [faqSearch, setFaqSearch] = useState('');

  // New FAQ form
  const [newFaq, setNewFaq] = useState<Omit<FaqItem, 'id'>>({
    question: '',
    answer: '',
    category: 'General',
    isActive: true,
  });
  const [isAddingFaq, setIsAddingFaq] = useState(false);

  useEffect(() => {
    const handleUpdate = () => {
      setHelpForm(siteContentService.getSiteContent().help || DEFAULT_HELP_CONTENT);
    };
    window.addEventListener('sportech_site_content_updated', handleUpdate);
    return () => window.removeEventListener('sportech_site_content_updated', handleUpdate);
  }, []);

  const handleSaveAll = async (updatedContent: HelpCenterContent) => {
    setIsSaving(true);
    setSuccessMessage(null);
    try {
      setHelpForm(updatedContent);
      siteContentService.saveSiteContent({ help: updatedContent });
      setSuccessMessage('Help Center & Menu list successfully updated and published to storefront!');
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err) {
      console.warn('Help CMS save notice:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefaults = () => {
    if (!window.confirm('Reset the Help Tab list and FAQs back to original factory defaults?')) {
      return;
    }
    handleSaveAll(DEFAULT_HELP_CONTENT);
  };

  // Menu items operations
  const handleToggleMenuItem = (id: string) => {
    const updatedItems = helpForm.menuItems.map((item) =>
      item.id === id ? { ...item, isActive: !item.isActive } : item
    );
    handleSaveAll({ ...helpForm, menuItems: updatedItems });
  };

  const handleUpdateMenuItem = (id: string, field: keyof HelpMenuItem, value: string) => {
    const updatedItems = helpForm.menuItems.map((item) =>
      item.id === id ? { ...item, [field]: value } : item
    );
    setHelpForm({ ...helpForm, menuItems: updatedItems });
  };

  const handleMoveMenuItem = (index: number, direction: 'up' | 'down') => {
    const newItems = [...helpForm.menuItems];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newItems.length) return;

    const temp = newItems[index];
    newItems[index] = newItems[targetIdx];
    newItems[targetIdx] = temp;

    // re-index sortOrder
    const sorted = newItems.map((it, idx) => ({ ...it, sortOrder: idx + 1 }));
    handleSaveAll({ ...helpForm, menuItems: sorted });
  };

  // FAQ operations
  const handleAddFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFaq.question.trim() || !newFaq.answer.trim()) return;

    const item: FaqItem = {
      id: `faq-${Date.now()}`,
      question: newFaq.question.trim(),
      answer: newFaq.answer.trim(),
      category: newFaq.category.trim() || 'General',
      isActive: true,
    };

    const updatedFaqs = [...helpForm.faqs, item];
    handleSaveAll({ ...helpForm, faqs: updatedFaqs });
    setNewFaq({ question: '', answer: '', category: 'General', isActive: true });
    setIsAddingFaq(false);
  };

  const handleDeleteFaq = (id: string) => {
    if (!window.confirm('Are you sure you want to delete this FAQ question?')) return;
    const updatedFaqs = helpForm.faqs.filter((f) => f.id !== id);
    handleSaveAll({ ...helpForm, faqs: updatedFaqs });
  };

  const handleToggleFaqActive = (id: string) => {
    const updatedFaqs = helpForm.faqs.map((f) =>
      f.id === id ? { ...f, isActive: !f.isActive } : f
    );
    handleSaveAll({ ...helpForm, faqs: updatedFaqs });
  };

  const handleUpdateFaq = (id: string, field: keyof FaqItem, value: any) => {
    const updatedFaqs = helpForm.faqs.map((f) =>
      f.id === id ? { ...f, [field]: value } : f
    );
    setHelpForm({ ...helpForm, faqs: updatedFaqs });
  };

  const filteredFaqs = helpForm.faqs.filter(
    (f) =>
      f.question.toLowerCase().includes(faqSearch.toLowerCase()) ||
      f.answer.toLowerCase().includes(faqSearch.toLowerCase()) ||
      f.category.toLowerCase().includes(faqSearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Banner Alert */}
      {successMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{successMessage}</span>
          </div>
        </div>
      )}

      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-100 text-[#245BFF]">
              Storefront CMS
            </span>
            <span className="text-xs text-slate-400">Top Navigation &amp; Help Desk</span>
          </div>
          <h2 className="text-lg font-black text-slate-900 mt-1">Help Tab &amp; Support Hub Manager</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Customize the items listed in the "Help" header dropdown, edit athlete FAQs, and update support hotlines.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3 py-2 btn-secondary text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
            title="Reset to default menu items"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Defaults</span>
          </button>
          <button
            type="button"
            onClick={() => handleSaveAll(helpForm)}
            disabled={isSaving}
            className="px-4 py-2 btn-vivid-blue text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Saving...' : 'Save All Changes'}</span>
          </button>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex border-b border-slate-200 gap-2">
        <button
          type="button"
          onClick={() => setActiveSubTab('menu')}
          className={`pb-2.5 px-4 text-xs font-bold transition-all border-b-2 cursor-pointer flex items-center gap-1.5 ${
            activeSubTab === 'menu'
              ? 'border-[#245BFF] text-[#245BFF]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Help Menu List ({helpForm.menuItems.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('faqs')}
          className={`pb-2.5 px-4 text-xs font-bold transition-all border-b-2 cursor-pointer flex items-center gap-1.5 ${
            activeSubTab === 'faqs'
              ? 'border-[#245BFF] text-[#245BFF]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>FAQs Manager ({helpForm.faqs.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('policies')}
          className={`pb-2.5 px-4 text-xs font-bold transition-all border-b-2 cursor-pointer flex items-center gap-1.5 ${
            activeSubTab === 'policies'
              ? 'border-[#245BFF] text-[#245BFF]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Headphones className="w-4 h-4" />
          <span>Live Support &amp; Policies</span>
        </button>
      </div>

      {/* SUB-TAB 1: HELP MENU ITEMS */}
      {activeSubTab === 'menu' && (
        <div className="space-y-4">
          <div className="bg-blue-50/60 p-4 rounded-xl border border-blue-100 text-xs text-blue-900 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-[#245BFF] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Live Navigation Sync:</span> The list below directly controls the items displayed when customers click the <strong>Help</strong> dropdown button in the top navigation bar and the Help Center sidebar.
              You can toggle visibility, edit labels, adjust badges, or re-order.
            </div>
          </div>

          <div className="space-y-2">
            {helpForm.menuItems.map((item, idx) => (
              <div
                key={item.id}
                className={`p-3.5 rounded-xl border transition-all bg-white flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                  item.isActive ? 'border-slate-200 shadow-2xs' : 'border-slate-200/60 bg-slate-50/60 opacity-60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveMenuItem(idx, 'up')}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === helpForm.menuItems.length - 1}
                      onClick={() => handleMoveMenuItem(idx, 'down')}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                    {ICON_MAP[item.iconName || 'HelpCircle'] || <HelpCircle className="w-4 h-4 text-slate-600" />}
                  </div>

                  <div className="space-y-1 flex-1 min-w-[200px]">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => handleUpdateMenuItem(item.id, 'title', e.target.value)}
                        className="text-xs font-bold text-slate-900 border-b border-transparent hover:border-slate-300 focus:border-[#245BFF] focus:outline-none bg-transparent px-1 py-0.5"
                        placeholder="Item Title"
                      />
                      <span className="text-[10px] font-mono text-slate-400">({item.id})</span>
                    </div>
                    <input
                      type="text"
                      value={item.subtitle}
                      onChange={(e) => handleUpdateMenuItem(item.id, 'subtitle', e.target.value)}
                      className="text-[11px] text-slate-500 w-full border-b border-transparent hover:border-slate-300 focus:border-[#245BFF] focus:outline-none bg-transparent px-1 py-0.5"
                      placeholder="Subtitle / short explanation"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end md:self-center">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Badge:</span>
                    <input
                      type="text"
                      value={item.badge || ''}
                      onChange={(e) => handleUpdateMenuItem(item.id, 'badge', e.target.value)}
                      placeholder="e.g. Popular"
                      className="text-[11px] px-2 py-1 rounded-lg border border-slate-200 bg-white w-24 text-slate-700 font-semibold focus:outline-none focus:border-[#245BFF]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleMenuItem(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                      item.isActive
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {item.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{item.isActive ? 'Active' : 'Hidden'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSaveAll(helpForm)}
                    className="p-1.5 text-slate-400 hover:text-[#245BFF] cursor-pointer"
                    title="Save Item"
                  >
                    <Save className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: FAQS MANAGER */}
      {activeSubTab === 'faqs' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search FAQs by question, answer, category..."
                value={faqSearch}
                onChange={(e) => setFaqSearch(e.target.value)}
                className="w-full text-xs pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#245BFF]"
              />
            </div>

            <button
              type="button"
              onClick={() => setIsAddingFaq(!isAddingFaq)}
              className="px-3.5 py-2 btn-vivid-blue text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer self-start sm:self-auto shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAddingFaq ? 'Cancel' : 'Add New FAQ'}</span>
            </button>
          </div>

          {/* Add FAQ Form */}
          {isAddingFaq && (
            <form onSubmit={handleAddFaq} className="p-4 bg-blue-50/50 rounded-2xl border border-blue-200 space-y-3 animate-in fade-in">
              <div className="font-bold text-xs text-blue-950 flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#245BFF]" />
                <span>Create New Frequently Asked Question</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2 space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-500">Question</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. How can I confirm my order using MTN MoMo?"
                    value={newFaq.question}
                    onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#245BFF]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-500">Category</label>
                  <select
                    value={newFaq.category}
                    onChange={(e) => setNewFaq({ ...newFaq, category: e.target.value })}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#245BFF]"
                  >
                    <option value="General">General</option>
                    <option value="Delivery">Delivery &amp; Courier</option>
                    <option value="Payments">Payments &amp; MoMo</option>
                    <option value="Returns">Returns &amp; Sizing</option>
                    <option value="Warranty">Warranty &amp; Genuine</option>
                    <option value="Pickup">Lugogo Pick-up</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500">Answer</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Provide a clear, helpful response for Ugandan athletes..."
                  value={newFaq.answer}
                  onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#245BFF]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingFaq(false)}
                  className="px-3 py-1.5 btn-secondary text-xs rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 btn-vivid-blue text-xs font-bold rounded-lg cursor-pointer shadow-xs"
                >
                  Publish FAQ
                </button>
              </div>
            </form>
          )}

          {/* FAQs List */}
          <div className="space-y-3">
            {filteredFaqs.map((faq) => {
              const isEditing = editingFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className={`p-4 rounded-xl border transition-all bg-white space-y-3 ${
                    faq.isActive ? 'border-slate-200 shadow-2xs' : 'border-slate-200/60 bg-slate-50/60 opacity-60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                          {faq.category}
                        </span>
                        {!faq.isActive && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                            Hidden from public
                          </span>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={faq.question}
                            onChange={(e) => handleUpdateFaq(faq.id, 'question', e.target.value)}
                            className="w-full text-xs font-bold text-slate-900 border border-slate-300 rounded-lg p-2 focus:border-[#245BFF] focus:outline-none"
                          />
                          <textarea
                            rows={3}
                            value={faq.answer}
                            onChange={(e) => handleUpdateFaq(faq.id, 'answer', e.target.value)}
                            className="w-full text-xs text-slate-600 border border-slate-300 rounded-lg p-2 focus:border-[#245BFF] focus:outline-none"
                          />
                        </div>
                      ) : (
                        <div>
                          <h4 className="text-xs font-black text-slate-900">{faq.question}</h4>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">{faq.answer}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleFaqActive(faq.id)}
                        className={`p-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                          faq.isActive
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                        title={faq.isActive ? 'Hide FAQ' : 'Show FAQ'}
                      >
                        {faq.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (isEditing) {
                            handleSaveAll(helpForm);
                            setEditingFaqId(null);
                          } else {
                            setEditingFaqId(faq.id);
                          }
                        }}
                        className="px-2.5 py-1.5 btn-secondary text-xs rounded-lg cursor-pointer"
                      >
                        {isEditing ? 'Save' : 'Edit'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteFaq(faq.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        title="Delete FAQ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: POLICIES & LIVE HELP */}
      {activeSubTab === 'policies' && (
        <div className="space-y-5">
          {/* Sizing & Return Policy */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <ReturnIcon className="w-4 h-4 text-purple-600" />
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wide">
                Return &amp; Sizing Exchange Policy
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500">Exchange Window Days</label>
                <input
                  type="text"
                  value={helpForm.returnsPolicyDays}
                  onChange={(e) => setHelpForm({ ...helpForm, returnsPolicyDays: e.target.value })}
                  placeholder="e.g. 7 Days"
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#245BFF]"
                />
              </div>

              <div className="md:col-span-2 space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500">Policy Summary</label>
                <input
                  type="text"
                  value={helpForm.returnsPolicySummary}
                  onChange={(e) => setHelpForm({ ...helpForm, returnsPolicySummary: e.target.value })}
                  placeholder="Summary shown on checkout & help cards"
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#245BFF]"
                />
              </div>
            </div>
          </div>

          {/* Genuine Warranty Policy */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wide">
                Warranty &amp; Certified Authenticity Policy
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500">Coverage Duration</label>
                <input
                  type="text"
                  value={helpForm.warrantyPeriod}
                  onChange={(e) => setHelpForm({ ...helpForm, warrantyPeriod: e.target.value })}
                  placeholder="e.g. 30 to 90 Days"
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#245BFF]"
                />
              </div>

              <div className="md:col-span-2 space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500">Warranty Coverage Terms</label>
                <input
                  type="text"
                  value={helpForm.warrantySummary}
                  onChange={(e) => setHelpForm({ ...helpForm, warrantySummary: e.target.value })}
                  placeholder="Structural warranty terms"
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#245BFF]"
                />
              </div>
            </div>
          </div>

          {/* Live Help & Hotline Settings */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <Headphones className="w-4 h-4 text-[#245BFF]" />
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wide">
                Live Support Desk &amp; Hotline Contacts
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500">Hotline Phone Display</label>
                <input
                  type="text"
                  value={helpForm.hotlineDisplay}
                  onChange={(e) => setHelpForm({ ...helpForm, hotlineDisplay: e.target.value })}
                  placeholder="0200 804 020"
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#245BFF]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500">WhatsApp Number Display</label>
                <input
                  type="text"
                  value={helpForm.whatsappDisplay}
                  onChange={(e) => setHelpForm({ ...helpForm, whatsappDisplay: e.target.value })}
                  placeholder="+256 700 888 999"
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#245BFF]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500">Support Email</label>
                <input
                  type="email"
                  value={helpForm.supportEmail}
                  onChange={(e) => setHelpForm({ ...helpForm, supportEmail: e.target.value })}
                  placeholder="support@sportechathletes.ug"
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#245BFF]"
                />
              </div>
            </div>

            <div className="space-y-1 pt-1">
              <label className="text-[10px] uppercase font-bold text-slate-500">Live Chat Automated Welcome Message</label>
              <textarea
                rows={2}
                value={helpForm.liveHelpGreeting}
                onChange={(e) => setHelpForm({ ...helpForm, liveHelpGreeting: e.target.value })}
                placeholder="Welcome greeting when customer opens live help tab"
                className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#245BFF]"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => handleSaveAll(helpForm)}
              disabled={isSaving}
              className="px-5 py-2.5 btn-vivid-blue text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving...' : 'Save Policies & Hotline'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
