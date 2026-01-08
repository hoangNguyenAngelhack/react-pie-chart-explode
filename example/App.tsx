import React, { useState } from 'react';
import { PieChart, PieSlice, PieChartConfig } from '../src';

const sampleData: PieSlice[] = [
  { value: 47, label: 'GH', color: '#4CAF50' },
  { value: 13.35, label: 'Holdings', color: '#8BC34A' },
  { value: 12, label: 'Category A', color: '#2196F3' },
  { value: 12, label: 'Category B', color: '#03A9F4' },
  { value: 5, label: 'Category C', color: '#FF9800' },
  { value: 4, label: 'Category D', color: '#E91E63' },
  { value: 3, label: 'Category E', color: '#9C27B0' },
  { value: 3.65, label: 'Other', color: '#795548' },
];

const App: React.FC = () => {
  // Chart config as single JSON object
  const [config, setConfig] = useState<PieChartConfig>({
    width: 500,
    height: 500,
    outerRadius: 180,
    innerRadius: 0,
    explodeOffset: 20,
    animationDuration: 200,
    showLabels: true,
    showPercentage: true,
    showOuterLabels: true,
    labelOffset: 25,
    strokeColor: '#1a1a2e',
    strokeWidth: 3,
  });

  const updateConfig = <K extends keyof PieChartConfig>(key: K, value: PieChartConfig[K]) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleSliceClick = (slice: PieSlice, index: number) => {
    console.log('Clicked:', slice.label, 'at index', index);
  };

  const tooltipRenderer = (slice: PieSlice, percentage: number) => (
    <div
      style={{
        background: 'rgba(0, 0, 0, 0.9)',
        color: '#fff',
        padding: '10px 14px',
        borderRadius: '6px',
        fontSize: '14px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
      }}
    >
      <div style={{ fontWeight: 'bold', marginBottom: '6px', display: 'flex', alignItems: 'center' }}>
        <span
          style={{
            display: 'inline-block',
            width: '14px',
            height: '14px',
            backgroundColor: slice.color,
            marginRight: '8px',
            borderRadius: '3px',
          }}
        />
        {slice.label}
      </div>
      <div style={{ color: '#ccc' }}>Value: {slice.value}</div>
      <div style={{ color: '#ccc' }}>Percentage: {percentage.toFixed(2)}%</div>
    </div>
  );

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
        display: 'flex',
        fontFamily: 'Arial, sans-serif',
        padding: '20px',
      }}
    >
      {/* Control Panel */}
      <div
        style={{
          width: '280px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '12px',
          padding: '20px',
          marginRight: '30px',
          height: 'fit-content',
          position: 'sticky',
          top: '20px',
        }}
      >
        <h2 style={{ color: '#fff', marginBottom: '20px', fontSize: '18px' }}>
          Control Panel
        </h2>

        {/* Toggle switches */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ color: '#fff', display: 'flex', alignItems: 'center', marginBottom: '12px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={config.showOuterLabels}
              onChange={(e) => updateConfig('showOuterLabels', e.target.checked)}
              style={{ marginRight: '10px', width: '18px', height: '18px' }}
            />
            Show Outer Labels
          </label>

          <label style={{ color: '#fff', display: 'flex', alignItems: 'center', marginBottom: '12px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={config.showLabels}
              onChange={(e) => updateConfig('showLabels', e.target.checked)}
              style={{ marginRight: '10px', width: '18px', height: '18px' }}
            />
            Show Label Text
          </label>

          <label style={{ color: '#fff', display: 'flex', alignItems: 'center', marginBottom: '12px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={config.showPercentage}
              onChange={(e) => updateConfig('showPercentage', e.target.checked)}
              style={{ marginRight: '10px', width: '18px', height: '18px' }}
            />
            Show Percentage
          </label>
        </div>

        {/* Sliders */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ color: '#fff', display: 'block', marginBottom: '6px' }}>
            Inner Radius: {config.innerRadius}px
          </label>
          <input
            type="range"
            min="0"
            max="120"
            value={config.innerRadius}
            onChange={(e) => updateConfig('innerRadius', Number(e.target.value))}
            style={{ width: '100%' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ color: '#fff', display: 'block', marginBottom: '6px' }}>
            Explode Offset: {config.explodeOffset}px
          </label>
          <input
            type="range"
            min="0"
            max="50"
            value={config.explodeOffset}
            onChange={(e) => updateConfig('explodeOffset', Number(e.target.value))}
            style={{ width: '100%' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ color: '#fff', display: 'block', marginBottom: '6px' }}>
            Animation Duration: {config.animationDuration}ms
          </label>
          <input
            type="range"
            min="0"
            max="1000"
            step="50"
            value={config.animationDuration}
            onChange={(e) => updateConfig('animationDuration', Number(e.target.value))}
            style={{ width: '100%' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ color: '#fff', display: 'block', marginBottom: '6px' }}>
            Stroke Width: {config.strokeWidth}px
          </label>
          <input
            type="range"
            min="0"
            max="10"
            value={config.strokeWidth}
            onChange={(e) => updateConfig('strokeWidth', Number(e.target.value))}
            style={{ width: '100%' }}
          />
        </div>

        {/* Presets */}
        <div style={{ marginTop: '24px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px' }}>
          <h3 style={{ color: '#fff', marginBottom: '12px', fontSize: '14px' }}>Presets</h3>
          <button
            onClick={() => setConfig(prev => ({
              ...prev,
              innerRadius: 0,
              explodeOffset: 20,
              showLabels: true,
              showPercentage: true,
              showOuterLabels: true,
            }))}
            style={{
              width: '100%',
              padding: '10px',
              marginBottom: '8px',
              background: '#4CAF50',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            Pie Chart
          </button>
          <button
            onClick={() => setConfig(prev => ({
              ...prev,
              innerRadius: 80,
              explodeOffset: 15,
              showLabels: false,
              showPercentage: true,
              showOuterLabels: true,
            }))}
            style={{
              width: '100%',
              padding: '10px',
              marginBottom: '8px',
              background: '#2196F3',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            Donut Chart
          </button>
          <button
            onClick={() => setConfig(prev => ({
              ...prev,
              innerRadius: 0,
              explodeOffset: 0,
              showLabels: false,
              showPercentage: false,
              showOuterLabels: false,
            }))}
            style={{
              width: '100%',
              padding: '10px',
              background: '#9C27B0',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            Minimal
          </button>
        </div>

        {/* Config JSON Display */}
        <div style={{ marginTop: '24px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px' }}>
          <h3 style={{ color: '#fff', marginBottom: '12px', fontSize: '14px' }}>Config JSON</h3>
          <pre
            style={{
              background: 'rgba(0,0,0,0.3)',
              padding: '12px',
              borderRadius: '6px',
              fontSize: '11px',
              color: '#8BC34A',
              overflow: 'auto',
              maxHeight: '200px',
            }}
          >
            {JSON.stringify(config, null, 2)}
          </pre>
        </div>
      </div>

      {/* Chart Display */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <h1 style={{ color: '#fff', marginBottom: '30px', fontSize: '28px' }}>
          React Pie Chart with Explode Animation
        </h1>

        <PieChart
          data={sampleData}
          config={config}
          onSliceClick={handleSliceClick}
          tooltipRenderer={tooltipRenderer}
        />

        <p style={{ color: '#888', marginTop: '20px', fontSize: '14px' }}>
          Hover over slices to see the explode effect
        </p>
      </div>
    </div>
  );
};

export default App;
