import React, { useState } from 'react';
import { 
  Activity, ShieldAlert, HeartPulse, Brain, LineChart, 
  Bot, FileText, Send, Download, AlertTriangle, CheckCircle2, TrendingUp 
} from 'lucide-react';

export default function App() {
  const [formData, setFormData] = useState({
    age: 42,
    bmi: 28.4,
    blood_pressure: 135,
    glucose_level: 112
  });

  const [currentResult, setCurrentResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  // AI Assistant Chat State
  const [chatMessages, setChatMessages] = useState([
    { sender: 'bot', text: 'Hello! I am your AI Health Assistant. Ask me about your risk drivers, BMI, or action steps.' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      setCurrentResult(data);
      setHistory(prev => [data, ...prev]);
    } catch (err) {
      console.error("API error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendChat = async (questionText) => {
    const query = questionText || chatInput;
    if (!query.trim()) return;

    const userMsg = { sender: 'user', text: query };
    setChatMessages(prev => [...prev, userMsg]);
    if (!questionText) setChatInput('');
    setChatLoading(true);

    try {
      const res = await fetch('http://127.0.0.1:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: query,
          patient_data: formData,
          risk_score: currentResult?.risk_score,
          risk_level: currentResult?.risk_level
        })
      });
      const data = await res.json();
      setChatMessages(prev => [...prev, { sender: 'bot', text: data.response }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { sender: 'bot', text: "Sorry, I couldn't process that question right now." }]);
    } finally {
      setChatLoading(false);
    }
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-4 md:p-8">
      {/* Header */}
      <header className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row justify-between items-start md:items-center border-b border-gray-800 pb-4 gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-2xl tracking-wide">
            <HeartPulse className="w-8 h-8" />
            <span>SENTINEL HEALTH AI</span>
          </div>
          <p className="text-gray-400 text-sm mt-1">Multi-Modal Explainable Disease Risk Platform</p>
        </div>
        {currentResult && (
          <button 
            onClick={handlePrintReport}
            className="no-print flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-medium transition text-sm shadow-lg shadow-emerald-900/20"
          >
            <Download className="w-4 h-4" /> Download Medical Report
          </button>
        )}
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Data Ingestion & Alerts */}
        <div className="lg:col-span-4 space-y-6">
          {/* Form */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-xl">
            <div className="flex items-center gap-2 mb-4 text-emerald-400 font-semibold text-lg">
              <Activity className="w-5 h-5" />
              <h2>1. Patient Data Ingestion</h2>
            </div>
            <form onSubmit={handlePredict} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-400 mb-1">Age (Years)</label>
                <input 
                  type="number" 
                  value={formData.age}
                  onChange={e => setFormData({...formData, age: parseInt(e.target.value) || 0})}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-400 mb-1">BMI (kg/m²)</label>
                <input 
                  type="number" step="0.1"
                  value={formData.bmi}
                  onChange={e => setFormData({...formData, bmi: parseFloat(e.target.value) || 0})}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-400 mb-1">Systolic BP (mmHg)</label>
                <input 
                  type="number" 
                  value={formData.blood_pressure}
                  onChange={e => setFormData({...formData, blood_pressure: parseInt(e.target.value) || 0})}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-400 mb-1">Fasting Glucose (mg/dL)</label>
                <input 
                  type="number" 
                  value={formData.glucose_level}
                  onChange={e => setFormData({...formData, glucose_level: parseFloat(e.target.value) || 0})}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <button 
                type="submit" 
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-lg transition shadow-lg shadow-emerald-900/30 flex justify-center items-center gap-2"
              >
                {loading ? "Running AI Models..." : "Evaluate Health Risk"}
              </button>
            </form>
          </div>

          {/* Smart Health Alerts */}
          {currentResult?.alerts && currentResult.alerts.length > 0 && (
            <div className="bg-gray-900 border border-amber-900/50 rounded-xl p-6 shadow-xl">
              <div className="flex items-center gap-2 mb-3 text-amber-400 font-semibold text-lg">
                <AlertTriangle className="w-5 h-5" />
                <h2>4. Smart Health Alerts</h2>
              </div>
              <div className="space-y-3">
                {currentResult.alerts.map((alert, idx) => (
                  <div 
                    key={idx} 
                    className={`p-3 rounded-lg border text-xs leading-relaxed ${
                      alert.type === 'critical' 
                        ? 'bg-red-950/40 border-red-800 text-red-200' 
                        : 'bg-amber-950/40 border-amber-800 text-amber-200'
                    }`}
                  >
                    <span className="font-bold uppercase tracking-wider block mb-1">
                      {alert.type === 'critical' ? '🚨 Critical Action Required' : '⚠️ Warning Flag'}
                    </span>
                    {alert.message}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Prediction, Explainable AI, Insights, Assistant & Trends */}
        <div className="lg:col-span-8 space-y-6">
          {currentResult ? (
            <>
              {/* Risk Score & Explainable AI Box */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-xl">
                {/* 1. Risk Score Display */}
                <div>
                  <div className="flex items-center gap-2 mb-2 text-emerald-400 font-semibold text-lg">
                    <Brain className="w-5 h-5" />
                    <h2>Risk Prediction</h2>
                  </div>
                  <div className="bg-gray-950 p-6 rounded-xl border border-gray-800 text-center flex flex-col justify-center items-center h-48">
                    <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Overall Disease Risk</span>
                    <div className="text-5xl font-black my-2 tracking-tight">
                      {currentResult.risk_score}
                      <span className="text-2xl text-gray-500 font-normal">/100</span>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                      currentResult.risk_level === 'High' ? 'bg-red-900/60 text-red-300 border border-red-700' :
                      currentResult.risk_level === 'Moderate' ? 'bg-amber-900/60 text-amber-300 border border-amber-700' :
                      'bg-emerald-900/60 text-emerald-300 border border-emerald-700'
                    }`}>
                      {currentResult.risk_level} Risk Level
                    </span>
                  </div>
                </div>

                {/* 2. Explainable AI Feature Impact Bars */}
                <div>
                  <div className="flex items-center gap-2 mb-2 text-emerald-400 font-semibold text-lg">
                    <ShieldAlert className="w-5 h-5" />
                    <h2>2. Explainable AI (XAI)</h2>
                  </div>
                  <div className="bg-gray-950 p-4 rounded-xl border border-gray-800 space-y-3">
                    {currentResult.xai_factors.map((factor, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-gray-200">{factor.feature} ({factor.value})</span>
                          <span className="text-gray-400">{factor.impact_label}</span>
                        </div>
                        <div className="w-full bg-gray-800 h-2.5 rounded-full overflow-hidden flex">
                          <div 
                            className={`h-full transition-all duration-500 ${
                              factor.score > 35 ? 'bg-red-500' :
                              factor.score > 20 ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.max(factor.score, 8)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 5. Personalized Health Insights */}
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-xl">
                <div className="flex items-center gap-2 mb-3 text-emerald-400 font-semibold text-lg">
                  <CheckCircle2 className="w-5 h-5" />
                  <h2>5. Personalized Health Insights</h2>
                </div>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-gray-300">
                  {currentResult.insights.map((insight, idx) => (
                    <li key={idx} className="bg-gray-950 border border-gray-800 p-3 rounded-lg leading-relaxed flex items-start gap-2">
                      <span className="text-emerald-400 font-bold">•</span>
                      <span>{insight}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 6. AI Health Assistant Chat */}
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-xl space-y-4">
                <div className="flex items-center gap-2 text-emerald-400 font-semibold text-lg">
                  <Bot className="w-5 h-5" />
                  <h2>6. AI Health Assistant</h2>
                </div>
                
                {/* Quick Prompts */}
                <div className="flex flex-wrap gap-2 text-xs">
                  <button onClick={() => handleSendChat("Why is my risk high?")} className="bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-full border border-gray-700 transition">"Why is my risk score at this level?"</button>
                  <button onClick={() => handleSendChat("What does my BMI mean?")} className="bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-full border border-gray-700 transition">"What does my BMI mean?"</button>
                  <button onClick={() => handleSendChat("Which factor affects my score most?")} className="bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-full border border-gray-700 transition">"Which factor affects score most?"</button>
                  <button onClick={() => handleSendChat("How can I improve my health metrics?")} className="bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-full border border-gray-700 transition">"How can I improve metrics?"</button>
                </div>

                {/* Chat window */}
                <div className="bg-gray-950 border border-gray-800 rounded-lg p-4 h-48 overflow-y-auto space-y-3 text-xs">
                  {chatMessages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] rounded-lg p-2.5 leading-relaxed ${
                        msg.sender === 'user' 
                          ? 'bg-emerald-600 text-white' 
                          : 'bg-gray-800 border border-gray-700 text-gray-200'
                      }`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  {chatLoading && <div className="text-gray-500 italic text-xs">AI Assistant thinking...</div>}
                </div>

                {/* Chat Input */}
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSendChat()}
                    placeholder="Ask a question about your parameters..." 
                    className="flex-grow bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                  <button 
                    onClick={() => handleSendChat()}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white p-2 rounded-lg transition"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 3. Health Trend Dashboard */}
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-xl">
                <div className="flex items-center gap-2 mb-3 text-emerald-400 font-semibold text-lg">
                  <TrendingUp className="w-5 h-5" />
                  <h2>3. Health Trend Dashboard (History)</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-gray-300">
                    <thead className="bg-gray-950 text-gray-400 uppercase text-[10px] tracking-wider border-b border-gray-800">
                      <tr>
                        <th className="p-2">Timestamp</th>
                        <th className="p-2">BMI</th>
                        <th className="p-2">BP (mmHg)</th>
                        <th className="p-2">Glucose (mg/dL)</th>
                        <th className="p-2">Risk Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                      {history.map((entry, idx) => (
                        <tr key={idx} className="hover:bg-gray-800/50">
                          <td className="p-2 text-gray-400">{entry.timestamp}</td>
                          <td className="p-2 font-medium">{entry.inputs.bmi}</td>
                          <td className="p-2 font-medium">{entry.inputs.blood_pressure}</td>
                          <td className="p-2 font-medium">{entry.inputs.glucose_level}</td>
                          <td className="p-2 font-bold text-emerald-400">{entry.risk_score}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center text-gray-500">
              <Activity className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Enter patient vitals and click "Evaluate Health Risk" to generate full diagnostic insights.</p>
            </div>
          )}
        </div>
      </main>

      {/* 7. Printable Medical Report View */}
      {currentResult && (
        <div className="hidden print-only p-8 text-black bg-white space-y-6">
          <div className="border-b-2 border-black pb-4">
            <h1 className="text-3xl font-bold">SENTINEL HEALTH RISK REPORT</h1>
            <p className="text-sm">Generated on: {currentResult.timestamp}</p>
          </div>
          <div>
            <h2 className="text-xl font-bold mb-2">Patient Vitals & Parameters</h2>
            <ul className="grid grid-cols-2 gap-2 text-sm">
              <li><strong>Age:</strong> {currentResult.inputs.age}</li>
              <li><strong>BMI:</strong> {currentResult.inputs.bmi}</li>
              <li><strong>Systolic BP:</strong> {currentResult.inputs.blood_pressure} mmHg</li>
              <li><strong>Fasting Glucose:</strong> {currentResult.inputs.glucose_level} mg/dL</li>
            </ul>
          </div>
          <div>
            <h2 className="text-xl font-bold mb-2">AI Risk Assessment</h2>
            <p className="text-2xl font-black">Score: {currentResult.risk_score} / 100 ({currentResult.risk_level} Risk)</p>
          </div>
          <div>
            <h2 className="text-xl font-bold mb-2">Explainable AI (XAI) Factors</h2>
            <ul className="list-disc pl-5 text-sm space-y-1">
              {currentResult.xai_factors.map((f, i) => (
                <li key={i}><strong>{f.feature}:</strong> {f.value} - {f.impact_label} ({f.score}% weight)</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-xl font-bold mb-2">Personalized Insights & Action Steps</h2>
            <ul className="list-disc pl-5 text-sm space-y-1">
              {currentResult.insights.map((ins, i) => (
                <li key={i}>{ins}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
