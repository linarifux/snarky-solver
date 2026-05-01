import { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { generateQuiz, submitProblem, resetApp } from './features/problemSlice';
import html2canvas from 'html2canvas';

export default function App() {
  const dispatch = useDispatch();
  const { status, error, quizQuestions, solution } = useSelector((state) => state.problem);

  // Form & Quiz State
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('Moderate');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState([]);

  // Ref for capturing the Verdict Card
  const verdictRef = useRef(null);

  // Phase 1: Request the Quiz
  const handleStartInterrogation = (e) => {
    e.preventDefault();
    if (!description.trim()) return;
    dispatch(generateQuiz({ description, severity }));
  };

  // Phase 2: Handle Quiz Answers
  const handleAnswerSelect = (selectedOption) => {
    const currentQuestion = quizQuestions[currentQuestionIndex].question;
    const newAnswers = [...answers, { question: currentQuestion, answer: selectedOption }];
    setAnswers(newAnswers);

    if (currentQuestionIndex < quizQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      const formattedQnA = newAnswers.map(a => `Q: ${a.question} | A: ${a.answer}`).join('\n');
      const enrichedDescription = `${description}\n\nUSER'S CONFESSIONS:\n${formattedQnA}`;
      dispatch(submitProblem({ description: enrichedDescription, severity }));
    }
  };

  // Phase 3a: Reset everything
  const handleStartOver = () => {
    setDescription('');
    setSeverity('Moderate');
    setCurrentQuestionIndex(0);
    setAnswers([]);
    dispatch(resetApp());
  };

  // Phase 3b: Export the Roast as an Image
  const handleDownload = async () => {
    if (!verdictRef.current) return;
    
    try {
      // Capture the element
      const canvas = await html2canvas(verdictRef.current, {
        backgroundColor: '#0f172a', // Match our dark theme background
        scale: 2, // High resolution for crisp text
      });
      
      // Convert to image URL and trigger download
      const image = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = image;
      link.download = 'SnarkySolver-Verdict.png';
      link.click();
    } catch (err) {
      console.error("Failed to capture image. The AI's power is too strong.", err);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-brand-snark/20 blur-[120px] rounded-full -z-10 pointer-events-none"></div>

      <div className="max-w-xl w-full bg-panel rounded-3xl shadow-2xl shadow-black/50 p-8 border border-slate-700/50 backdrop-blur-sm">
        
        <header className="mb-8 text-center">
          <h1 className="text-5xl font-black mb-3 text-transparent bg-clip-text bg-gradient-to-r from-brand-snark to-orange-500 tracking-tight">
            SnarkySolver
          </h1>
          <p className="text-slate-400 font-medium">Real solutions. Heavy judgment.</p>
        </header>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl text-sm font-medium mb-6">
            {error}
          </div>
        )}

        {/* PHASE 1: THE INTAKE FORM */}
        {(status === 'idle' || status === 'failed') && (
          <form onSubmit={handleStartInterrogation} className="flex flex-col gap-5 animate-in fade-in zoom-in-95 duration-300">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-slate-300 ml-1">What is ruining your day?</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-bg-void text-slate-100 p-4 rounded-xl border-2 border-transparent focus:border-brand-snark focus:ring-0 outline-none transition-all resize-none h-32 placeholder:text-slate-600"
                placeholder="E.g., I accidentally replied all to the company email..."
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-slate-300 ml-1">Panic Level</label>
              <select 
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full bg-bg-void text-slate-100 p-4 rounded-xl border-2 border-transparent focus:border-brand-snark outline-none cursor-pointer"
              >
                <option value="Mild">Mild Inconvenience</option>
                <option value="Moderate">Moderate Annoyance</option>
                <option value="Existential">Existential Dread</option>
                <option value="Total Meltdown">Total Meltdown</option>
              </select>
            </div>
            <button 
              type="submit"
              disabled={!description.trim()}
              className="mt-4 w-full bg-slate-100 text-slate-900 font-black py-4 rounded-xl hover:bg-white transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50"
            >
              Diagnose My Life
            </button>
          </form>
        )}

        {/* LOADING STATES */}
        {(status === 'loading_quiz' || status === 'loading_solution') && (
          <div className="flex flex-col items-center justify-center py-12 animate-pulse">
            <div className="w-12 h-12 border-4 border-brand-snark border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-slate-300 font-medium">
              {status === 'loading_quiz' ? 'Generating interrogation...' : 'Drafting your brutal roast...'}
            </p>
          </div>
        )}

        {/* PHASE 2: THE INTERROGATION */}
        {status === 'quiz_ready' && quizQuestions && (
          <div className="animate-in fade-in slide-in-from-right-8 duration-500">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-100">Question {currentQuestionIndex + 1} of {quizQuestions.length}</h2>
              <span className="text-xs font-bold px-3 py-1 bg-brand-snark/20 text-brand-snark rounded-full">Diagnostic Phase</span>
            </div>
            <p className="text-lg text-slate-300 mb-8 leading-relaxed">
              {quizQuestions[currentQuestionIndex].question}
            </p>
            <div className="flex flex-col gap-3">
              {quizQuestions[currentQuestionIndex].options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswerSelect(option)}
                  className="w-full text-left p-4 rounded-xl bg-bg-void border border-slate-700 hover:border-brand-snark hover:bg-slate-800 transition-all active:scale-[0.98]"
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* PHASE 3: THE VERDICT & EXPORT */}
        {status === 'succeeded' && solution && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
            
            {/* The element we are taking a picture of */}
            <div ref={verdictRef} className="bg-bg-void p-8 rounded-2xl border border-brand-snark/50 mb-6 shadow-[0_0_30px_rgba(255,0,85,0.1)] relative">
              <h3 className="text-xs uppercase tracking-widest text-brand-snark font-black mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-brand-snark"></span>
                Official Verdict
              </h3>
              <p className="text-lg font-medium leading-relaxed text-slate-100 whitespace-pre-wrap">
                {solution}
              </p>
              {/* Secret watermark that only shows up on the downloaded image */}
              <div className="mt-8 pt-4 border-t border-slate-800 text-right text-[10px] text-slate-500 font-bold tracking-widest uppercase opacity-60">
                Generated by SnarkySolver
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button 
                onClick={handleDownload}
                className="flex-1 bg-brand-snark text-white font-bold py-4 rounded-xl hover:bg-brand-snark/80 transition-colors cursor-pointer"
              >
                Export Roast
              </button>
              <button 
                onClick={handleStartOver}
                className="flex-1 bg-slate-800 border border-slate-600 text-slate-300 font-bold py-4 rounded-xl hover:bg-slate-700 hover:text-white transition-colors cursor-pointer"
              >
                Make Another Mistake
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}