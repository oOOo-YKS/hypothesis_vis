import { useState, useEffect } from 'react';

const DISTRIBUTIONS = [
  { id: 'poisson', label: 'Poisson(λ)', testParam: 'λ', fixedParam: null, min: 0.1, step: 0.1 },
  { id: 'binomial', label: 'Binomial(30, p)', testParam: 'p', fixedParam: 'n', fixedValue: 30, min: 0.01, max: 0.99, step: 0.05 },
  { id: 'exponential', label: 'Exponential(λ)', testParam: 'λ', fixedParam: null, min: 0.1, step: 0.1 },
  { id: 'geometric', label: 'Geometric(p)', testParam: 'p', fixedParam: null, min: 0.01, max: 0.99, step: 0.05 },
  { id: 'gamma', label: 'Gamma(30, θ)', testParam: 'θ', fixedParam: 'k', fixedValue: 30, min: 0.1, step: 0.1 }
];

export default function HypothesisBuilder({ onConfirm }) {
  const [selectedDistId, setSelectedDistId] = useState('poisson');
  
  const [h0Operator, setH0Operator] = useState('≤'); 
  const [h0Value, setH0Value] = useState(3);
  const [h1Operator, setH1Operator] = useState('>');
  const [h1SimpleValue, setH1SimpleValue] = useState(4); 

  const activeDist = DISTRIBUTIONS.find(d => d.id === selectedDistId);

  const handleDistChange = (distId) => {
    setSelectedDistId(distId);
    const newDist = DISTRIBUTIONS.find(d => d.id === distId);
    
    setH0Operator('≤'); 
    
    if (newDist.id === 'binomial') {
      setH0Value(0.5);   
      setH1SimpleValue(0.7);
    } else if (newDist.id === 'gamma') {
      setH0Value(2.0);    
      setH1SimpleValue(3.0);
    } else if (['geometric'].includes(newDist.id)) {
      setH0Value(0.5); 
      setH1SimpleValue(0.7);
    } else {
      setH0Value(3.0);  
      setH1SimpleValue(4.0);
    }
  };

  useEffect(() => {
    if (h0Operator === '≤') setH1Operator('>');
    else if (h0Operator === '≥') setH1Operator('<');
    else if (h0Operator === '=' && !['<', '>', '≠', '='].includes(h1Operator)) setH1Operator('≠'); 
  }, [h0Operator]);

  const handleConfirmClick = () => {
    if (onConfirm) {
      onConfirm({
        distId: selectedDistId,
        testParam: activeDist.testParam,
        h0Operator,
        h0Value,
        h1Operator,
        h1SimpleValue,
        fixedParamValue: activeDist.fixedParam ? activeDist.fixedValue : null
      });
    }
  };

  const stepValue = ['binomial', 'geometric'].includes(activeDist.id) ? 0.05 : 0.1;

  // Shared styling for the select/input elements to keep them uniformly academic
  const inputStyle = {
    padding: '6px', 
    border: '1px solid #94a3b8', 
    fontFamily: "'Inter', sans-serif", 
    fontSize: '1rem',
    outline: 'none',
    backgroundColor: '#ffffff'
  };

  return (
    <div style={{ padding: '0', borderTop: '1px solid #e2e8f0', paddingTop: '2rem' }}>
      
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontFamily: "'Libre Baskerville', serif", fontSize: '1.5rem', color: '#0f172a', margin: '0 0 0.5rem 0' }}>
          Phase 2: Formal Hypothesis Formulation
        </h2>
        <p style={{ fontFamily: "'Libre Baskerville', serif", fontSize: '1.05rem', color: '#334155', margin: '0' }}>
          Define the Null ($H_0$) and Alternative ($H_1$) Hypotheses. The parameter space constraints are strictly enforced to prevent mathematical overlap.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* STEP 1 & 2: Data Model Assumptions */}
        <div style={{ padding: '1.5rem', backgroundColor: '#f8fafc', borderLeft: '4px solid #64748b' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <label style={{ fontFamily: "'Inter', sans-serif", fontWeight: '600', color: '#334155', fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Assumed Underlying Model:
            </label>
            <select 
              value={selectedDistId} 
              onChange={(e) => handleDistChange(e.target.value)} 
              style={{ ...inputStyle, width: '200px', cursor: 'pointer' }}
            >
              {DISTRIBUTIONS.map(dist => (
                <option key={dist.id} value={dist.id}>{dist.label}</option>
              ))}
            </select>
            
            {activeDist.fixedParam && (
              <span style={{ fontFamily: "'Libre Baskerville', serif", fontSize: '1.1rem', color: '#0f172a', marginLeft: '1rem' }}>
                Given known property: <i>{activeDist.fixedParam}</i> = <strong>{activeDist.fixedValue}</strong>
              </span>
            )}
          </div>
        </div>

        {/* H0 and H1 Setup */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          
          {/* NULL HYPOTHESIS BOX */}
          <div style={{ padding: '1.5rem', border: '1px solid #e2e8f0', backgroundColor: '#ffffff' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '1rem', color: '#0f172a', fontFamily: "'Inter', sans-serif", fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Null Hypothesis (<i style={{fontFamily: "'Libre Baskerville', serif"}}>H₀</i>)
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1.3rem', fontFamily: "'Libre Baskerville', serif", fontStyle: 'italic', marginRight: '8px' }}>
                {activeDist.testParam}
              </span>
              <select value={h0Operator} onChange={(e) => setH0Operator(e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
                <option value="≤"> ≤ </option>
                <option value="≥"> ≥ </option>
                <option value="="> = </option>
              </select>
              <input type="number" value={h0Value} onChange={(e) => setH0Value(Number(e.target.value))} min={activeDist.min} step={stepValue} style={{ ...inputStyle, width: '80px' }} />
            </div>
          </div>

          {/* ALTERNATIVE HYPOTHESIS BOX */}
          <div style={{ padding: '1.5rem', border: '1px solid #e2e8f0', backgroundColor: '#ffffff' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '1rem', color: '#0f172a', fontFamily: "'Inter', sans-serif", fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Alternative Hypothesis (<i style={{fontFamily: "'Libre Baskerville', serif"}}>H₁</i>)
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1.3rem', fontFamily: "'Libre Baskerville', serif", fontStyle: 'italic', marginRight: '8px' }}>
                {activeDist.testParam}
              </span>
              {['≤', '≥'].includes(h0Operator) ? (
                <span style={{ padding: '6px 12px', backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', fontFamily: "'Inter', sans-serif" }}>
                  {h1Operator}
                </span>
              ) : (
                <select value={h1Operator} onChange={(e) => setH1Operator(e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
                  <option value=">"> &gt; </option>
                  <option value="<"> &lt; </option>
                  <option value="≠"> ≠ </option>
                  <option value="="> = </option>
                </select>
              )}
              {h1Operator === '=' ? (
                <input type="number" value={h1SimpleValue} onChange={(e) => setH1SimpleValue(Number(e.target.value))} min={activeDist.min} step={stepValue} style={{ ...inputStyle, width: '80px' }} />
              ) : (
                <span style={{ fontSize: '1.2rem', fontFamily: "monospace", paddingLeft: '8px', color: '#334155' }}>
                  {h0Value}
                </span>
              )}
            </div>
            {h1Operator === '=' && h1SimpleValue === h0Value && (
              <p style={{ margin: '8px 0 0 0', fontSize: '0.85rem', color: '#991b1b', fontFamily: "'Inter', sans-serif" }}>
                * Invalid: H₁ cannot equal H₀.
              </p>
            )}
          </div>
        </div>

        {/* Lock In Button */}
        <div style={{ textAlign: 'left', marginTop: '0.5rem' }}>
          <button 
            onClick={handleConfirmClick}
            disabled={h1Operator === '=' && h1SimpleValue === h0Value} 
            style={{ 
              padding: '10px 20px', 
              fontSize: '1rem', 
              fontFamily: "'Inter', sans-serif",
              backgroundColor: (h1Operator === '=' && h1SimpleValue === h0Value) ? '#cbd5e1' : '#0f172a', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: (h1Operator === '=' && h1SimpleValue === h0Value) ? 'not-allowed' : 'pointer', 
              transition: 'background-color 0.2s' 
            }}
          >
            Lock In Hypotheses & Proceed
          </button>
        </div>

      </div>
    </div>
  );
}