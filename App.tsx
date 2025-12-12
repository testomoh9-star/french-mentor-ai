import React, { useState, useEffect } from 'react';
import { Send, Menu, Wand2, Languages } from 'lucide-react';
import { correctFrenchText } from './services/geminiService';
import { CorrectionResponse, HistoryItem } from './types';
import ResultCard from './components/ResultCard';
import HistorySidebar from './components/HistorySidebar';

function App() {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentResult, setCurrentResult] = useState<CorrectionResponse | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem('frenchMentorHistory');
    return saved ? JSON.parse(saved) : [];
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('frenchMentorHistory', JSON.stringify(history));
  }, [history]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setIsLoading(true);
    setCurrentResult(null);

    try {
      const response = await correctFrenchText(input);
      setCurrentResult(response);
      
      const newHistoryItem: HistoryItem = {
        ...response,
        id: crypto.randomUUID(),
        timestamp: Date.now(),
      };
      
      setHistory(prev => [newHistoryItem, ...prev]);
    } catch (error) {
      console.error("Error processing text:", error);
      alert("Something went wrong. Please check your API key or internet connection.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleHistorySelect = (item: HistoryItem) => {
    setCurrentResult(item);
    setInput(item.originalInput);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full relative overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
               <Languages className="text-white" size={24} />
            </div>
            <h1 className="text-xl font-bold text-gray-800 tracking-tight">
              French<span className="text-blue-600">Mentor</span>
            </h1>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="md:hidden text-gray-600 hover:text-gray-900 focus:outline-none"
          >
            <Menu size={24} />
          </button>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-4 py-8 md:px-8 pb-32">
            
            {/* Intro / Welcome */}
            {!currentResult && !isLoading && (
              <div className="text-center mb-12 mt-12 animate-fade-in">
                <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 mb-4">
                  Master French, <br/>
                  <span className="text-blue-600">one phrase at a time.</span>
                </h2>
                <p className="text-lg text-gray-500 max-w-xl mx-auto">
                  Type a sentence in French to get instant corrections and grammar explanations. 
                  Or type in English, and we'll translate it for you.
                </p>
              </div>
            )}

            {/* Input Section */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-2 mb-8 sticky top-4 z-20">
              <form onSubmit={handleSubmit} className="relative">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Écrivez quelque chose en français or write in English..."
                  className="w-full p-4 pr-16 text-lg text-gray-800 placeholder:text-gray-400 bg-transparent border-none rounded-xl focus:ring-0 resize-none min-h-[120px]"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                    }
                  }}
                />
                <div className="absolute bottom-3 right-3 flex gap-2">
                   <button
                    type="submit"
                    disabled={isLoading || !input.trim()}
                    className={`flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-medium text-white transition-all shadow-md
                      ${isLoading || !input.trim() 
                        ? 'bg-gray-300 cursor-not-allowed shadow-none' 
                        : 'bg-blue-600 hover:bg-blue-700 hover:scale-105 active:scale-95'
                      }`}
                  >
                    {isLoading ? (
                      <span className="flex items-center gap-2">
                         <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                         Thinking...
                      </span>
                    ) : (
                      <>
                        <Wand2 size={18} />
                        Improve
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Results Section */}
            {currentResult && !isLoading && (
              <ResultCard data={currentResult} />
            )}

            {/* Loading Skeleton */}
            {isLoading && (
              <div className="space-y-6 animate-pulse">
                <div className="h-48 bg-gray-200 rounded-2xl"></div>
                <div className="h-32 bg-gray-200 rounded-2xl"></div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Sidebar (Desktop: always visible, Mobile: toggled) */}
      <HistorySidebar 
        history={history} 
        onSelect={handleHistorySelect} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
    </div>
  );
}

export default App;
