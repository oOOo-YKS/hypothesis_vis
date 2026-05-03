import { useState, useEffect, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { generateSample, calculateKDE } from '../utils/math';

const DISTRIBUTIONS = [
  { id: 'poisson', label: 'Poisson(λ)' },
  { id: 'binomial', label: 'Binomial(30, p)' },
  { id: 'exponential', label: 'Exponential(λ)' },
  { id: 'geometric', label: 'Geometric(p)' },
  { id: 'gamma', label: 'Gamma(30, θ)' }
];

export default function BlindGuessChart({ onDataGenerated }) {
  const [sampleData, setSampleData] = useState([]);
  const [kdeData, setKdeData] = useState([]);
  const [empiricalStats, setEmpiricalStats] = useState({ mean: 0, std: 0 });

  const generateHiddenSample = () => {
    const randomChoice = DISTRIBUTIONS[Math.floor(Math.random() * DISTRIBUTIONS.length)].id;

    let params = {};
    switch (randomChoice) {
      case 'poisson': 
        params = { lambda: Math.floor(Math.random() * 15) + 2 }; 
        break;
      case 'binomial': 
        params = { n: 30, p: Math.random() * 0.5 + 0.1 }; 
        break;
      case 'exponential': 
        params = { lambda: Math.random() * 1.5 + 0.1 }; 
        break;
      case 'geometric': 
        params = { p: Math.random() * 0.4 + 0.1 }; 
        break;
      case 'gamma': 
        params = { k: 30, theta: Math.random() * 0.4 + 0.1 }; 
        break;
      default: break;
    }

    const rawSample = generateSample(randomChoice, params, 50);
    setSampleData(rawSample);

    if (onDataGenerated) {
      onDataGenerated(rawSample, { distId: randomChoice, params }); 
    }

    const n = rawSample.length;
    const mean = rawSample.reduce((a, b) => a + b, 0) / n;
    const variance = rawSample.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / n;
    setEmpiricalStats({ mean, std: Math.sqrt(variance) });

    const minX = Math.max(0, Math.min(...rawSample) - 1); 
    const maxX = Math.max(...rawSample) * 1.2; 
    
    const xPoints = Array.from({ length: 100 }, (_, i) => minX + (maxX - minX) * (i / 99));
    const yValues = calculateKDE(rawSample, xPoints);

    setKdeData(xPoints.map((x, i) => [x, yValues[i]]));
  };

  useEffect(() => {
    generateHiddenSample();
  }, []);

  // Redesigned the chart to use a muted, academic color palette (Navy and Slate)
  const option = useMemo(() => {
    return {
      grid: { bottom: 60, top: 20 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'value',
        name: `Value (X)\nSample Mean: ${empiricalStats.mean.toFixed(2)}  |  Sample Std: ${empiricalStats.std.toFixed(2)}`,
        nameLocation: 'middle',
        nameGap: 35,
        nameTextStyle: { color: '#475569', fontSize: 13, lineHeight: 18, fontFamily: "'Inter', sans-serif" }
      },
      yAxis: { 
        type: 'value', 
        name: 'Density',
        nameTextStyle: { fontFamily: "'Inter', sans-serif", color: '#475569' } 
      },
      series: [
        {
          name: 'KDE Curve',
          type: 'line',
          data: kdeData,
          smooth: true,
          symbol: 'none',
          lineStyle: { width: 2, color: '#334155' },
          areaStyle: { color: 'rgba(51, 65, 85, 0.05)' } 
        },
        {
          name: 'Raw Observations',
          type: 'scatter',
          data: sampleData.map(val => [val, 0]),
          symbolSize: 6,
          itemStyle: { color: '#0f172a', opacity: 0.7 } 
        }
      ]
    };
  }, [sampleData, kdeData, empiricalStats]);

  return (
    <div style={{ padding: '0 0 2rem 0' }}>
      
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontFamily: "'Libre Baskerville', serif", fontSize: '1.5rem', color: '#0f172a', margin: '0 0 1rem 0' }}>
          Phase 1: Empirical Data Generation
        </h2>
        <p style={{ fontFamily: "'Libre Baskerville', serif", fontSize: '1.05rem', color: '#334155', margin: '0 0 1.5rem 0', lineHeight: '1.6' }}>
          The empirical data presented below is drawn from a hidden probability distribution belonging to one of the following structural families:
        </p>
        
        {/* Academic "Tags" replacing the colorful badges */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          {DISTRIBUTIONS.map(dist => (
            <div
              key={dist.id}
              style={{
                padding: '6px 12px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#f8fafc',
                color: '#0f172a',
                fontFamily: 'monospace',
                fontSize: '1rem',
                userSelect: 'none'
              }}
            >
              {dist.label}
            </div>
          ))}
        </div>

        {/* Minimalist Flat Button */}
        <button 
          onClick={generateHiddenSample}
          style={{ padding: '8px 16px', fontFamily: "'Inter', sans-serif", fontSize: '0.9rem', border: '1px solid #cbd5e1', backgroundColor: 'transparent', color: '#334155', cursor: 'pointer', transition: 'background-color 0.2s' }}
          onMouseOver={(e) => e.target.style.backgroundColor = '#f1f5f9'}
          onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
        >
          Generate New Hidden Sample
        </button>
      </div>

      {/* Chart wrapper with a clean border */}
      <div style={{ border: '1px solid #e2e8f0', padding: '1rem', backgroundColor: '#ffffff' }}>
        <ReactECharts option={option} style={{ height: '350px', width: '100%' }} />
      </div>
    </div>
  );
}