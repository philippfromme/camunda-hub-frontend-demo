// ============================================================================
// React Context-based DI for MobX stores.
//
// This replaces the global singleton anti-pattern (55+ stores in the hub).
// Stores are:
// - Created per React subtree (or per app if truly global)
// - Provided via Context
// - Consumed via hooks (useUIStore, useDiagramEditorStore)
// - Testable: wrap component in <StoreProvider stores={{...}}> with mocks
// ============================================================================

import { createContext, useContext, useMemo } from 'react';
import { UIStore } from './UIStore';
import { DiagramEditorStore } from './DiagramEditorStore';

const StoreContext = createContext(null);

export function StoreProvider({ children, stores: overrides }) {
  const stores = useMemo(
    () => ({
      uiStore: new UIStore(),
      diagramEditorStore: new DiagramEditorStore(),
      ...overrides,
    }),
    // Only create once per mount — stores are long-lived
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  return <StoreContext.Provider value={stores}>{children}</StoreContext.Provider>;
}

function useStore(name) {
  const stores = useContext(StoreContext);
  if (!stores) throw new Error('useStore must be used within <StoreProvider>');
  return stores[name];
}

export function useUIStore() {
  return useStore('uiStore');
}

export function useDiagramEditorStore() {
  return useStore('diagramEditorStore');
}
