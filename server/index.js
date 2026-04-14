import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// --- Seed data ---

let nextCommentId = 100;

const SAMPLE_BPMN = `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL"
                  xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI"
                  xmlns:dc="http://www.omg.org/spec/DD/20100524/DC"
                  xmlns:di="http://www.omg.org/spec/DD/20100524/DI"
                  id="Definitions_1"
                  targetNamespace="http://bpmn.io/schema/bpmn">
  <bpmn:process id="Process_1" isExecutable="true">
    <bpmn:startEvent id="StartEvent_1" name="Start">
      <bpmn:outgoing>Flow_1</bpmn:outgoing>
    </bpmn:startEvent>
    <bpmn:task id="Task_1" name="Do something">
      <bpmn:incoming>Flow_1</bpmn:incoming>
      <bpmn:outgoing>Flow_2</bpmn:outgoing>
    </bpmn:task>
    <bpmn:endEvent id="EndEvent_1" name="End">
      <bpmn:incoming>Flow_2</bpmn:incoming>
    </bpmn:endEvent>
    <bpmn:sequenceFlow id="Flow_1" sourceRef="StartEvent_1" targetRef="Task_1" />
    <bpmn:sequenceFlow id="Flow_2" sourceRef="Task_1" targetRef="EndEvent_1" />
  </bpmn:process>
  <bpmndi:BPMNDiagram id="BPMNDiagram_1">
    <bpmndi:BPMNPlane id="BPMNPlane_1" bpmnElement="Process_1">
      <bpmndi:BPMNShape id="_BPMNShape_StartEvent_1" bpmnElement="StartEvent_1">
        <dc:Bounds x="180" y="160" width="36" height="36" />
        <bpmndi:BPMNLabel>
          <dc:Bounds x="186" y="203" width="25" height="14" />
        </bpmndi:BPMNLabel>
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="Task_1_di" bpmnElement="Task_1">
        <dc:Bounds x="270" y="138" width="100" height="80" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="EndEvent_1_di" bpmnElement="EndEvent_1">
        <dc:Bounds x="432" y="160" width="36" height="36" />
        <bpmndi:BPMNLabel>
          <dc:Bounds x="440" y="203" width="20" height="14" />
        </bpmndi:BPMNLabel>
      </bpmndi:BPMNShape>
      <bpmndi:BPMNEdge id="Flow_1_di" bpmnElement="Flow_1">
        <di:waypoint x="216" y="178" />
        <di:waypoint x="270" y="178" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_2_di" bpmnElement="Flow_2">
        <di:waypoint x="370" y="178" />
        <di:waypoint x="432" y="178" />
      </bpmndi:BPMNEdge>
    </bpmndi:BPMNPlane>
  </bpmndi:BPMNDiagram>
</bpmn:definitions>`;

const projects = [
  {
    id: '1',
    name: 'Order Processing',
    description: 'Main order processing workflows',
    collaborators: ['alice@example.com', 'bob@example.com'],
    createdAt: '2025-01-15T10:00:00Z',
    updatedAt: '2025-03-20T14:30:00Z',
  },
  {
    id: '2',
    name: 'User Onboarding',
    description: 'Customer onboarding flows',
    collaborators: ['alice@example.com', 'carol@example.com'],
    createdAt: '2025-02-01T09:00:00Z',
    updatedAt: '2025-04-01T11:00:00Z',
  },
];

const diagrams = [
  { id: '101', projectId: '1', name: 'Payment Flow', type: 'bpmn', xml: SAMPLE_BPMN, updatedAt: '2025-03-20T14:30:00Z' },
  { id: '102', projectId: '1', name: 'Shipping Flow', type: 'bpmn', xml: SAMPLE_BPMN, updatedAt: '2025-03-18T10:00:00Z' },
  { id: '103', projectId: '2', name: 'Welcome Email Flow', type: 'bpmn', xml: SAMPLE_BPMN, updatedAt: '2025-04-01T11:00:00Z' },
  { id: '104', projectId: '2', name: 'KYC Verification', type: 'bpmn', xml: SAMPLE_BPMN, updatedAt: '2025-03-25T09:00:00Z' },
];

const comments = [
  { id: 'c1', diagramId: '101', author: 'alice@example.com', text: 'Needs retry logic on payment gateway timeout', createdAt: '2025-03-19T10:00:00Z' },
  { id: 'c2', diagramId: '101', author: 'bob@example.com', text: 'Added error boundary event — please review', createdAt: '2025-03-20T14:00:00Z' },
  { id: 'c3', diagramId: '102', author: 'alice@example.com', text: 'Shipping provider selection needs a DMN table', createdAt: '2025-03-17T16:00:00Z' },
  { id: 'c4', diagramId: '103', author: 'carol@example.com', text: 'Template variables are not being replaced', createdAt: '2025-04-01T11:00:00Z' },
];

// --- Simulate latency ---
function delay(ms = 150) {
  return new Promise((r) => setTimeout(r, ms + Math.random() * 100));
}

// --- Routes ---

// Projects
app.get('/api/projects', async (_req, res) => {
  await delay();
  res.json(projects);
});

app.get('/api/projects/:id', async (req, res) => {
  await delay();
  const project = projects.find((p) => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  res.json(project);
});

// Diagrams
app.get('/api/projects/:projectId/diagrams', async (req, res) => {
  await delay();
  res.json(diagrams.filter((d) => d.projectId === req.params.projectId));
});

app.get('/api/diagrams/:id', async (req, res) => {
  await delay();
  const diagram = diagrams.find((d) => d.id === req.params.id);
  if (!diagram) return res.status(404).json({ error: 'Diagram not found' });
  res.json(diagram);
});

app.put('/api/diagrams/:id', async (req, res) => {
  await delay(100);
  const idx = diagrams.findIndex((d) => d.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Diagram not found' });
  const allowed = ['name', 'xml'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) diagrams[idx][key] = req.body[key];
  }
  diagrams[idx].updatedAt = new Date().toISOString();
  res.json(diagrams[idx]);
});

// Comments
app.get('/api/diagrams/:diagramId/comments', async (req, res) => {
  await delay();
  res.json(comments.filter((c) => c.diagramId === req.params.diagramId));
});

app.post('/api/diagrams/:diagramId/comments', async (req, res) => {
  await delay(100);
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'text is required' });
  const comment = {
    id: `c${++nextCommentId}`,
    diagramId: req.params.diagramId,
    author: 'you@example.com',
    text,
    createdAt: new Date().toISOString(),
  };
  comments.push(comment);
  res.status(201).json(comment);
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});
