const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function loadData() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (e) {
    return { projects: [], entries: [], active: null };
  }
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function computeSummary(data) {
  const perProject = {};
  let total = 0;

  for (const p of data.projects) {
    perProject[p.id] = { id: p.id, name: p.name, seconds: 0 };
  }

  for (const e of data.entries) {
    if (!e.end) continue;
    const s = new Date(e.start).getTime();
    const t = new Date(e.end).getTime();
    const sec = Math.max(0, Math.round((t - s) / 1000));
    total += sec;
    if (perProject[e.projectId]) perProject[e.projectId].seconds += sec;
  }

  return {
    totalSeconds: total,
    perProject: Object.values(perProject)
  };
}

app.get('/api/projects', (req, res) => {
  const data = loadData();
  res.json(data.projects);
});

app.post('/api/projects', (req, res) => {
  const data = loadData();
  const { name } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Name required' });

  const project = { id: String(Date.now()), name: name.trim() };
  data.projects.push(project);
  saveData(data);

  res.json(project);
});

app.get('/api/entries', (req, res) => {
  const data = loadData();
  res.json({ entries: data.entries, active: data.active });
});

app.post('/api/start', (req, res) => {
  const data = loadData();
  const { projectId } = req.body;

  if (!projectId || !data.projects.find(p => p.id === projectId)) {
    return res.status(400).json({ error: 'Invalid projectId' });
  }

  if (data.active) {
    return res.status(400).json({ error: 'Already working on a project' });
  }

  data.active = { projectId, start: new Date().toISOString() };
  saveData(data);

  res.json(data.active);
});

app.post('/api/stop', (req, res) => {
  const data = loadData();

  if (!data.active) {
    return res.status(400).json({ error: 'No active work session' });
  }

  const entry = {
    projectId: data.active.projectId,
    start: data.active.start,
    end: new Date().toISOString()
  };

  data.entries.push(entry);
  data.active = null;
  saveData(data);

  res.json(entry);
});

app.get('/api/summary', (req, res) => {
  const data = loadData();
  res.json(computeSummary(data));
});

app.get('/api/data', (req, res) => {
  const data = loadData();
  res.json(data);
});

app.listen(PORT, () => {
  console.log(`Time Tracker running on http://localhost:${PORT}`);
});
