import { VIZ_META } from '../utils/detectType';

export default function Toolbar({
  vizTypes,
  activeType,
  recommendedType,
  onSelectType,
  fileName,
  onNewFile,
}) {
  return (
    <div className="toolbar">
      <div className="toolbar-group">
        {vizTypes.map((type) => {
          const meta = VIZ_META[type];
          if (!meta) return null;
          return (
            <button
              key={type}
              className={`toolbar-btn ${activeType === type ? 'active' : ''} ${
                recommendedType === type && activeType !== type ? 'recommended' : ''
              }`}
              onClick={() => onSelectType(type)}
              title={meta.description}
            >
              <span className="btn-icon">{meta.icon}</span>
              {meta.label}
            </button>
          );
        })}
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-file-info">
        <span className="toolbar-file-name" title={fileName}>
          📄 {fileName}
        </span>
        <button className="toolbar-new-file" onClick={onNewFile}>
          ← Back to Files
        </button>
      </div>
    </div>
  );
}
