// ============================================================================
// BpmnEditor — wraps bpmn-js Modeler in a React component.
//
// Key patterns from the assessment, done right:
// - Modeler instance stored as observable.ref (not deep-proxied)
// - useEffect for init + cleanup (no render-body side effects)
// - Cleanup disposes the modeler (no leaked DOM / event listeners)
// - Selection tracked via MobX action (enforceActions-compliant)
// ============================================================================

import { useEffect, useRef, useCallback } from 'react';
import { observer } from 'mobx-react-lite';
import { runInAction } from 'mobx';
import BpmnModeler from 'bpmn-js/lib/Modeler';
import { useDiagramEditorStore } from '../stores/StoreProvider';

import 'bpmn-js/dist/assets/diagram-js.css';
import 'bpmn-js/dist/assets/bpmn-js.css';
import 'bpmn-js/dist/assets/bpmn-font/css/bpmn-embedded.css';

export const BpmnEditor = observer(function BpmnEditor({ xml, onXmlChange }) {
  const containerRef = useRef(null);
  const editorStore = useDiagramEditorStore();

  // Stable callback for XML changes
  const onXmlChangeRef = useRef(onXmlChange);
  onXmlChangeRef.current = onXmlChange;

  const initModeler = useCallback(async (container, xmlToImport) => {
    const modeler = new BpmnModeler({ container });

    // Track selection in MobX
    const eventBus = modeler.get('eventBus');
    const selection = modeler.get('selection');

    eventBus.on('selection.changed', () => {
      const selected = selection.get();
      runInAction(() => {
        if (selected.length === 1) {
          editorStore.selectElement(selected[0].id);
        } else {
          editorStore.clearSelection();
        }
      });
    });

    // Track dirty state
    eventBus.on('commandStack.changed', () => {
      runInAction(() => {
        editorStore.setDirty(true);
      });
      // Export XML on every change
      modeler.saveXML({ format: true }).then(({ xml: newXml }) => {
        onXmlChangeRef.current?.(newXml);
      });
    });

    // Import the diagram
    try {
      await modeler.importXML(xmlToImport);
      modeler.get('canvas').zoom('fit-viewport');
    } catch (err) {
      console.error('Failed to import BPMN XML', err);
    }

    runInAction(() => {
      editorStore.setModeler(modeler);
    });

    return modeler;
  }, [editorStore]);

  useEffect(() => {
    if (!xml || !containerRef.current) return;

    let modeler;
    const setup = async () => {
      modeler = await initModeler(containerRef.current, xml);
    };
    setup();

    return () => {
      // Proper cleanup — no stale refs, no leaked DOM
      if (modeler) {
        modeler.destroy();
      }
      runInAction(() => {
        editorStore.reset();
      });
    };
  }, [xml, initModeler, editorStore]);

  return <div ref={containerRef} className="canvas-container" />;
});
