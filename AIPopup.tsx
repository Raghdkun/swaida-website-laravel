import React, { useState, useCallback } from 'react';
import { enhanceText, AiTool } from '../services/geminiService';

interface AIPopupProps {
  top: number;
  left: number;
  text: string;
  onReplace: (newText: string) => void;
}

const AIPopup: React.FC<AIPopupProps> = ({ top, left, text, onReplace }) => {
  const [view, setView] = useState<'initial' | 'loading' | 'result'>('initial');
  const [aiResult, setAiResult] = useState('');
  const [error, setError] = useState('');
  const [targetLanguage, setTargetLanguage] = useState<'english' | 'arabic'>('english');
  const [selectedTool, setSelectedTool] = useState<AiTool>('improve');

  const handleEnhance = useCallback(async () => {
    setView('loading');
    setError('');
    try {
      const result = await enhanceText(text, selectedTool, targetLanguage);
      setAiResult(result);
      setView('result');
    } catch (err) {
      setError('Failed to get enhancement. Please try again.');
      setView('result'); // Show result view to display error and try again button
      console.error(err);
    }
  }, [text, selectedTool, targetLanguage]);

  const handleReplace = () => {
    onReplace(aiResult);
  };

  const popupStyle: React.CSSProperties = {
    position: 'absolute',
    top: `${top}px`,
    left: `${left}px`,
    transform: 'translateX(-50%)',
    zIndex: 1000,
  };

  const renderContent = () => {
    switch (view) {
      case 'loading':
        return (
          <div className="flex items-center justify-center p-4">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Enhancing...</span>
          </div>
        );
      case 'result':
        return (
          <div className="p-3 flex flex-col gap-2">
            {error ? (
                 <p className="text-red-400 text-sm mb-2">{error}</p>
            ) : (
                <textarea
                    value={aiResult}
                    onChange={(e) => setAiResult(e.target.value)}
                    className="w-full h-32 p-2 bg-gray-700 border border-gray-600 rounded-md text-sm text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                    placeholder="AI suggestion..."
                    dir={targetLanguage === 'arabic' ? 'rtl' : 'ltr'}
                />
            )}
            <div className="flex justify-end gap-2 mt-1">
              <button
                onClick={handleEnhance}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-gray-600 hover:bg-gray-500 rounded-md transition-colors"
              >
                Try Again
              </button>
              {!error && (
                <button
                    onClick={handleReplace}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-500 rounded-md transition-colors"
                >
                    Replace
                </button>
              )}
            </div>
          </div>
        );
      case 'initial':
      default:
        return (
            <div className="flex items-center gap-2 p-2">
                <select 
                    value={selectedTool}
                    onChange={(e) => setSelectedTool(e.target.value as AiTool)}
                    className="bg-gray-700 text-white text-sm rounded-md h-9 px-2 border border-gray-600 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    aria-label="Select AI tool"
                >
                    <option value="improve">Improve Writing</option>
                    <option value="summarize">Summarize</option>
                    <option value="headline">Generate Headline</option>
                    <option value="bias">Check for Bias</option>
                    <option value="simplify">Simplify Language</option>
                    <option value="translate">Translate</option>
                    <option value="tone_professional">Tone: Professional</option>
                    <option value="tone_casual">Tone: Casual</option>
                    <option value="expand">Expand</option>
                    <option value="shorten">Shorten</option>
                </select>
                <div className="flex items-center bg-gray-700 rounded-md p-0.5 border border-gray-600">
                    <button
                        onClick={() => setTargetLanguage('english')}
                        className={`px-2 py-1 text-xs rounded-md transition-colors ${
                        targetLanguage === 'english' ? 'bg-purple-600 text-white' : 'text-gray-300 hover:bg-gray-600'
                        }`}
                        aria-pressed={targetLanguage === 'english'}
                    >
                        EN
                    </button>
                    <button
                        onClick={() => setTargetLanguage('arabic')}
                        className={`px-2 py-1 text-xs rounded-md transition-colors ${
                        targetLanguage === 'arabic' ? 'bg-purple-600 text-white' : 'text-gray-300 hover:bg-gray-600'
                        }`}
                        aria-pressed={targetLanguage === 'arabic'}
                    >
                        AR
                    </button>
                </div>
                <button
                    onClick={handleEnhance}
                    className="flex-shrink-0 flex items-center justify-center h-9 w-9 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 rounded-lg shadow-lg transition-all transform hover:scale-105"
                    aria-label="Enhance with AI"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                    </svg>
                </button>
            </div>
        );
    }
  };

  return (
    <div
      style={popupStyle}
      className="bg-gray-800 text-white rounded-lg shadow-xl min-h-[50px] border border-gray-700 animate-fade-in-up"
      onMouseDown={(e) => e.preventDefault()} // Prevents losing text selection
    >
      {renderContent()}
      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translate(-50%, 10px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default AIPopup;