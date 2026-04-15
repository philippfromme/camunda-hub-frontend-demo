# Camunda Hub Frontend Demo

A demo app showing how to properly combine **React**, **MobX**, and **TanStack Query** for a Camuunda Hub frontend — based on an assessment of state management in the Camunda Hub frontend ([`camunda/camunda-hub/frontend/apps/hub`](https://github.com/camunda/camunda-hub/tree/main/frontend/apps/hub)).

## Running

```bash
npm install
npm run dev
```

This starts both the Express API server (`:3001`) and the Vite dev server (`:5173`).

## What This Demo Proves

### 1. Server State and Client State Are Different Things

The most impactful pattern in this demo: **server state and client state live in different systems**.

| | Server state | Client state |
|-|--------------|--------------|
| **Tool** | TanStack Query | MobX |
| **Source of truth** | The server | The browser |
| **Examples in this app** | Projects, diagrams, comments | Selected element, panel open/closed, dirty flag, active tool |
| **What it needs** | Caching, refetch, invalidation, retry, loading/error states | Reactive updates, derived values, fine-grained re-renders |

**Why it matters:** In the assessed codebase, "god stores" like `currentDiagramStore` (800+ lines) own both API calls *and* editor state. Every test needs API mocks even when you only care about selection. Splitting them produces a ~70-line MobX store (`DiagramEditorStore`) and a 5-line TanStack Query hook (`useDiagram`), each independently testable.

**Where to look:**
- Server state hooks → [`src/api/queries.js`](src/api/queries.js)
- Client state store → [`src/stores/DiagramEditorStore.js`](src/stores/DiagramEditorStore.js)
- Both used together → [`src/pages/DiagramPage.jsx`](src/pages/DiagramPage.jsx)

### 2. TanStack Query Gives You Data Freshness for Free

The assessed codebase has zero data freshness mechanisms — no TTL, no refetch on focus, no stale-while-revalidate. Data is considered fresh forever until the user navigates away and back.

This demo configures TanStack Query with:

```js
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,          // data considered fresh for 30s
      refetchOnWindowFocus: true,  // refetch when user tabs back
      retry: 1,                    // retry failed requests once
    },
  },
});
```

It also demonstrates **cache invalidation on mutations**: saving a diagram updates the single-diagram cache and invalidates the project's diagram list. Adding a comment invalidates the comment list. No manual refetching needed.

**Where to look:**
- Query client config → [`src/App.jsx`](src/App.jsx)
- Cache invalidation after save → `useUpdateDiagram()` in [`src/api/queries.js`](src/api/queries.js)
- Cache invalidation after comment → `useAddComment()` in [`src/api/queries.js`](src/api/queries.js)

### 3. `enforceActions: 'always'` Makes MobX Mutations Traceable

Without `enforceActions`, any code anywhere can mutate observable state. MobX's transactional model is defeated — you can't track what changed state or why.

This demo enables it at startup:

```js
configure({
  enforceActions: 'always',
  computedRequiresReaction: true,
});
```

Every state mutation in the app goes through an action. Try removing `runInAction()` from the event handlers in `BpmnEditor.jsx` — MobX will throw.

**Where to look:** [`src/stores/configure.js`](src/stores/configure.js)

### 4. Context-Based DI Instead of Global Singletons

The assessed codebase has 55+ global singleton stores imported directly:

```js
// The anti-pattern (from assessment)
import { currentDiagramStore } from 'stores';
```

This makes stores untestable without the full singleton graph, prevents per-subtree scoping, and creates circular dependency chains.

This demo provides stores via React Context, with **global stores** at the app root and **local stores** scoped to the subtree that needs them:

```jsx
// Global store — lives for the app's lifetime
<StoreProvider>
  <App />
</StoreProvider>

// Local store — created/destroyed with the component
<DiagramEditorStoreProvider key={diagramId}>
  <DiagramPageContent />
</DiagramEditorStoreProvider>

// Consuming (same hook regardless of scope)
const editorStore = useDiagramEditorStore();

// Testing — just pass a mock store
<DiagramEditorStoreProvider store={mockStore}>
  <ComponentUnderTest />
</DiagramEditorStoreProvider>
```

Local stores eliminate the init/reset problem: when `diagramId` changes, React unmounts the provider, the old store is garbage collected, and a fresh one is created. No manual `reset()` needed.

**Where to look:**
- Global store provider → [`src/stores/StoreProvider.jsx`](src/stores/StoreProvider.jsx)
- Local store provider → [`src/stores/DiagramEditorStoreContext.jsx`](src/stores/DiagramEditorStoreContext.jsx)

### 5. Small Focused Stores Instead of God Stores

The assessed codebase has stores like `currentDiagramStore` (800+ lines) and `projectStore` (1000+ lines) that mix server state, client state, API calls, derived values, and lifecycle methods.

This demo has two small stores with clear boundaries:

| Store | Lines | Responsibility |
|-------|-------|---------------|
| `DiagramEditorStore` | ~70 | Editor client state: selection, tool, panel, dirty flag |
| `UIStore` | ~40 | App-wide UI state: sidebar, theme, toasts |

Neither store makes API calls. Neither knows about the other.

**Where to look:**
- [`src/stores/DiagramEditorStore.js`](src/stores/DiagramEditorStore.js)
- [`src/stores/UIStore.js`](src/stores/UIStore.js)

### 6. Proper Modeler Lifecycle via useEffect (No init/reset Cascades)

The assessed codebase has a manual `init()`/`reset()` lifecycle where pages must call the right methods on the right stores in the right order. The Diagram page resets 17 stores across 2 components. A `useWaitForCleanupsToComplete` hack delays rendering by one tick so old cleanups run before new inits.

This demo lets React own the lifecycle. The `DiagramEditorStore` is a **local store** scoped to the editor subtree via `key={diagramId}` — when the diagram changes, the entire subtree (including the store) is unmounted and recreated:

```jsx
// DiagramPage mounts a local store provider
<DiagramEditorStoreProvider key={diagramId}>
  <DiagramPageContent />
</DiagramEditorStoreProvider>

// BpmnEditor creates/destroys the modeler via useEffect
useEffect(() => {
  const modeler = await initModeler(container, xml);

  return () => {
    modeler.destroy(); // cleanup on unmount — store is GC'd automatically
  };
}, [xml]);
```

No init/reset cascades. No timing hacks. No `reset()` method on the store. Component mount = init, unmount = cleanup.

**Where to look:** [`src/components/BpmnEditor.jsx`](src/components/BpmnEditor.jsx)

### 7. Avoiding Deep-Proxying of Complex Objects

MobX deep-proxies all observable properties by default. This is a problem for objects like `bpmn-js` modeler instances — massive objects with DOM refs, event buses, and internal state that shouldn't be tracked.

This demo marks the modeler as non-observable:

```js
makeAutoObservable(this, {
  modeler: false,  // don't proxy this 
});
```

The store only tracks *whether* a modeler exists, not its internals.

**Where to look:** `DiagramEditorStore` constructor in [`src/stores/DiagramEditorStore.js`](src/stores/DiagramEditorStore.js)

### 8. No Render-Body Side Effects

The assessed codebase has service calls and store inits running directly in component/hook bodies — firing on every render instead of being guarded by `useEffect`.

In this demo, all side effects (modeler creation, event listener attachment) happen inside `useEffect`, never in the render body.

**Where to look:** [`src/components/BpmnEditor.jsx`](src/components/BpmnEditor.jsx) — compare to the anti-patterns described in the assessment (#5)

### 9. `makeAutoObservable` Consistency

The assessed codebase splits roughly evenly between `makeObservable` (~43 stores) and `makeAutoObservable` (~42 stores). `makeObservable` requires manual annotation blocks that drift out of sync.

This demo uses `makeAutoObservable` exclusively. Explicit annotations are only used when needed (e.g., opting the modeler out of observation).

### 10. Thin API Client + Query Key Factories

The API layer has two clean parts:

1. **A thin fetch wrapper** ([`src/api/client.js`](src/api/client.js)) — no state, no store imports, easily testable
2. **Query key factories** ([`src/api/queries.js`](src/api/queries.js)) — centralized key definitions prevent typo bugs and make invalidation predictable

In the assessed codebase, services import stores directly (`OrganizationService` reads live `userStore` state), creating bidirectional dependencies. Here, the API client is a pure function layer — it takes parameters and returns promises.

## Architecture Diagram

```
┌──────────────────────────────────────────────────────────┐
│                     React Components                     │
│  (observer() for MobX reactivity, hooks for queries)     │
├──────────────────────┬───────────────────────────────────┤
│                      │                                   │
│   MobX Stores        │   TanStack Query                  │
│   (client state)     │   (server state)                  │
│                      │                                   │
│   DiagramEditorStore │   useProjects()                   │
│   • selectedElement  │   useDiagram(id)                  │
│   • activeTool       │   useComments(diagramId)          │
│   • isPanelOpen      │   useUpdateDiagram()              │
│   • isDirty          │   useAddComment()                 │
│                      │         │                         │
│   UIStore            │         │                         │
│   • sidebarOpen      │         ▼                         │
│   • toasts           │   API Client (fetch)              │
│                      │   • getProjects()                 │
│   Provided via       │   • getDiagram(id)                │
│   React Context      │   • updateDiagram(id, xml)        │
│   (not singletons)   │   • addComment(diagramId, text)   │
│                      │                                   │
├──────────────────────┴───────────────────────────────────┤
│                    Express API Server                    │
│                    (localhost:3001)                      │
└──────────────────────────────────────────────────────────┘
```

## File Structure

```
server/
  index.js                 Express API with seed data
src/
  api/
    client.js              Thin fetch wrapper (no state)
    queries.js             TanStack Query hooks + key factories
  stores/
    configure.js                  MobX enforceActions + guards
    DiagramEditorStore.js         Editor client state (~60 lines)
    DiagramEditorStoreContext.jsx Local store provider + hook
    UIStore.js                    App UI state (~40 lines)
    StoreProvider.jsx             Global store provider (UIStore)
  components/
    BpmnEditor.jsx         bpmn-js with proper lifecycle
    PropertiesPanel.jsx    MobX-observed selection display
    CommentsPanel.jsx      TanStack Query for comments
    Toasts.jsx             MobX-observed toast notifications
  pages/
    HomePage.jsx           Project list (server state only)
    ProjectPage.jsx        Diagram list (server state only)
    DiagramPage.jsx        Editor (server + client state)
  App.jsx                  Root with QueryClient + StoreProvider
  main.jsx                 Entry point (MobX config runs first)
  styles.css               Carbon-inspired design system
```
