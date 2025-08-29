import React, { useState, useCallback } from 'react';
import aiService, { AiTool } from '../../services/aiService';
import { Button } from './button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';
import { cn } from '@/lib/utils';
import { Sparkles, RotateCcw, Copy } from 'lucide-react';
import { toast } from 'sonner';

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
      const result = await aiService.enhanceText(text, selectedTool, targetLanguage);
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

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(aiResult);
      toast.success('Copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy text:', err);
      toast.error('Failed to copy to clipboard');
    }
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
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-muted-foreground" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span className="text-sm text-foreground">Enhancing...</span>
          </div>
        );
      case 'result':
        return (
          <div className="p-3 flex flex-col gap-3">
            {error ? (
                 <p className="text-destructive text-sm">{error}</p>
            ) : (
                <textarea
                    value={aiResult}
                    onChange={(e) => setAiResult(e.target.value)}
                    className="w-full h-32 p-3 bg-background border border-border rounded-md text-sm text-foreground focus:ring-2 focus:ring-ring focus:border-ring transition-colors resize-none"
                    placeholder="AI suggestion..."
                    dir={targetLanguage === 'arabic' ? 'rtl' : 'ltr'}
                />
            )}
            <div className="flex justify-end gap-2">
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleEnhance();
                }}
                variant="outline"
                size="sm"
                className="h-8"
                type="button"
              >
                <RotateCcw className="h-3 w-3" />
                Try Again
              </Button>
              {!error && (
                <Button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleCopy();
                    }}
                    variant="outline"
                    size="sm"
                    className="h-8"
                    type="button"
                >
                    <Copy className="h-3 w-3" />
                    Copy
                </Button>
              )}
              {!error && (
                <Button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleReplace();
                    }}
                    size="sm"
                    className="h-8"
                    type="button"
                >
                    Replace
                </Button>
              )}
            </div>
          </div>
        );
      case 'initial':
      default:
        return (
            <div className="flex items-center gap-2 p-3">
                <Select value={selectedTool} onValueChange={(value) => setSelectedTool(value as AiTool)}>
                    <SelectTrigger className="w-[180px] h-8 text-xs">
                        <SelectValue placeholder="Select AI tool" />
                    </SelectTrigger>
                    <SelectContent side="top" align="start">
                        <SelectItem value="improve">Improve Writing</SelectItem>
                        <SelectItem value="summarize">Summarize</SelectItem>
                        <SelectItem value="headline">Generate Headline</SelectItem>
                        <SelectItem value="bias">Check for Bias</SelectItem>
                        <SelectItem value="simplify">Simplify Language</SelectItem>
                        <SelectItem value="translate">Translate</SelectItem>
                        <SelectItem value="tone_professional">Tone: Professional</SelectItem>
                        <SelectItem value="tone_casual">Tone: Casual</SelectItem>
                        <SelectItem value="expand">Expand</SelectItem>
                        <SelectItem value="shorten">Shorten</SelectItem>
                    </SelectContent>
                </Select>
                <div className="flex items-center bg-muted rounded-md p-0.5 border border-border">
                    <Button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setTargetLanguage('english');
                        }}
                        variant="ghost"
                        size="sm"
                        className={cn(
                            "h-6 px-2 text-xs rounded-sm transition-colors",
                            targetLanguage === 'english' 
                                ? 'bg-primary text-primary-foreground hover:bg-primary/90' 
                                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                        )}
                        aria-pressed={targetLanguage === 'english'}
                        type="button"
                    >
                        EN
                    </Button>
                    <Button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setTargetLanguage('arabic');
                        }}
                        variant="ghost"
                        size="sm"
                        className={cn(
                            "h-6 px-2 text-xs rounded-sm transition-colors",
                            targetLanguage === 'arabic' 
                                ? 'bg-primary text-primary-foreground hover:bg-primary/90' 
                                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                        )}
                        aria-pressed={targetLanguage === 'arabic'}
                        type="button"
                    >
                        AR
                    </Button>
                </div>
                <Button
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleEnhance();
                    }}
                    size="icon"
                    className="h-8 w-8 shrink-0"
                    aria-label="Enhance with AI"
                    type="button"
                >
                    <Sparkles className="h-4 w-4" />
                </Button>
            </div>
        );
    }
  };

  return (
    <div
      style={popupStyle}
      className="bg-popover text-popover-foreground rounded-lg shadow-lg min-h-[50px] border border-border animate-fade-in-up backdrop-blur-sm"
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