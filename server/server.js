import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5000;
const DATA_DIR = path.join(__dirname, 'data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// ─── GET /api/files ─────────────────────────────────────────
// List all available JSON files
app.get('/api/files', (req, res) => {
  try {
    const files = fs.readdirSync(DATA_DIR)
      .filter(f => f.endsWith('.json'))
      .map(f => {
        const filePath = path.join(DATA_DIR, f);
        const stats = fs.statSync(filePath);
        return {
          name: f,
          size: stats.size,
          uploadedAt: stats.mtime.toISOString(),
        };
      })
      .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));

    res.json({ files });
  } catch (err) {
    res.status(500).json({ error: 'Failed to list files' });
  }
});

// ─── GET /api/files/:name ───────────────────────────────────
// Get contents of a specific JSON file
app.get('/api/files/:name', (req, res) => {
  try {
    const filePath = path.join(DATA_DIR, req.params.name);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }
    const content = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    res.json({ name: req.params.name, data: content });
  } catch (err) {
    res.status(500).json({ error: 'Failed to read file' });
  }
});

// ─── POST /api/files ────────────────────────────────────────
// Upload / save a new JSON file
// Body: { name: "filename.json", data: { ... } }
app.post('/api/files', (req, res) => {
  try {
    let { name, data } = req.body;
    if (!name || !data) {
      return res.status(400).json({ error: 'Both "name" and "data" fields are required' });
    }
    if (!name.endsWith('.json')) name += '.json';

    // Sanitize filename
    name = name.replace(/[^a-zA-Z0-9_\-\.]/g, '_');

    const filePath = path.join(DATA_DIR, name);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');

    res.status(201).json({ message: 'File saved', name });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save file' });
  }
});

// ─── DELETE /api/files/:name ────────────────────────────────
app.delete('/api/files/:name', (req, res) => {
  try {
    const filePath = path.join(DATA_DIR, req.params.name);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }
    fs.unlinkSync(filePath);
    res.json({ message: 'File deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete file' });
  }
});

app.listen(PORT, () => {
  console.log(`\n🚀 Echo API server running at http://localhost:${PORT}`);
  console.log(`   POST   /api/files          — Upload JSON`);
  console.log(`   GET    /api/files           — List all files`);
  console.log(`   GET    /api/files/:name     — Get file data`);
  console.log(`   DELETE /api/files/:name     — Delete a file\n`);
});
