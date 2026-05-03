import { useMemo } from 'react';

export default function TruthRevealView({ trueModel, hypothesis, testResult }) {
  if (!trueModel || !hypothesis || !testResult) return null;

  const { distId: trueDistId, params: trueParams } = trueModel;
  const { distId: hypDistId, testParam, h0Operator, h0Value } = hypothesis;
  const { rejectH0, alpha, pValue } = testResult;

  const isCorrectFamily = trueDistId === hypDistId;

  // 1. Fixed the '?' issue by dynamically getting the true parameter symbol
  let trueParamValue = 0;
  let trueParamSymbol = '';
  switch (trueDistId) {
    case 'poisson': trueParamValue = trueParams.lambda; trueParamSymbol = 'λ'; break;
    case 'binomial': trueParamValue = trueParams.p; trueParamSymbol = 'p'; break;
    case 'exponential': trueParamValue = trueParams.lambda; trueParamSymbol = 'λ'; break;
    case 'geometric': trueParamValue = trueParams.p; trueParamSymbol = 'p'; break;
    case 'gamma': trueParamValue = trueParams.theta; trueParamSymbol = 'θ'; break;
    default: break;
  }

  // 2. Assess reality
  let isH0True = false;
  if (h0Operator === '≤') isH0True = trueParamValue <= h0Value;
  else if (h0Operator === '≥') isH0True = trueParamValue >= h0Value;
  else if (h0Operator === '=') isH0True = Math.abs(trueParamValue - h0Value) < 0.0001;

  // 3. Academic Verdict Generation
  let verdictTitle = '';
  let verdictColor = '';
  let verdictDesc = '';

  if (!isCorrectFamily) {
    verdictTitle = 'Model Misspecification';
    verdictColor = '#b45309'; // Amber/Brown
    verdictDesc = `The hypothesis assumed a ${hypDistId} distribution, but the empirical data was generated from a ${trueDistId} distribution. The resulting critical values and p-values are fundamentally invalid due to structural misspecification.`;
  } else if (isH0True && !rejectH0) {
    verdictTitle = 'Correct Decision (True Negative)';
    verdictColor = '#166534'; // Academic Green
    verdictDesc = `The null hypothesis (H₀) was TRUE in reality, and the optimal test successfully failed to reject it, thereby avoiding a Type I Error.`;
  } else if (!isH0True && rejectH0) {
    verdictTitle = 'Correct Decision (True Positive)';
    verdictColor = '#166534'; 
    verdictDesc = `The null hypothesis (H₀) was FALSE in reality, and the optimal test successfully rejected it. The power of the test was sufficient to detect the true underlying parameter.`;
  } else if (isH0True && rejectH0) {
    verdictTitle = 'Type I Error (False Positive)';
    verdictColor = '#991b1b'; // Academic Red
    verdictDesc = `The null hypothesis (H₀) was actually TRUE, but the observed sample was unusually extreme purely by chance (p = ${pValue.toFixed(4)} ≤ α). The test falsely rejected a true null hypothesis.`;
  } else if (!isH0True && !rejectH0) {
    verdictTitle = 'Type II Error (False Negative)';
    verdictColor = '#c2410c'; // Rust/Orange
    verdictDesc = `The null hypothesis (H₀) was FALSE, but the optimal test failed to reject it. The true parameter (${trueParamValue.toFixed(3)}) may have been too close to the hypothesized boundary, lacking sufficient statistical power at the chosen α level.`;
  }

  return (
    <div style={{ padding: '0', borderTop: '2px dashed #cbd5e1', paddingTop: '2rem', marginTop: '2rem', animation: 'fadeIn 1s ease-in-out' }}>
      
      <h2 style={{ fontFamily: "'Libre Baskerville', serif", fontSize: '1.5rem', color: '#0f172a', margin: '0 0 1.5rem 0' }}>
        Phase 4: Post-Hoc Analysis (Simulation Ground Truth)
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        
        {/* Ground Truth Box */}
        <div style={{ padding: '1.5rem', border: '1px solid #e2e8f0', backgroundColor: '#ffffff' }}>
          <h3 style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', textTransform: 'uppercase', color: '#64748b', fontFamily: "'Inter', sans-serif", letterSpacing: '0.5px' }}>
            Underlying Data Generation Model
          </h3>
          <div style={{ fontFamily: "monospace", fontSize: '1.2rem', color: '#0f172a', marginBottom: '1rem' }}>
            {/* The ? is gone. We use trueParamSymbol to mathematically display the exact truth. */}
            {trueDistId.charAt(0).toUpperCase() + trueDistId.slice(1)}(<i>{trueParamSymbol}</i> = {trueParamValue.toFixed(3)})
          </div>
          <div style={{ fontFamily: "'Inter', sans-serif", fontSize: '0.95rem', color: '#334155' }}>
            Status of <i>H₀</i> in Reality: <strong style={{ color: isH0True ? '#166534' : '#991b1b' }}>{isH0True ? 'TRUE' : 'FALSE'}</strong>
          </div>
        </div>

        {/* Verdict Box */}
        <div style={{ padding: '1.5rem', border: `1px solid ${verdictColor}`, backgroundColor: '#ffffff', borderTop: `4px solid ${verdictColor}` }}>
          <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', color: verdictColor, fontFamily: "'Inter', sans-serif" }}>
            {verdictTitle}
          </h3>
          <p style={{ margin: '0', fontFamily: "'Libre Baskerville', serif", fontSize: '0.95rem', color: '#334155', lineHeight: '1.6' }}>
            {verdictDesc}
          </p>
        </div>

      </div>

      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <button 
          onClick={() => window.location.reload()}
          style={{ padding: '10px 24px', fontSize: '1rem', fontFamily: "'Inter', sans-serif", border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', color: '#334155', borderRadius: '4px', cursor: 'pointer', transition: 'background-color 0.2s' }}
          onMouseOver={(e) => e.target.style.backgroundColor = '#e2e8f0'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#f8fafc'}
        >
          Initialize New Monte Carlo Scenario
        </button>
      </div>

    </div>
  );
}