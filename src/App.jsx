import { useState, useCallback, useMemo } from 'react';
import { detectType, getCompatibleTypes, VIZ_TYPES } from './utils/detectType';

import FileBrowser from './components/FileBrowser';
import Toolbar from './components/Toolbar';
import MindMapView from './components/MindMapView';
import FlowchartView from './components/FlowchartView';
import OrgChartView from './components/OrgChartView';
import PieChartView from './components/PieChartView';
import BarChartView from './components/BarChartView';

function App() {
  const [jsonData, setJsonData] = useState(null);
  const [fileName, setFileName] = useState('');
  const [activeType, setActiveType] = useState(null);
  const [recommendedType, setRecommendedType] = useState(null);

  const compatibleTypes = useMemo(() => {
    if (!jsonData) return [];
    return getCompatibleTypes(jsonData);
  }, [jsonData]);

  const handleSelectFile = useCallback((data, name) => {
    setJsonData(data);
    setFileName(name);
    const detected = detectType(data);
    setActiveType(detected.type);
    setRecommendedType(detected.type);
  }, []);

  const handleBack = useCallback(() => {
    setJsonData(null);
    setFileName('');
    setActiveType(null);
    setRecommendedType(null);
  }, []);

  const handleSelectType = useCallback((type) => {
    setActiveType(type);
  }, []);

  const renderVisualization = () => {
    if (!jsonData || !activeType) return null;

    switch (activeType) {
      case VIZ_TYPES.MINDMAP:
        return <MindMapView data={jsonData} />;
      case VIZ_TYPES.FLOWCHART:
        return <FlowchartView data={jsonData} />;
      case VIZ_TYPES.ORGCHART:
        return <OrgChartView data={jsonData} />;
      case VIZ_TYPES.PIECHART:
        return <PieChartView data={jsonData} />;
      case VIZ_TYPES.BARCHART:
        return <BarChartView data={jsonData} />;
      default:
        return <MindMapView data={jsonData} />;
    }
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-brand">
          <div className="header-logo">E</div>
          <div>
            <div className="header-title">Echo Visualizer</div>
            <div className="header-subtitle">JSON → Diagrams, Instantly</div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="main-content">
        {!jsonData ? (
          <FileBrowser onSelectFile={handleSelectFile} />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
            <Toolbar
              vizTypes={compatibleTypes}
              activeType={activeType}
              recommendedType={recommendedType}
              onSelectType={handleSelectType}
              fileName={fileName}
              onNewFile={handleBack}
            />
            {renderVisualization()}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
