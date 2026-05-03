import { useState } from 'react';
import BlindGuessChart from './components/BlindGuessChart';
import HypothesisBuilder from './components/HypothesisBuilder';
import OptimalTestView from './components/OptimalTestView';
import TruthRevealView from './components/TruthRevealView';
import './App.css';

function App() {
  const [globalSampleData, setGlobalSampleData] = useState([]); 
  const [globalTrueModel, setGlobalTrueModel] = useState(null); 
  const [globalHypothesis, setGlobalHypothesis] = useState(null);
  const [globalTestResult, setGlobalTestResult] = useState(null); 

  return (
    <div style={{ backgroundColor: '#f4f4f5', minHeight: '100vh', padding: '3rem 1rem' }}>
      <div style={{ maxWidth: '850px', margin: '0 auto', backgroundColor: 'white', padding: '3rem', border: '1px solid #d4d4d8', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
        
        <header style={{ borderBottom: '2px solid #1e293b', paddingBottom: '1rem', marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: "'Libre Baskerville', serif", color: '#0f172a', fontSize: '2.2rem', margin: '0 0 0.5rem 0' }}>
            Statistical Inference Visual Lab
          </h1>
          <p style={{ fontFamily: "'Inter', sans-serif", color: '#475569', fontSize: '1rem', margin: '0', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Interactive Demonstrations of UMP Tests & Neyman-Pearson Fundamentals
          </p>
        </header>
        
        <main style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          <BlindGuessChart onDataGenerated={(data, trueModel) => {
            setGlobalSampleData(data);
            setGlobalTrueModel(trueModel);
          }} />

          <section>
            <HypothesisBuilder onConfirm={(hypo) => setGlobalHypothesis(hypo)} />
          </section>

          {globalSampleData.length > 0 && globalHypothesis && (
            <section>
              <OptimalTestView 
                sampleData={globalSampleData} 
                hypothesis={globalHypothesis} 
                onTestComplete={(result) => setGlobalTestResult(result)}
              />
            </section>
          )}

          {globalTestResult && globalTrueModel && (
            <section>
              <TruthRevealView 
                trueModel={globalTrueModel}
                hypothesis={globalHypothesis}
                testResult={globalTestResult}
              />
            </section>
          )}

          <footer style={{ marginTop: '4rem', paddingTop: '2rem', borderTop: '1px solid #e2e8f0', textAlign: 'center', fontFamily: "'Inter', sans-serif" }}>
          <p style={{ margin: '0 0 8px 0', color: '#64748b', fontSize: '0.9rem' }}>
            Built for Academic Portfolio Purposes.
          </p>
          <p style={{ margin: '0', color: '#94a3b8', fontSize: '0.8rem' }}>
            <a href="https://www.flaticon.com/free-icons/business-and-finance" title="business and finance icons" style={{ color: '#94a3b8', textDecoration: 'none' }} target="_blank" rel="noopener noreferrer">
              Business and finance icons created by Freepik - Flaticon
            </a>
          </p>
        </footer>
        
        </main>
      </div>
    </div>
  );
}

export default App;