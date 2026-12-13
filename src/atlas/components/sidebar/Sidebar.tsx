import { ChevronDown, ChevronRight, Home, Search, X } from 'lucide-react';
import type { JsLibrary, JsMajorGroup, MweBatchReport } from '../../types/atlas';
import { LibrarySwitcher } from './LibrarySwitcher';

interface SidebarProps {
  libraries: readonly JsLibrary[];
  activeLibrary: JsLibrary;
  filteredMajorGroups: readonly JsMajorGroup[];
  selectedApiId: string | null;
  searchQuery: string;
  expandedPillars: Record<string, boolean>;
  batchReport: MweBatchReport | null;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectLibrary: (id: string) => void;
  onSelectApi: (id: string | null) => void;
  onSearchChange: (q: string) => void;
  onTogglePillar: (pillarId: string) => void;
}

export function Sidebar({
  libraries,
  activeLibrary,
  filteredMajorGroups,
  selectedApiId,
  searchQuery,
  expandedPillars,
  batchReport,
  mobileOpen,
  onCloseMobile,
  onSelectLibrary,
  onSelectApi,
  onSearchChange,
  onTogglePillar,
}: SidebarProps) {
  const statusMap = new Map<string, boolean>();
  if (batchReport) {
    for (const r of batchReport.results) {
      statusMap.set(r.id, r.ok);
    }
  }

  const handleSelect = (id: string | null) => {
    onSelectApi(id);
    onCloseMobile();
  };

  const sidebarBody = (
    <div className="flex h-full flex-col bg-white dark:bg-slate-950">
      <div className="flex items-center justify-between lg:block">
        <div className="flex-1">
          <LibrarySwitcher
            libraries={libraries}
            activeLibraryId={activeLibrary.id}
            onSelectLibrary={onSelectLibrary}
          />
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Đóng danh mục"
          className="mr-3 inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="border-b border-slate-200 p-3 dark:border-slate-800">
        <label className="relative block">
          <span className="sr-only">Tìm kiếm API</span>
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm API, subpath, mô tả..."
            className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-950"
          />
        </label>

        <button
          type="button"
          onClick={() => handleSelect(null)}
          className={`mt-2 flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
            selectedApiId === null
              ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white'
          }`}
        >
          <Home className="h-3.5 w-3.5 shrink-0" />
          <span>Tổng quan thư viện</span>
        </button>
      </div>

      <nav aria-label="Danh mục 7 trụ cột API" className="flex-1 overflow-y-auto px-2 py-3">
        {filteredMajorGroups.length === 0 ? (
          <div className="px-3 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Không tìm thấy API khớp &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          <div className="space-y-2">
            {filteredMajorGroups.map((pillar) => {
              const isExpanded = searchQuery.trim().length > 0 || (expandedPillars[pillar.id] ?? true);
              const pillarCount = pillar.groups.reduce((acc, g) => acc + g.items.length, 0);

              return (
                <div key={pillar.id} className="pb-1">
                  <button
                    type="button"
                    onClick={() => onTogglePillar(pillar.id)}
                    aria-expanded={isExpanded}
                    className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      {isExpanded ? (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      )}
                      <span className="truncate">{pillar.name}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] font-normal text-slate-400 tabular-nums">
                      {pillarCount}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="mt-1 space-y-2.5 pl-3">
                      {pillar.groups.map((group) => (
                        <div key={group.id}>
                          <div className="px-2 py-0.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                            {group.name}
                          </div>
                          <ul className="mt-0.5 space-y-0.5">
                            {group.items.map((item) => {
                              const isActive = item.id === selectedApiId;
                              const testStatus = statusMap.get(item.id);
                              return (
                                <li key={item.id}>
                                  <button
                                    type="button"
                                    onClick={() => handleSelect(item.id)}
                                    className={`flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors ${
                                      isActive
                                        ? 'bg-blue-600 font-medium text-white'
                                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white'
                                    }`}
                                  >
                                    <span className="truncate font-mono text-[12px]">{item.name}</span>
                                    <span
                                      className={`shrink-0 font-mono text-[10px] ${
                                        isActive
                                          ? 'text-blue-100'
                                          : testStatus === true
                                            ? 'text-emerald-600 dark:text-emerald-400'
                                            : testStatus === false
                                              ? 'text-rose-600 dark:text-rose-400'
                                              : 'text-slate-400 dark:text-slate-500'
                                      }`}
                                    >
                                      {testStatus === true
                                        ? 'OK'
                                        : testStatus === false
                                          ? 'ERR'
                                          : item.subpath === '.'
                                            ? 'core'
                                            : item.subpath.replace('./', '')}
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden h-screen w-72 shrink-0 border-r border-slate-200 dark:border-slate-800 lg:sticky lg:top-0 lg:block">
        {sidebarBody}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full w-80 max-w-[85vw] border-r border-slate-200 dark:border-slate-800">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
