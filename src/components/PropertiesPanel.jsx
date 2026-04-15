import { observer } from 'mobx-react-lite';
import { useDiagramEditorStore } from '../stores/DiagramEditorStoreContext';

export const PropertiesPanel = observer(function PropertiesPanel() {
  const editorStore = useDiagramEditorStore();

  return (
    <div>
      <h3>Properties</h3>
      {editorStore.hasSelection ? (
        <dl className="element-info">
          <dt>Element ID</dt>
          <dd>{editorStore.selectedElementId}</dd>
          <dt>Active Tool</dt>
          <dd>{editorStore.activeTool}</dd>
        </dl>
      ) : (
        <div className="empty">Select an element to see its properties</div>
      )}
    </div>
  );
});
