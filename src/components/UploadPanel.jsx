import { useRef, useState, useCallback } from 'react';

export default function UploadPanel({ onFileLoad }) {
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const processFile = useCallback(
    (file) => {
      setError('');
      if (!file) return;

      if (!file.name.endsWith('.json')) {
        setError('Please upload a .json file');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target.result);
          onFileLoad(parsed, file.name);
        } catch {
          setError('Invalid JSON — could not parse the file');
        }
      };
      reader.onerror = () => setError('Failed to read the file');
      reader.readAsText(file);
    },
    [onFileLoad]
  );

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files?.[0];
      processFile(file);
    },
    [processFile]
  );

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const handleClick = () => fileRef.current?.click();

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    processFile(file);
  };

  return (
    <div className="upload-overlay">
      <div className="upload-panel">
        <div className="upload-icon">📊</div>
        <h1 className="upload-title">JSON Visualizer</h1>
        <p className="upload-desc">
          Drop a <strong>.json</strong> file from your team member and instantly
          generate mind maps, flowcharts, pie charts, and more.
        </p>

        <div
          className={`drop-zone ${dragOver ? 'drag-over' : ''}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={handleClick}
        >
          <p className="drop-zone-text">
            Drag & drop your <strong>.json</strong> file here, or{' '}
            <span>browse</span>
          </p>
          <p className="drop-zone-hint">Supports any valid JSON structure</p>
          <input
            ref={fileRef}
            type="file"
            accept=".json"
            className="file-input"
            onChange={handleChange}
          />
        </div>

        {error && <div className="upload-error">{error}</div>}
      </div>
    </div>
  );
}
