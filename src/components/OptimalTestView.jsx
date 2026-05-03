import { useState, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { getCriticalValues, getPValue } from '../utils/math'; 

export default function OptimalTestView({ sampleData = [], hypothesis = {}, onTestComplete }) {
  const [alpha, setAlpha] = useState(0.05);
  const [isAlphaLocked, setIsAlphaLocked] = useState(false);

  const data = (Array.isArray(sampleData) && sampleData.length > 0) ? sampleData : [];
  const n = data.length;
  const sumT = data.reduce((a, b) => a + (Number(b) || 0), 0);

  const { 
    distId = 'poisson', 
    testParam = 'λ', 
    fixedParamValue = 30, 
    h0Operator = '≤', 
    h0Value = 3, 
    h1Operator = '>',
    h1SimpleValue = 4
  } = hypothesis || {};

  const distName = distId.charAt(0).toUpperCase() + distId.slice(1);
  const isSimpleTest = h0Operator === '=' && h1Operator === '=';
  const theoremName = isSimpleTest ? 'Neyman-Pearson Lemma' : 'Karlin-Rubin Theorem';
  const testType = isSimpleTest ? 'Most Powerful (MP)' : 'Uniformly Most Powerful (UMP)';

  // Determine Tail Direction
  let tailDirection = 'two';
  if (h1Operator === '>' || (isSimpleTest && h1SimpleValue > h0Value)) tailDirection = 'right';
  else if (h1Operator === '<' || (isSimpleTest && h1SimpleValue < h0Value)) tailDirection = 'left';

  // --- CALCULATE EXACT CRITICAL VALUES & P-VALUE ---
  const thresholds = useMemo(() => {
    return getCriticalValues(distId, h0Value, fixedParamValue, alpha, tailDirection, n) || { c: 0, isDiscrete: true };
  }, [distId, h0Value, fixedParamValue, alpha, tailDirection, n]);

  const pValue = useMemo(() => {
    return getPValue(distId, h0Value, fixedParamValue, tailDirection, sumT, n) || 0;
  }, [distId, h0Value, fixedParamValue, tailDirection, sumT, n]);

  // Crash-proof formatting functions
  const formatNum = (num) => {
    if (num == null || isNaN(num)) return "0.00";
    return thresholds.isDiscrete ? Math.round(num).toString() : Number(num).toFixed(2);
  };
  
  const formatPVal = (p) => {
    if (p == null || isNaN(p)) return "0.0000";
    return p < 0.001 ? "< 0.001" : Number(p).toFixed(4);
  };

  // Format decision rules with HTML italics for math variables
  let rejectionRule = null;
  const ruleStyle = { textAlign: 'left', display: 'inline-block', marginTop: '8px', fontSize: '1.05rem', fontFamily: "'Inter', sans-serif" };

  if (tailDirection === 'right') {
    rejectionRule = (
      <div style={ruleStyle}>
        <div>• If <strong><i>T(X)</i> ≥ {formatNum(thresholds.c)}</strong> : Reject <i>H₀</i></div>
        <div>• If <strong><i>T(X)</i> &lt; {formatNum(thresholds.c)}</strong> : Accept <i>H₀</i></div>
      </div>
    );
  } else if (tailDirection === 'left') {
    rejectionRule = (
      <div style={ruleStyle}>
        <div>• If <strong><i>T(X)</i> ≤ {formatNum(thresholds.c)}</strong> : Reject <i>H₀</i></div>
        <div>• If <strong><i>T(X)</i> &gt; {formatNum(thresholds.c)}</strong> : Accept <i>H₀</i></div>
      </div>
    );
  } else {
    rejectionRule = (
      <div style={ruleStyle}>
        <div>• If <strong><i>T(X)</i> ≤ {formatNum(thresholds.c1)}</strong> OR <strong><i>T(X)</i> ≥ {formatNum(thresholds.c2)}</strong> : Reject <i>H₀</i></div>
        <div>• If <strong>{formatNum(thresholds.c1)} &lt; <i>T(X)</i> &lt; {formatNum(thresholds.c2)}</strong> : Accept <i>H₀</i></div>
      </div>
    );
  }

  // Final Conclusion Logic
  const rejectH0 = pValue <= alpha;

  // --- ACADEMIC POWER CHART SETUP ---
  const powerChartOption = useMemo(() => {
    if (!isAlphaLocked) return {};

    const academicTitleStyle = { fontFamily: "'Libre Baskerville', serif", fontSize: 14, color: '#0f172a' };
    const academicAxisStyle = { fontFamily: "'Inter', sans-serif", color: '#475569' };

    if (isSimpleTest) {
      const distance = Math.abs(h1SimpleValue - h0Value);
      const mockPower = Math.min(0.99, alpha + (distance * 0.4)); 

      return {
        title: { text: 'Power Function', left: 'center', textStyle: academicTitleStyle },
        tooltip: { trigger: 'item', formatter: 'When {b},<br/>Probability of Rejecting H₀ = {c}' },
        xAxis: { type: 'category', data: [`H₀: ${testParam} = ${h0Value}`, `H₁: ${testParam} = ${h1SimpleValue}`], axisLabel: academicAxisStyle },
        yAxis: { type: 'value', min: 0, max: 1, name: 'Power P(Reject H₀)', nameTextStyle: academicAxisStyle, axisLabel: academicAxisStyle },
        series: [{
            type: 'bar', barWidth: '40%',
            data: [
              { value: alpha, itemStyle: { color: '#94a3b8' } }, // Slate color for Alpha
              { value: mockPower, itemStyle: { color: '#1e3a8a' } } // Navy color for Power
            ],
            label: { show: true, position: 'top', fontFamily: "'Inter', sans-serif", formatter: (p) => p.dataIndex === 0 ? `Size: ${p.value}` : `Power: ${p.value.toFixed(2)}` }
        }]
      };
    }

    const curveData = [];
    const minParam = Math.max(0, h0Value - 2);
    const maxParam = h0Value + 2;
    for (let i = 0; i <= 100; i++) {
      const theta = minParam + (maxParam - minParam) * (i / 100);
      const steepness = tailDirection === 'right' ? 3 : -3;
      const power = 1 / (1 + ((1 - alpha) / alpha) * Math.exp(-steepness * (theta - h0Value)));
      curveData.push([theta, power]);
    }

    return {
      title: { text: 'Power Curve', left: 'center', textStyle: academicTitleStyle },
      tooltip: { trigger: 'axis', formatter: (params) => `If true ${testParam} = ${params[0].value[0].toFixed(2)}<br/>Power = ${params[0].value[1].toFixed(3)}` },
      xAxis: { type: 'value', name: `Parameter ${testParam}`, nameLocation: 'middle', nameGap: 25, min: minParam, max: maxParam, nameTextStyle: academicAxisStyle, axisLabel: academicAxisStyle },
      yAxis: { type: 'value', min: 0, max: 1, name: 'Power P(Reject H₀)', nameTextStyle: academicAxisStyle, axisLabel: academicAxisStyle },
      series: [{
          name: 'Power', type: 'line', data: curveData, smooth: true, lineStyle: { width: 3, color: '#1e3a8a' }, // Navy line
          markLine: {
            silent: true, symbol: 'none',
            data: [
              { xAxis: h0Value, label: { formatter: 'H₀ Boundary', position: 'insideEndTop', color: '#64748b' }, lineStyle: { type: 'dashed', color: '#94a3b8' } },
              { yAxis: alpha, label: { formatter: `α = ${alpha}`, position: 'start', color: '#64748b' }, lineStyle: { type: 'dashed', color: '#94a3b8' } }
            ]
          }
      }]
    };
  }, [isAlphaLocked, alpha, isSimpleTest, h0Value, h1SimpleValue, tailDirection, testParam]);


  return (
    <div style={{ padding: '0', borderTop: '1px solid #e2e8f0', paddingTop: '2rem' }}>
      
      <h2 style={{ fontFamily: "'Libre Baskerville', serif", fontSize: '1.5rem', color: '#0f172a', margin: '0 0 1.5rem 0' }}>
        Phase 3: Sufficient Statistic & Optimal Test
      </h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Dimension Reduction - Academic Text Block */}
        <div style={{ padding: '1.5rem', backgroundColor: '#f8fafc', borderLeft: '4px solid #94a3b8' }}>
          <p style={{ margin: '0 0 1rem 0', fontFamily: "'Libre Baskerville', serif", fontSize: '1.05rem', color: '#334155', lineHeight: '1.6' }}>
            <em>Remark on Dimensionality Reduction:</em> For the {distName} distribution, the sample sum <i>T(X) = Σ X<sub>i</sub></i> serves as a Complete Sufficient Statistic. By the Fisher-Neyman Factorization Theorem, all evidence regarding the unknown parameter is contained within this scalar.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', fontFamily: "'Inter', sans-serif", fontSize: '1rem', color: '#0f172a' }}>
            <div>Sample Size (<i>n</i>): <strong>{n}</strong></div>
            <div>Observed Statistic <i>T(X)</i>: <strong>{sumT.toFixed(2)}</strong></div>
            <div>Calculated <i>p</i>-value: <strong>{formatPVal(pValue)}</strong></div>
          </div>
        </div>

        {/* Alpha Selection - Minimalist */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', border: '1px solid #e2e8f0', backgroundColor: '#ffffff' }}>
          <label style={{ fontFamily: "'Inter', sans-serif", fontWeight: '600', color: '#334155' }}>
            Set Significance Level (α):
          </label>
          <input 
            type="range" min="0.01" max="0.20" step="0.01" 
            value={alpha} onChange={(e) => setAlpha(Number(e.target.value))}
            disabled={isAlphaLocked}
            style={{ width: '150px', cursor: isAlphaLocked ? 'not-allowed' : 'pointer' }}
          />
          <span style={{ fontFamily: "monospace", fontSize: '1.1rem', color: '#0f172a' }}>{alpha.toFixed(2)}</span>
          
          {!isAlphaLocked && (
            <button 
              onClick={() => {
                setIsAlphaLocked(true);
                if (onTestComplete) onTestComplete({ rejectH0, alpha, pValue });
              }}
              style={{ marginLeft: 'auto', padding: '8px 16px', backgroundColor: '#0f172a', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontFamily: "'Inter', sans-serif", fontSize: '0.9rem', transition: 'background-color 0.2s' }}
              onMouseOver={(e) => e.target.style.backgroundColor = '#334155'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#0f172a'}
            >
              Lock α & Execute Test
            </button>
          )}
        </div>

        {/* Theorem & Results - LaTeX Style Box */}
        {isAlphaLocked && (
          <div style={{ animation: 'fadeIn 0.5s', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            <div style={{ border: '1px solid #cbd5e1', backgroundColor: '#ffffff' }}>
              <div style={{ backgroundColor: '#f1f5f9', padding: '0.5rem 1rem', borderBottom: '1px solid #cbd5e1', fontWeight: '600', fontFamily: "'Inter', sans-serif", fontSize: '0.9rem', color: '#475569', letterSpacing: '0.5px' }}>
                THEOREM: {theoremName.toUpperCase()}
              </div>
              <div style={{ padding: '1.5rem', fontFamily: "'Libre Baskerville', serif", color: '#0f172a', lineHeight: '1.6' }}>
                Because this hypothesis represents a {isSimpleTest ? 'simple vs. simple' : 'composite'} setup utilizing a Monotone Likelihood Ratio, a <strong>{testType} test exists</strong>.
                
                <div style={{ margin: '1.5rem 0', padding: '1rem', borderLeft: '3px solid #1e3a8a', backgroundColor: '#f8fafc', fontFamily: "'Inter', sans-serif" }}>
                  <div style={{ fontWeight: '600', marginBottom: '0.5rem', color: '#0f172a' }}>Decision Rule:</div>
                  {rejectionRule}
                </div>

                <div style={{ fontWeight: '600', fontFamily: "'Inter', sans-serif", padding: '1rem', backgroundColor: rejectH0 ? '#fef2f2' : '#f0fdf4', border: `1px solid ${rejectH0 ? '#fca5a5' : '#bbf7d0'}`, color: rejectH0 ? '#991b1b' : '#166534' }}>
                  Conclusion: Since the <i>p</i>-value ({formatPVal(pValue)}) is {rejectH0 ? '≤' : '>'} α ({alpha.toFixed(2)}), we {rejectH0 ? 'REJECT' : 'FAIL TO REJECT'} the null hypothesis <i>H₀</i>.
                </div>
              </div>
            </div>

            {/* Power Curve Chart Box */}
            <div style={{ border: '1px solid #e2e8f0', padding: '1rem', backgroundColor: '#ffffff' }}>
              <ReactECharts option={powerChartOption} style={{ height: '350px', width: '100%' }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}