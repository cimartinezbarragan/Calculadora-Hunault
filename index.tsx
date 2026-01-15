import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  Activity, 
  History, 
  Trash2, 
  Copy, 
  Info, 
  ChevronRight, 
  ChevronDown,
  AlertCircle, 
  CheckCircle2, 
  User, 
  Stethoscope, 
  Microscope,
  ClipboardList,
  AlertTriangle,
  ListChecks
} from 'lucide-react';

type HistoryItem = {
  id: string;
  patientData: string;
  probability: string;
  timestamp: number;
};

type PointBreakdown = {
  label: string;
  points: number;
};

const HunaultApp = () => {
  const [inputs, setInputs] = useState({
    femaleAge: '',
    subfertilityYears: '',
    thirdLineReferral: 'no',
    fsh: '',
    cycleLength: '',
    bmi: '',
    ongoingPregnancy: 'no',
    spontaneousAbortion: 'no',
    termination: 'no',
    previousTreatment: 'no',
    malePregnancy: 'no',
    semenVolume: '',
    progressive: '',
    concentration: '',
    morphology: '',
    tubalPathology: 'no'
  });

  const [result, setResult] = useState<any>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showWarnings, setShowWarnings] = useState(true);
  const [showBreakdown, setShowBreakdown] = useState(false);

  const config = {
    femaleAge: [[20,18],[24,16],[28,13],[30,12],[32,10],[34,8],[36,6],[38,4],[40,2],[42,0]],
    subfertility: [[1,30],[2,26],[3,21],[4,17],[5,13],[6,9],[7,4],[8,0]],
    bmi: [[29,5],[31,4],[33,3],[35,2],[37,1],[39,0]],
    totalToProb: [[30,0.4],[35,0.5],[40,0.7],[45,1.0],[50,1.4],[55,1.9],[60,2.6],[65,3.6],[70,4.9],[75,6.7],[80,9.1],[85,12],[90,17],[95,22],[100,29],[105,38],[110,48],[115,59],[120,71]]
  };

  const interpolate = (val: number, pointsMap: number[][]) => {
    if (val <= pointsMap[0][0]) return pointsMap[0][1];
    if (val >= pointsMap[pointsMap.length - 1][0]) return pointsMap[pointsMap.length - 1][1];
    for (let i = 0; i < pointsMap.length - 1; i++) {
      if (val >= pointsMap[i][0] && val <= pointsMap[i+1][0]) {
        const ratio = (val - pointsMap[i][0]) / (pointsMap[i+1][0] - pointsMap[i][0]);
        return pointsMap[i][1] + ratio * (pointsMap[i+1][1] - pointsMap[i][1]);
      }
    }
    return 0;
  };

  const getRangePoints = (val: number, ranges: any[]) => {
    const match = ranges.find(r => val >= r.range[0] && val <= r.range[1]);
    return match ? match.points : 0;
  };

  const calculate = () => {
    const breakdown: PointBreakdown[] = [];
    
    // Mujer
    const pEdad = interpolate(Number(inputs.femaleAge), config.femaleAge);
    breakdown.push({ label: 'Edad de la mujer (Edad)', points: Math.round(pEdad * 10) / 10 });

    const pSub = interpolate(Number(inputs.subfertilityYears), config.subfertility);
    breakdown.push({ label: 'Duración subfertilidad (Años)', points: Math.round(pSub * 10) / 10 });

    const pBMI = interpolate(Number(inputs.bmi), config.bmi);
    breakdown.push({ label: 'Índice masa corporal (IMC/BMI)', points: Math.round(pBMI * 10) / 10 });

    const p3era = inputs.thirdLineReferral === 'no' ? 9 : 0;
    breakdown.push({ label: 'Referencia nivel (3ª Línea)', points: p3era });
    
    const pFSH = getRangePoints(Number(inputs.fsh), [
      {range:[0,8], points:6}, {range:[9,9], points:5}, {range:[10,11], points:4},
      {range:[12,13], points:3}, {range:[14,15], points:2}, {range:[16,17], points:1}, {range:[18,999], points:0}
    ]);
    breakdown.push({ label: 'Hormona foliculoestimulante (FSH)', points: pFSH });
    
    const pCiclo = getRangePoints(Number(inputs.cycleLength), [
      {range:[33,999], points:5}, {range:[31,32], points:4}, {range:[29,30], points:3},
      {range:[27,28], points:2}, {range:[25,26], points:1}, {range:[0,24], points:0}
    ]);
    breakdown.push({ label: 'Longitud ciclo (Ciclo)', points: pCiclo });

    // Historia
    const pOngoing = inputs.ongoingPregnancy === 'yes' ? 6 : 0;
    const pAbortion = inputs.spontaneousAbortion === 'yes' ? 6 : 0;
    const pTerm = inputs.termination === 'yes' ? 6 : 0;
    const pPrevT = inputs.previousTreatment === 'yes' ? 6 : 0;
    const pMaleP = inputs.malePregnancy === 'yes' ? 6 : 0;
    
    if (pOngoing > 0) breakdown.push({ label: 'Embarazo en curso previo (Embarazo)', points: 6 });
    if (pAbortion > 0) breakdown.push({ label: 'Aborto espontáneo previo (Aborto)', points: 6 });
    if (pTerm > 0) breakdown.push({ label: 'Interrupción embarazo (Interrupción)', points: 6 });
    if (pPrevT > 0) breakdown.push({ label: 'Embarazo tras tratamiento (Tratamiento)', points: 6 });
    if (pMaleP > 0) breakdown.push({ label: 'Hijo relación previa varón (Varón)', points: 6 });

    // Semen
    const pVol = getRangePoints(Number(inputs.semenVolume), [
      {range:[2.0,999], points:5}, {range:[1.6,1.8], points:4}, {range:[1.2,1.4], points:3},
      {range:[0.8,1.0], points:2}, {range:[0.4,0.6], points:1}, {range:[0.0,0.2], points:0}
    ]);
    breakdown.push({ label: 'Volumen seminal (Volumen)', points: pVol });
    
    const pProg = getRangePoints(Number(inputs.progressive), [
      {range:[100,100], points:6}, {range:[80,90], points:5}, {range:[60,70], points:4},
      {range:[50,50], points:3}, {range:[30,40], points:2}, {range:[10,20], points:1}, {range:[0,0], points:0}
    ]);
    breakdown.push({ label: 'Motilidad progresiva (Motilidad)', points: pProg });
    
    const pConc = getRangePoints(Number(inputs.concentration), [
      {range:[40,999], points:5}, {range:[30,35], points:4}, {range:[20,25], points:3},
      {range:[15,15], points:2}, {range:[5,10], points:1}, {range:[0,0], points:0}
    ]);
    breakdown.push({ label: 'Conc. espermática (Conc.)', points: pConc });
    
    const pMorf = getRangePoints(Number(inputs.morphology), [
      {range:[18,20], points:4}, {range:[12,16], points:3}, {range:[8,10], points:2},
      {range:[4,6], points:1}, {range:[0,2], points:0}
    ]);
    breakdown.push({ label: 'Morfología normal (Morf.)', points: pMorf });

    // Trompas
    const pTuba = inputs.tubalPathology === 'np' ? 22 : (inputs.tubalPathology === 'no' ? 6 : 0);
    breakdown.push({ label: 'Patología tubaria (Trompas)', points: pTuba });

    const total = breakdown.reduce((acc, curr) => acc + curr.points, 0);
    const prob = interpolate(total, config.totalToProb);

    setResult({
      total: Math.round(total * 10) / 10,
      probability: Math.round(prob * 10) / 10,
      isHigh: prob >= 30,
      breakdown
    });
    setShowBreakdown(false);
  };

  const save = () => {
    if (!result) return;
    const item: HistoryItem = {
      id: Date.now().toString(),
      patientData: `Mujer ${inputs.femaleAge}a, Subfertilidad ${inputs.subfertilityYears}a`,
      probability: `${result.probability}%`,
      timestamp: Date.now()
    };
    setHistory(prev => [item, ...prev]);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#f8fafc]">
      
      {/* Sidebar Médica */}
      <aside className="hidden md:flex flex-col w-20 items-center py-8 bg-white border-r border-slate-200 gap-8 shadow-sm z-20">
        <div className="w-12 h-12 rounded-xl bg-sky-600 flex items-center justify-center shadow-lg shadow-sky-200">
          <Stethoscope size={24} className="text-white" />
        </div>
        <nav className="flex flex-col gap-6 mt-12">
          <button className="p-3 rounded-xl bg-sky-50 text-sky-700"><ClipboardList size={24} /></button>
          <button onClick={() => setIsSidebarOpen(true)} className="p-3 rounded-xl text-slate-400 hover:text-sky-600 hover:bg-sky-50 transition-colors"><History size={24} /></button>
        </nav>
      </aside>

      {/* Cuerpo Principal */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto h-screen no-scrollbar relative">
        <div className="max-w-5xl mx-auto space-y-8">
          
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
            <div>
              <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Calculadora Hunault</h1>
              <p className="text-slate-500 font-medium text-lg mt-1">Predicción de Concepción Natural • Score Revisado 2017</p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => setShowWarnings(!showWarnings)}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all border ${showWarnings ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-slate-100 border-slate-200 text-slate-600'}`}
              >
                <AlertTriangle size={18} />
                Criterios de Elegibilidad
              </button>
            </div>
          </header>

          {showWarnings && (
            <div className="medical-card bg-amber-50/50 border-amber-200/60 p-6 animate-in fade-in slide-in-from-top-4">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-amber-100 rounded-lg text-amber-600 mt-1">
                  <AlertCircle size={24} />
                </div>
                <div>
                  <h3 className="text-amber-900 font-bold text-lg mb-2">Advertencias Clínicas Importantes</h3>
                  <div className="grid md:grid-cols-2 gap-x-12 gap-y-2 text-sm text-amber-800/80 font-medium">
                    <p>• Aplicar solo en ciclos regulares (23-35 días).</p>
                    <p>• Excluir pacientes con anovulación crónica.</p>
                    <p>• Requiere evaluación tubaria (excluir patología bilateral).</p>
                    <p>• Varón debe presentar TMSC ≥ 1×10⁶.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Columna 1: Factores Mujer */}
            <div className="space-y-6">
              <section className="medical-card p-6">
                <h2 className="text-sm font-bold text-sky-700 uppercase tracking-widest mb-6 flex items-center gap-2 border-b border-slate-50 pb-3">
                  <User size={18} /> Factores de la Mujer
                </h2>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700">Edad de la mujer (Edad)</label>
                    <input type="number" value={inputs.femaleAge} onChange={e => setInputs({...inputs, femaleAge: e.target.value})} className="w-full px-4 py-3 rounded-xl" placeholder="Ej: 32" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700">Duración de la subfertilidad (Años)</label>
                    <input type="number" step="0.1" value={inputs.subfertilityYears} onChange={e => setInputs({...inputs, subfertilityYears: e.target.value})} className="w-full px-4 py-3 rounded-xl" placeholder="Ej: 2.5" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700">Hormona foliculoestimulante (FSH) basal</label>
                    <input type="number" step="0.1" value={inputs.fsh} onChange={e => setInputs({...inputs, fsh: e.target.value})} className="w-full px-4 py-3 rounded-xl" placeholder="UI/L" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-600">Longitud del ciclo (Ciclo)</label>
                      <input type="number" value={inputs.cycleLength} onChange={e => setInputs({...inputs, cycleLength: e.target.value})} className="w-full px-4 py-3 rounded-xl" placeholder="Días" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-600">Índice de masa corporal (IMC/BMI)</label>
                      <input type="number" step="0.1" value={inputs.bmi} onChange={e => setInputs({...inputs, bmi: e.target.value})} className="w-full px-4 py-3 rounded-xl" placeholder="kg/m²" />
                    </div>
                  </div>
                </div>
              </section>

              <section className="medical-card p-6">
                <h2 className="text-sm font-bold text-sky-700 uppercase tracking-widest mb-6 flex items-center gap-2 border-b border-slate-50 pb-3">
                  <ClipboardList size={18} /> Historia Clínica
                </h2>
                <div className="space-y-3">
                  {[
                    { id: 'ongoingPregnancy', label: 'Embarazo en curso previo (Embarazo)' },
                    { id: 'spontaneousAbortion', label: 'Aborto espontáneo previo (Aborto)' },
                    { id: 'termination', label: 'Interrupción del embarazo (Interrupción)' },
                    { id: 'previousTreatment', label: 'Embarazo tras tratamiento (Tratamiento)' },
                    { id: 'malePregnancy', label: 'Embarazo relación previa varón (Varón)' }
                  ].map(item => (
                    <div key={item.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                      <span className="text-sm font-medium text-slate-600">{item.label}</span>
                      <select 
                        value={inputs[item.id as keyof typeof inputs]} 
                        onChange={e => setInputs({...inputs, [item.id]: e.target.value})}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-bold text-sky-700"
                      >
                        <option value="no">No</option>
                        <option value="yes">Sí</option>
                      </select>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Columna 2: Varón y Trompas */}
            <div className="space-y-6">
              <section className="medical-card p-6">
                <h2 className="text-sm font-bold text-sky-700 uppercase tracking-widest mb-6 flex items-center gap-2 border-b border-slate-50 pb-3">
                  <Microscope size={18} /> Parámetros Seminales
                </h2>
                <div className="grid grid-cols-2 gap-x-4 gap-y-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600">Volumen seminal (Volumen)</label>
                    <input type="number" step="0.1" value={inputs.semenVolume} onChange={e => setInputs({...inputs, semenVolume: e.target.value})} className="w-full px-4 py-2.5 rounded-xl" placeholder="mL" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600">Motilidad progresiva (Motilidad)</label>
                    <input type="number" value={inputs.progressive} onChange={e => setInputs({...inputs, progressive: e.target.value})} className="w-full px-4 py-2.5 rounded-xl" placeholder="%" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600">Concentración espermática (Conc.)</label>
                    <input type="number" value={inputs.concentration} onChange={e => setInputs({...inputs, concentration: e.target.value})} className="w-full px-4 py-2.5 rounded-xl" placeholder="M/mL" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600">Morfología de formas normales (Morf.)</label>
                    <input type="number" value={inputs.morphology} onChange={e => setInputs({...inputs, morphology: e.target.value})} className="w-full px-4 py-2.5 rounded-xl" placeholder="%" />
                  </div>
                </div>
              </section>

              <section className="medical-card p-6">
                <h2 className="text-sm font-bold text-sky-700 uppercase tracking-widest mb-6 flex items-center gap-2 border-b border-slate-50 pb-3">
                  <Activity size={18} /> Otros Factores
                </h2>
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600">Referencia a centro de tercer nivel (3ª Línea)</label>
                    <select value={inputs.thirdLineReferral} onChange={e => setInputs({...inputs, thirdLineReferral: e.target.value})} className="w-full px-4 py-3 rounded-xl text-sm font-bold">
                      <option value="yes">Sí</option>
                      <option value="no">No</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600">Patología tubaria (Trompas)</label>
                    <select value={inputs.tubalPathology} onChange={e => setInputs({...inputs, tubalPathology: e.target.value})} className="w-full px-4 py-3 rounded-xl text-sm font-bold">
                      <option value="np">No realizada (22 pts)</option>
                      <option value="no">Sin patología (6 pts)</option>
                      <option value="yes">Patología Unilateral (0 pts)</option>
                    </select>
                  </div>
                </div>
              </section>

              <button 
                onClick={calculate}
                className="w-full bg-sky-600 hover:bg-sky-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-sky-100 transition-all flex items-center justify-center gap-3 text-lg"
              >
                <Activity size={24} />
                CALCULAR PRONÓSTICO
              </button>
            </div>

            {/* Columna 3: Resultados */}
            <div className="space-y-6 lg:sticky lg:top-10">
              {result ? (
                <div className="bg-white border-2 border-slate-100 rounded-[2rem] p-8 shadow-2xl animate-in zoom-in-95 duration-500 overflow-hidden">
                  <div className="flex flex-col items-center text-center space-y-6">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Probabilidad a 12 Meses</span>
                      <div className="text-8xl font-black text-slate-900 tracking-tighter mono">
                        {result.probability}<span className="text-3xl text-sky-500">%</span>
                      </div>
                      <div className="text-sm font-bold text-slate-400">Puntuación Total: <span className="text-slate-900">{result.total} pts</span></div>
                    </div>

                    <div className={`w-full p-6 rounded-3xl border-2 flex flex-col gap-3 ${result.isHigh ? 'bg-emerald-50/50 border-emerald-100 text-emerald-900' : 'bg-amber-50/50 border-amber-100 text-amber-900'}`}>
                      <div className="flex items-center justify-center gap-2 font-black text-lg">
                        {result.isHigh ? (
                          <>
                            <CheckCircle2 className="text-emerald-500" size={24} />
                            PRONÓSTICO FAVORABLE (≥30%)
                          </>
                        ) : (
                          <>
                            <AlertCircle className="text-amber-500" size={24} />
                            PRONÓSTICO RESERVADO (&lt;30%)
                          </>
                        )}
                      </div>
                      <p className="text-sm font-semibold leading-relaxed">
                        {result.isHigh 
                          ? 'Se sugiere manejo expectante durante los próximos 6-12 meses. La probabilidad natural es lo suficientemente alta para evitar intervenciones inmediatas.'
                          : 'Se recomienda considerar derivación temprana a técnicas de reproducción asistida (IAU + estimulación o FIV) debido a la baja probabilidad espontánea.'}
                      </p>
                    </div>

                    {/* Desglose de Cálculo - Acordeón */}
                    <div className="w-full border border-slate-100 rounded-2xl overflow-hidden bg-slate-50/30">
                      <button 
                        onClick={() => setShowBreakdown(!showBreakdown)}
                        className="w-full px-6 py-3 flex items-center justify-between text-slate-600 hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                          <ListChecks size={16} />
                          Desglose detallado de puntos
                        </div>
                        {showBreakdown ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                      </button>
                      
                      {showBreakdown && (
                        <div className="px-6 pb-4 space-y-2 border-t border-slate-100 animate-in slide-in-from-top-2 duration-300">
                          <div className="pt-4 grid grid-cols-1 gap-1.5">
                            {result.breakdown.map((item: PointBreakdown, idx: number) => (
                              <div key={idx} className="flex justify-between text-[11px] font-medium text-slate-500 border-b border-slate-100/50 pb-1 last:border-0">
                                <span className="text-left pr-2">{item.label}</span>
                                <span className="font-bold text-slate-700 whitespace-nowrap">+{item.points}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="w-full grid grid-cols-2 gap-4">
                      <button onClick={save} className="flex-1 bg-slate-900 text-white font-bold py-4 rounded-2xl text-xs uppercase tracking-widest hover:bg-black transition-all">Guardar</button>
                      <button onClick={() => {
                        navigator.clipboard.writeText(`Resultado Hunault: ${result.probability}% (${result.total} pts). Recomendación: ${result.isHigh ? 'Expectante' : 'Tratamiento'}`);
                      }} className="p-4 bg-slate-100 text-slate-600 rounded-2xl hover:bg-slate-200 transition-all flex items-center justify-center"><Copy size={20} /></button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="medical-card h-[500px] flex flex-col items-center justify-center text-slate-300 p-10 text-center opacity-50">
                  <Activity size={80} className="mb-6 stroke-[1px]" />
                  <p className="text-lg font-medium">Complete los datos del paciente para generar el informe clínico</p>
                </div>
              )}
            </div>
          </div>
          
          <footer className="text-center py-12 border-t border-slate-200 text-slate-400 text-[10px] font-bold uppercase tracking-[0.4em]">
            Modelo Hunault et al. • BioMed Online • 2025 v3.0
          </footer>
        </div>
      </main>

      {/* Historial Panel Lateral */}
      <div className={`fixed inset-y-0 right-0 w-96 bg-white border-l border-slate-200 z-[100] transform transition-transform duration-500 shadow-2xl ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <div className="p-8 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-black text-slate-800 text-lg flex items-center gap-3 uppercase tracking-tighter"><History size={22} className="text-sky-600" /> Historial de Consultas</h3>
            <button onClick={() => setIsSidebarOpen(false)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-full transition-colors"><ChevronRight size={24} /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
            {history.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-300 text-center px-10">
                <ClipboardList size={64} className="mb-4 opacity-10" />
                <p className="text-xs font-bold uppercase tracking-widest">No hay registros almacenados en la sesión actual</p>
              </div>
            ) : (
              history.map(item => (
                <div key={item.id} className="p-5 rounded-2xl border border-slate-100 bg-slate-50/30 hover:border-sky-200 transition-all group">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date(item.timestamp).toLocaleString()}</span>
                    <span className="text-xl font-black text-sky-600 mono">{item.probability}</span>
                  </div>
                  <div className="text-sm font-bold text-slate-700 truncate">{item.patientData}</div>
                </div>
              ))
            )}
          </div>
          <div className="p-8 border-t border-slate-100">
            <button onClick={() => setHistory([])} className="w-full py-4 text-xs font-black text-red-500 hover:bg-red-50 rounded-2xl transition-all border border-red-100 uppercase tracking-widest flex items-center justify-center gap-2">
              <Trash2 size={16} /> Borrar Historial
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<HunaultApp />);