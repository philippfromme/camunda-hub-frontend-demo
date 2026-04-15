// ============================================================================
// Local context for DiagramEditorStore.
//
// Unlike UIStore (global), DiagramEditorStore is scoped to a specific editor
// session. Mount <DiagramEditorStoreProvider> around the editor subtree —
// when it unmounts the store is garbage collected. No reset() needed.
// ============================================================================

import { createContext, useContext, useMemo } from 'react';
import { DiagramEditorStore } from './DiagramEditorStore';

const DiagramEditorStoreContext = createContext(null);

export function DiagramEditorStoreProvider({ children, store: override }) {
  const store = useMemo(() => override ?? new DiagramEditorStore(), [override]);

  return (
    <DiagramEditorStoreContext.Provider value={store}>
      {children}
    </DiagramEditorStoreContext.Provider>
  );
}

export function useDiagramEditorStore() {
  const store = useContext(DiagramEditorStoreContext);
  if (!store) {
    throw new Error(
      'useDiagramEditorStore must be used within <DiagramEditorStoreProvider>'
    );
  }
  return store;
}
