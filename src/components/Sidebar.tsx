import {
  BarChart3,
  FileSpreadsheet,
  FileUp,
  LayoutDashboard,
  X,
} from 'lucide-react';
import { NavSection } from '../types';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  availableYears: number[];
  selectedYear: number | 'all';
  onSelectYear: (year: number | 'all') => void;
  totalDocuments: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'upload', label: 'Upload Documents', icon: FileUp },
  { id: 'summary', label: 'Yearly Summary', icon: BarChart3 },
  { id: 'reports', label: 'Reports', icon: FileSpreadsheet },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  availableYears,
  selectedYear,
  onSelectYear,
  totalDocuments,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleNavClick = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col justify-between bg-[#0B132B] text-white transition-transform duration-200 ease-out lg:static lg:translate-x-0 border-r border-slate-800/80 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="flex items-center justify-between px-6 py-6 border-b border-white/10">
            <button
              type="button"
              onClick={() => handleNavClick('overview')}
              className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-lg"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                <BarChart3 className="h-5 w-5" />
              </span>
              <span className="text-[16px] font-semibold tracking-tight text-white whitespace-nowrap">
                Year-in-Review
              </span>
            </button>

            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="px-4 py-6 space-y-1.5" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-150 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                    isActive
                      ? 'bg-[#162347] text-white shadow-sm ring-1 ring-white/10'
                      : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      isActive ? 'text-blue-400' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Workspace Controls */}
        <div className="px-5 py-5 border-t border-white/10 space-y-4">
          <div>
            <label
              htmlFor="sidebar-year-filter"
              className="block text-xs font-medium text-slate-300 mb-2"
            >
              Review Period
            </label>
            <select
              id="sidebar-year-filter"
              value={selectedYear}
              onChange={(e) => {
                const val = e.target.value;
                onSelectYear(val === 'all' ? 'all' : Number(val));
              }}
              className="w-full rounded-xl border border-white/15 bg-[#162347] px-3 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none"
            >
              <option value="all">All Uploaded Years</option>
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr} Review
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl bg-[#162347]/80 px-4 py-3 border border-white/10">
            <p className="text-xs text-slate-300">Indexed Documents</p>
            <p className="mt-0.5 text-lg font-semibold text-white tabular-nums">
              {totalDocuments} {totalDocuments === 1 ? 'file' : 'files'}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
