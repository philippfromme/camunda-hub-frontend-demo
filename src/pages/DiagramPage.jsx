// ============================================================================
// DiagramPage — the editor page.
//
// Demonstrates:
// - Server state (diagram data, comments) via TanStack Query
// - Client state (selection, tool, panel) via MobX
// - bpmn-js modeler with proper lifecycle
// - No init()/reset() cascade — React owns the lifecycle via useEffect
// - Save uses a mutation that updates the query cache (optimistic-ish)
// ============================================================================

import { useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { useDiagram, useUpdateDiagram } from '../api/queries';
import { useUIStore } from '../stores/StoreProvider';
import { DiagramEditorStoreProvider, useDiagramEditorStore } from '../stores/DiagramEditorStoreContext';
import { BpmnEditor } from '../components/BpmnEditor';
import { PropertiesPanel } from '../components/PropertiesPanel';
import { CommentsPanel } from '../components/CommentsPanel';

export const DiagramPage = observer(function DiagramPage() {
  const { diagramId } = useParams();

  return (
    <DiagramEditorStoreProvider key={diagramId}>
      <DiagramPageContent diagramId={diagramId} />
    </DiagramEditorStoreProvider>
  );
});

const DiagramPageContent = observer(function DiagramPageContent({ diagramId }) {
  const { data: diagram, isLoading, error } = useDiagram(diagramId);
  const editorStore = useDiagramEditorStore();
  const updateDiagram = useUpdateDiagram();
  const uiStore = useUIStore();

  // Keep latest XML for save — we don't need this in MobX,
  // it's transient between edits
  const xmlRef = { current: diagram?.xml };

  const handleXmlChange = useCallback((newXml) => {
    xmlRef.current = newXml;
  }, []);

  const handleSave = () => {
    if (!xmlRef.current) return;
    updateDiagram.mutate(
      { id: diagramId, xml: xmlRef.current },
      {
        onSuccess: () => {
          editorStore.setDirty(false);
          uiStore.addToast('Diagram saved', 'success');
        },
        onError: (err) => {
          uiStore.addToast(`Save failed: ${err.message}`, 'error');
        },
      }
    );
  };

  if (isLoading) return <div className="loading">Loading diagram…</div>;
  if (error) return <div className="error-msg">Error: {error.message}</div>;

  return (
    <div className="main-content">
      {/* Toolbar */}
      <div className="toolbar">
        <Link to={`/projects/${diagram.projectId}`}>
          ← Back
        </Link>
        <span className="toolbar-title">{diagram.name}</span>
        {editorStore.isDirty && <span className="dirty-badge">unsaved</span>}
        <button onClick={() => editorStore.togglePanel()}>
          {editorStore.isPanelOpen ? 'Hide Panel' : 'Show Panel'}
        </button>
        <button
          className="primary"
          onClick={handleSave}
          disabled={!editorStore.isDirty || updateDiagram.isPending}
        >
          {updateDiagram.isPending ? 'Saving…' : 'Save'}
        </button>
      </div>

      {/* Editor + Panel */}
      <div className="editor-area">
        <BpmnEditor xml={diagram.xml} onXmlChange={handleXmlChange} />

        {editorStore.isPanelOpen && (
          <div className="properties-panel">
            <PropertiesPanel />
            <CommentsPanel diagramId={diagramId} />
          </div>
        )}
      </div>
    </div>
  );
});
