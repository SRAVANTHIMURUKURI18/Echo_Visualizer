import { useState, useEffect, useCallback } from 'react';
import { fetchFileList, fetchFileData } from '../utils/api';

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function FileBrowser({ onSelectFile }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFiles = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await fetchFileList();
      setFiles(list);

      // Auto-select the latest file if there's exactly one
      if (list.length === 1) {
        const { name, data } = await fetchFileData(list[0].name);
        onSelectFile(data, name);
      }
    } catch {
      setError('Cannot connect to backend — make sure the server is running on port 5000');
    } finally {
      setLoading(false);
    }
  }, [onSelectFile]);

  useEffect(() => {
    loadFiles();
    // Poll every 5 seconds for new files from team members
    const interval = setInterval(async () => {
      try {
        const list = await fetchFileList();
        setFiles(list);
      } catch { /* silent retry */ }
    }, 5000);
    return () => clearInterval(interval);
  }, [loadFiles]);

  const handleSelect = async (fileName) => {
    try {
      const { name, data } = await fetchFileData(fileName);
      onSelectFile(data, name);
    } catch {
      setError('Failed to load file data');
    }
  };

  return (
    <div className="upload-overlay">
      <div className="upload-panel" style={{ width: 600 }}>
        <div className="upload-icon">📡</div>
        <h1 className="upload-title">Echo Visualizer</h1>
        <p className="upload-desc">
          JSON files from your team are fetched automatically.
          <br />
          Select one to generate visualizations.
          <br />
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            ⟳ Auto-refreshes every 5 seconds for new data
          </span>
        </p>

        {error && <div className="upload-error">{error}</div>}

        {loading && files.length === 0 ? (
          <div className="loading-spinner" style={{ height: 120 }}>
            <div className="spinner" />
          </div>
        ) : files.length === 0 ? (
          <div className="empty-file-list">
            <div style={{ fontSize: 40, marginBottom: 12 }}>⏳</div>
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
              Waiting for team members to send JSON data...
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 8 }}>
              When a teammate processes a YouTube URL, the data will appear here automatically.
            </p>
            <button
              onClick={loadFiles}
              style={{
                marginTop: 20,
                padding: '8px 20px',
                background: 'var(--gradient-primary)',
                border: 'none',
                borderRadius: 8,
                color: 'white',
                fontFamily: 'inherit',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              ↻ Refresh Now
            </button>
          </div>
        ) : (
          <div className="file-list">
            {files.map((file) => (
              <button
                key={file.name}
                className="file-item"
                onClick={() => handleSelect(file.name)}
              >
                <span className="file-item-icon">📄</span>
                <div className="file-item-info">
                  <span className="file-item-name">{file.name}</span>
                  <span className="file-item-meta">
                    {formatSize(file.size)} · Received {timeAgo(file.uploadedAt)}
                  </span>
                </div>
                <span className="file-item-arrow">→</span>
              </button>
            ))}
            <button
              onClick={loadFiles}
              className="refresh-btn"
              style={{
                marginTop: 12,
                padding: '8px 20px',
                background: 'transparent',
                border: '1px solid var(--border-glass)',
                borderRadius: 8,
                color: 'var(--text-secondary)',
                fontFamily: 'inherit',
                fontSize: 12,
                cursor: 'pointer',
                width: '100%',
              }}
            >
              ↻ Refresh list
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
