import { useMemo, useState } from 'react';
import type { JsApiItem, JsLibrary } from '../types/atlas';

export function useLibraryExplorer(libraries: readonly JsLibrary[]) {
  const [selectedLibraryId, setSelectedLibraryId] = useState<string>(libraries[0]?.id ?? 'fastmechanicdynamics');
  const [selectedApiId, setSelectedApiId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedPillars, setExpandedPillars] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    const first = libraries[0];
    if (first) {
      for (const mg of first.majorGroups) {
        init[mg.id] = true;
      }
    }
    return init;
  });

  const activeLibrary = useMemo(
    () => libraries.find((lib) => lib.id === selectedLibraryId) ?? libraries[0]!,
    [libraries, selectedLibraryId],
  );

  const allItemsWithPillar = useMemo(() => {
    const list: { item: JsApiItem; pillarId: string; pillarName: string; groupName: string }[] = [];
    for (const mg of activeLibrary.majorGroups) {
      for (const g of mg.groups) {
        for (const item of g.items) {
          list.push({ item, pillarId: mg.id, pillarName: mg.name, groupName: g.name });
        }
      }
    }
    return list;
  }, [activeLibrary]);

  const selectedEntry = useMemo(
    () => (selectedApiId ? allItemsWithPillar.find((e) => e.item.id === selectedApiId) ?? null : null),
    [allItemsWithPillar, selectedApiId],
  );

  const filteredMajorGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeLibrary.majorGroups;

    return activeLibrary.majorGroups
      .map((mg) => {
        const groups = mg.groups
          .map((g) => ({
            ...g,
            items: g.items.filter(
              (item) =>
                item.name.toLowerCase().includes(q) ||
                item.title.toLowerCase().includes(q) ||
                item.summary.toLowerCase().includes(q) ||
                item.subpath.toLowerCase().includes(q) ||
                item.kind.toLowerCase().includes(q),
            ),
          }))
          .filter((g) => g.items.length > 0);
        return { ...mg, groups };
      })
      .filter((mg) => mg.groups.length > 0);
  }, [activeLibrary, searchQuery]);

  const togglePillar = (pillarId: string) => {
    setExpandedPillars((prev) => ({ ...prev, [pillarId]: !(prev[pillarId] ?? true) }));
  };

  const selectLibrary = (libId: string) => {
    setSelectedLibraryId(libId);
    setSelectedApiId(null);
    setSearchQuery('');
  };

  return {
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
  };
}
