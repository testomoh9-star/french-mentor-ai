import React, { useState } from 'react';
import { CorrectionResponse } from '../types';
import { Volume2, CheckCircle, AlertCircle, Sparkles, BookOpen } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { playFrenchSpeech } from '../services/geminiService';

interface ResultCardProps {
  data: CorrectionResponse;
}

const ResultCard: React.FC<ResultCardProps> = ({ data }) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlay = async () => {
    if (isPlaying) return;
    setIsPlaying(true);
    try {
      await playFrenchSpeech(data.correctedFrench);
    } catch (error) {
      console.error("Failed to play audio", error);
    } finally {
      setIsPlaying(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Main Correction Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-medium opacity-80 uppercase tracking-wider mb-1">Corrected French</h3>
              <p className="text-3xl font-bold leading-tight">{data.correctedFrench}</p>
            </div>
            <button
              onClick={handlePlay}
              disabled={isPlaying}
              className={`p-3 rounded-full bg-white/10 hover:bg-white/20 transition-all focus:outline-none focus:ring-2 focus:ring-white/50 ${isPlaying ? 'animate-pulse' : ''}`}
              title="Listen to pronunciation"
            >
              <Volume2 size={24} className="text-white" />
            </button>
          </div>
          <p className="mt-4 text-blue-100 text-lg font-light italic">"{data.englishTranslation}"</p>
        </div>

        <div className="p-6">
          {data.isPerfect ? (
            <div className="flex items-center gap-3 text-green-700 bg-green-50 p-4 rounded-xl border border-green-100">
              <Sparkles className="flex-shrink-0" size={24} />
              <div>
                <p className="font-semibold">Parfait! Excellent work.</p>
                <p className="text-sm text-green-600">Your sentence was grammatically correct.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-gray-800 font-semibold text-lg">
                <AlertCircle size={20} className="text-orange-500" />
                <span>Corrections Needed</span>
              </div>
              
              {data.mistakes.length > 0 ? (
                <ul className="space-y-3">
                  {data.mistakes.map((mistake, index) => (
                    <li key={index} className="bg-gray-50 rounded-lg p-4 border-l-4 border-orange-400">
                      <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 mb-1">
                        <span className="font-mono text-red-500 line-through text-sm bg-red-50 px-1 rounded">{mistake.original}</span>
                        <span className="hidden sm:inline text-gray-400">→</span>
                        <span className="font-mono text-green-600 font-medium text-sm bg-green-50 px-1 rounded">{mistake.correction}</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{mistake.rule}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 italic">Improved for natural phrasing.</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Explanation Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4 text-indigo-700">
          <BookOpen size={20} />
          <h3 className="font-semibold">Tutor's Notes</h3>
        </div>
        <div className="prose prose-sm prose-indigo max-w-none text-gray-600">
          <ReactMarkdown>{data.explanation}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
};

export default ResultCard;
