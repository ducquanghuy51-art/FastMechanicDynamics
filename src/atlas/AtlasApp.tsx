import { useCallback, useState } from 'react';
import { ApiDetail } from './components/detail/ApiDetail';
import { TopBar } from './components/layout/TopBar';
import { LibraryOverview } from './components/overview/LibraryOverview';
import { Sidebar } from './components/sidebar/Sidebar';
import { JS_LIBRARIES } from './data/libraries';
import { useLibraryExplorer } from './hooks/useLibraryExplorer';
import { useTheme } from './hooks/useTheme';
import { runAllMwesInBrowser } from './runtime/workerRunner';
import type { MweBatchReport } from './types/atlas';

export function AtlasApp() {
  const { theme, toggleTheme } = useTheme();
  const {
    activeLibrary,
    selectedApiId,
    setSelectedApiId,
    selectedEntry,
    searchQuery,
    setSearchQuery,
    expandedPillars,
    togglePillar,
    filteredMajorGroups,
    allItemsWithPillar,
    selectLibrary,
  } = useLibraryExplorer(JS_LIBRARIES);

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [batchReport, setBatchReport] = useState<MweBatchReport | null>(null);

  const handleRunAllMwes = useCallback(async () => {
    setSelectedApiId(null);
    const tagged = allItemsWithPillar.map((e) => ({ item: e.item, pillarName: e.pillarName }));
    const finalReport = await runAllMwesInBrowser(tagged, (progress) => {
      setBatchReport(progress);
    });
    setBatchReport(finalReport);
  }, [allItemsWithPillar, setSelectedApiId]);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        libraries={JS_LIBRARIES}
        activeLibrary={activeLibrary}
        filteredMajorGroups={filteredMajorGroups}
        selectedApiId={selectedApiId}
        searchQuery={searchQuery}
        expandedPillars={expandedPillars}
        batchReport={batchReport}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onSelectLibrary={selectLibrary}
        onSelectApi={setSelectedApiId}
        onSearchChange={setSearchQuery}
        onTogglePillar={togglePillar}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          libraryName={activeLibrary.packageName}
          pillarName={selectedEntry?.pillarName}
          apiName={selectedEntry?.item.name}
          theme={theme}
          onToggleTheme={toggleTheme}
          onSelectHome={() => setSelectedApiId(null)}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onRunAllMwes={() => void handleRunAllMwes()}
          batchReport={batchReport}
        />

        <main className="flex-1">
          {selectedEntry ? (
            <ApiDetail
              item={selectedEntry.item}
              pillarName={selectedEntry.pillarName}
              groupName={selectedEntry.groupName}
              onSelectApi={setSelectedApiId}
            />
          ) : (
            <LibraryOverview
              library={activeLibrary}
              batchReport={batchReport}
              onSelectApi={setSelectedApiId}
            />
          )}
        </main>
      </div>
    </div>
  );
}
