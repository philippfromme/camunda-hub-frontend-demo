// ============================================================================
// DiagramEditorStore — pure CLIENT state for the BPMN editor.
//
// This is what currentDiagramStore (800+ lines) should become after
// extracting server state to TanStack Query. ~40 lines instead of 800.
//
// Patterns demonstrated:
// - makeAutoObservable (preferred over makeObservable)
// - observable.ref for the bpmn-js modeler instance (avoid deep proxying)
// - enforceActions-compliant (all mutations are in actions)
// - No server calls, no API imports, no singleton export
// - Provided via React Context (see StoreProvider)
// ============================================================================

import { makeAutoObservable } from 'mobx';

export class DiagramEditorStore {
  /** @type {import('bpmn-js/lib/Modeler').default | null} */
  modeler = null;

  selectedElementId = null;
  activeTool = 'hand';
  isPanelOpen = true;
  isDirty = false;

  constructor() {
    makeAutoObservable(this, {
      // Don't deep-proxy the bpmn-js modeler — it's a massive object
      // with DOM refs, event buses, etc. Just track the reference.
      modeler: false,
    });
  }

  setModeler(modeler) {
    this.modeler = modeler;
  }

  selectElement(elementId) {
    this.selectedElementId = elementId;
  }

  clearSelection() {
    this.selectedElementId = null;
  }

  setActiveTool(tool) {
    this.activeTool = tool;
  }

  togglePanel() {
    this.isPanelOpen = !this.isPanelOpen;
  }

  setDirty(dirty) {
    this.isDirty = dirty;
  }

  get hasSelection() {
    return this.selectedElementId !== null;
  }

  reset() {
    this.modeler = null;
    this.selectedElementId = null;
    this.activeTool = 'hand';
    this.isPanelOpen = true;
    this.isDirty = false;
  }
}
