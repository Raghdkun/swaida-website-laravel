// components/QuillEditorAdvanced.tsx
import React, { useEffect, useRef, useState, useCallback } from 'react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import { useLocalization } from '@/hooks/use-localization';
import AIPopup from './AIPopup';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface QuillEditorAdvancedProps {
  value: string;
  onChange: (content: string) => void;
  placeholder?: string;
  height?: string;
  className?: string;
}

const QuillEditorAdvanced: React.FC<QuillEditorAdvancedProps> = ({
  value,
  onChange,
  placeholder,
  height = '400px',
  className = '',
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const quillRef = useRef<Quill | null>(null);
  const { t, locale } = useLocalization();
  
  // Dialog states
  const [showImageDialog, setShowImageDialog] = useState(false);
  const [showUrlDialog, setShowUrlDialog] = useState(false);
  const [showVideoDialog, setShowVideoDialog] = useState(false);
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [dialogType, setDialogType] = useState<'image' | 'video' | 'link'>('image');
  
  // AI popup states
   const [aiPopup, setAIPopup] = useState<{
     visible: boolean;
     top: number;
     left: number;
     text: string;
     range: { index: number; length: number } | null;
   }>({ visible: false, top: 0, left: 0, text: '', range: null });
  
  // Use localized placeholder if not provided
  const localizedPlaceholder = placeholder || t('dashboard.quill_editor.placeholder');
  
  // Determine if current locale is RTL
  const isRTL = locale === 'ar';

  useEffect(() => {
    if (editorRef.current && !quillRef.current) {
      quillRef.current = new Quill(editorRef.current, {
        theme: 'snow',
        placeholder: localizedPlaceholder,
        modules: {
          toolbar: [
            // Text formatting
            [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
            [{ 'font': [] }],
            [{ 'size': ['small', false, 'large', 'huge'] }],
            
            // Text styling
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'color': [] }, { 'background': [] }],
            [{ 'script': 'sub'}, { 'script': 'super' }],
            
            // Alignment and indentation
            [{ 'align': [] }],
            [{ 'indent': '-1'}, { 'indent': '+1' }],
            [{ 'direction': 'rtl' }],
            
            // Lists
            [{ 'list': 'ordered'}, { 'list': 'bullet' }],
            
            // Links and media - Updated to include both image options
            ['link', 'image', 'video'],
            
            // Block formatting
            ['blockquote', 'code-block'],
            
            // Clean formatting
            ['clean']
          ],
          history: {
            delay: 2000,
            maxStack: 500,
            userOnly: true
          },
          clipboard: {
            matchVisual: false,
          },
          keyboard: {
            bindings: {
              'bold': {
                key: 'B',
                ctrlKey: true,
                handler: function(range: any, context: any) {
                  this.quill.format('bold', !context.format.bold);
                }
              },
              'italic': {
                key: 'I',
                ctrlKey: true,
                handler: function(range: any, context: any) {
                  this.quill.format('italic', !context.format.italic);
                }
              },
              'underline': {
                key: 'U',
                ctrlKey: true,
                handler: function(range: any, context: any) {
                  this.quill.format('underline', !context.format.underline);
                }
              },
              'save': {
                key: 'S',
                ctrlKey: true,
                handler: function() {
                  console.log('Save triggered');
                  return false;
                }
              }
            }
          }
        },
        formats: [
          'bold', 'italic', 'underline', 'strike', 'color', 'background',
          'font', 'size', 'script', 'link', 'code',
          'header', 'blockquote', 'code-block', 'list', 'bullet',
          'indent', 'align', 'direction',
          'image', 'video'
        ]
      });

      if (value) {
        quillRef.current.clipboard.dangerouslyPasteHTML(value);
      }

      quillRef.current.on('text-change', (delta, oldDelta, source) => {
        if (source === 'user') {
          const html = quillRef.current?.root.innerHTML || '';
          const cleanedHtml = html === '<p><br></p>' ? '' : html;
          onChange(cleanedHtml);
        }
      });

      // Selection change handler for AI popup
       quillRef.current.on('selection-change', (range, oldRange, source) => {
         if (range && range.length > 0) {
           const selectedText = quillRef.current?.getText(range.index, range.length) || '';
           if (selectedText.trim().length > 0) {
             const bounds = quillRef.current?.getBounds(range.index, range.length);
             if (bounds && editorRef.current) {
               const editorRect = editorRef.current.getBoundingClientRect();
               setAIPopup({
                 visible: true,
                 top: bounds.bottom + editorRect.top + window.scrollY + 5,
                 left: bounds.left + editorRect.left + window.scrollX + (bounds.width / 2),
                 text: selectedText,
                 range: range
               });
             }
           }
         } else {
           setAIPopup(prev => ({ ...prev, visible: false }));
         }
       });

      // Custom handlers
      const toolbar = quillRef.current.getModule('toolbar');
      
      // Enhanced image handler with dialog-based interactions
      toolbar.addHandler('image', () => {
        setDialogType('image');
        setShowImageDialog(true);
      });

      toolbar.addHandler('video', () => {
        setDialogType('video');
        setUrlInput('');
        setShowVideoDialog(true);
      });

      toolbar.addHandler('link', (value) => {
        if (value) {
          setDialogType('link');
          setUrlInput('');
          setShowLinkDialog(true);
        } else {
          quillRef.current?.format('link', false);
        }
      });
    }

    return () => {
      if (quillRef.current) {
        quillRef.current.off('text-change');
        quillRef.current.off('selection-change');
      }
    };
  }, []);

  useEffect(() => {
    if (
      quillRef.current &&
      value !== quillRef.current.root.innerHTML &&
      document.activeElement !== quillRef.current.root
    ) {
      const selection = quillRef.current.getSelection();
      quillRef.current.clipboard.dangerouslyPasteHTML(value);
      if (selection) {
        quillRef.current.setSelection(selection);
      }
    }
  }, [value]);

  // Helper function to validate image URLs
  const isValidImageUrl = (url: string): boolean => {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname.toLowerCase();
      return /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(pathname) || 
             url.includes('data:image/') ||
             url.includes('blob:') ||
             // Allow common image hosting domains
             /\.(githubusercontent|imgur|cloudinary|unsplash|pexels)\./.test(urlObj.hostname);
    } catch {
      return false;
    }
  };

  // Dialog handlers
  const handleFileUpload = () => {
    const input = document.createElement('input');
    input.setAttribute('type', 'file');
    input.setAttribute('accept', 'image/*');
    input.click();

    input.onchange = () => {
      const file = input.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const range = quillRef.current?.getSelection(true);
          if (range) {
            quillRef.current?.insertEmbed(range.index, 'image', e.target?.result);
          }
        };
        reader.readAsDataURL(file);
      }
    };
    setShowImageDialog(false);
  };

  const handleUrlSubmit = () => {
    if (!urlInput.trim()) return;

    if (dialogType === 'image') {
      if (isValidImageUrl(urlInput)) {
        const range = quillRef.current?.getSelection(true);
        if (range) {
          quillRef.current?.insertEmbed(range.index, 'image', urlInput);
        }
        setShowUrlDialog(false);
        setShowImageDialog(false);
      } else {
        setErrorMessage(t('dashboard.quill_editor.prompts.invalid_image_url') || 'Please enter a valid image URL');
        setShowErrorDialog(true);
      }
    } else if (dialogType === 'video') {
      const range = quillRef.current?.getSelection(true);
      if (range) {
        quillRef.current?.insertEmbed(range.index, 'video', urlInput);
      }
      setShowVideoDialog(false);
    } else if (dialogType === 'link') {
      quillRef.current?.format('link', urlInput);
      setShowLinkDialog(false);
    }
    setUrlInput('');
  };

  // AI popup handlers
    const handleReplaceText = useCallback((newText: string) => {
      if (quillRef.current && aiPopup.range) {
        quillRef.current.deleteText(aiPopup.range.index, aiPopup.range.length);
        quillRef.current.insertText(aiPopup.range.index, newText, { color: '#8b5cf6' });
        quillRef.current.setSelection(aiPopup.range.index, newText.length);
      }
      setAIPopup(prev => ({ ...prev, visible: false }));
    }, [aiPopup.range]);

  const handleShowUrlDialog = () => {
    setShowImageDialog(false);
    setUrlInput('');
    setShowUrlDialog(true);
  };

  const handleCloseDialogs = () => {
    setShowImageDialog(false);
    setShowUrlDialog(false);
    setShowVideoDialog(false);
    setShowLinkDialog(false);
    setShowErrorDialog(false);
    setUrlInput('');
  };

  return (
    <>
      <div className={`${className} ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
        <div 
          ref={editorRef} 
          style={{ height }} 
        />
      
      <style>{`
        /* Main Editor Container */
        .ql-toolbar {
          border: 1px solid #ccc;
          border-bottom: none;
          border-top-left-radius: 4px;
          border-top-right-radius: 4px;
        }
        
        .ql-container {
          border: 1px solid #ccc;
          border-top: none;
          border-bottom-left-radius: 4px;
          border-bottom-right-radius: 4px;
          font-family: inherit;
        }
        
        /* Editor Content Area */
        .ql-editor {
          min-height: ${height};
        }
        
        /* Toolbar Buttons */
        .ql-toolbar button {
          width: 28px;
          height: 28px;
        }
        
        /* Focus States */
        .ql-container.ql-snow {
          border-color: #ccc;
        }
        
        .ql-editor:focus {
          outline: none;
        }

        /* Image styling within editor */
        .ql-editor img {
          max-width: 100%;
          height: auto;
          border-radius: 4px;
          margin: 8px 0;
        }
        
        /* RTL Support */
        .rtl .ql-editor {
          direction: rtl;
          text-align: right;
        }
        
        .rtl .ql-toolbar {
          direction: rtl;
        }
        
        .ltr .ql-editor {
          direction: ltr;
          text-align: left;
        }
        
        .ltr .ql-toolbar {
          direction: ltr;
        }
      `}</style>
      </div>

      {/* Image Choice Dialog */}
      <AlertDialog open={showImageDialog} onOpenChange={setShowImageDialog}>
        <AlertDialogContent className="sm:max-w-lg mx-4 max-w-[calc(100vw-2rem)]">
          <AlertDialogHeader className="space-y-4 text-center sm:text-start">
            <AlertDialogTitle className="text-xl font-semibold leading-tight">
              {t('dashboard.quill_editor.dialogs.image_title')}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground leading-relaxed">
              {t('dashboard.quill_editor.prompts.image_choice')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-col-reverse sm:flex-row gap-3 pt-6">
            <AlertDialogCancel 
              onClick={handleCloseDialogs}
              className="w-full sm:w-auto min-w-[120px] h-11"
            >
              {t('dashboard.actions.cancel')}
            </AlertDialogCancel>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <AlertDialogAction 
                onClick={handleFileUpload}
                className="w-full sm:w-auto min-w-[120px] h-11 bg-primary hover:bg-primary/90"
              >
                {t('dashboard.quill_editor.actions.upload_file')}
              </AlertDialogAction>
              <AlertDialogAction 
                onClick={handleShowUrlDialog}
                className="w-full sm:w-auto min-w-[120px] h-11 bg-secondary text-secondary-foreground hover:bg-secondary/80"
              >
                {t('dashboard.quill_editor.actions.enter_url')}
              </AlertDialogAction>
            </div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Link URL Dialog */}
      <Dialog open={showLinkDialog} onOpenChange={setShowLinkDialog}>
        <DialogContent className="sm:max-w-xl mx-4 max-w-[calc(100vw-2rem)]">
          <DialogHeader className="space-y-4 text-center sm:text-start">
            <DialogTitle className="text-xl font-semibold leading-tight">
              {t('dashboard.quill_editor.dialogs.link_title')}
            </DialogTitle>
            <DialogDescription className="text-base text-muted-foreground leading-relaxed">
              {t('dashboard.quill_editor.prompts.link_url')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-6">
            <div className="space-y-3">
              <Label htmlFor="link-url" className="text-sm font-medium block">
                {t('dashboard.quill_editor.fields.url')}
              </Label>
              <Input
                id="link-url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="w-full h-11 text-base"
                placeholder="https://example.com"
                onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()}
                autoFocus
              />
            </div>
          </div>
          <DialogFooter className="flex flex-col-reverse sm:flex-row gap-3 pt-6">
            <Button 
              variant="outline" 
              onClick={handleCloseDialogs}
              className="w-full sm:w-auto min-w-[120px] h-11"
            >
              {t('dashboard.actions.cancel')}
            </Button>
            <Button 
              onClick={handleUrlSubmit}
              className="w-full sm:w-auto min-w-[120px] h-11"
              disabled={!urlInput.trim()}
            >
              {t('dashboard.actions.insert')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* URL Input Dialog */}
      <Dialog open={showUrlDialog} onOpenChange={setShowUrlDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-xl font-semibold">
              {dialogType === 'image' ? t('dashboard.quill_editor.dialogs.image_url_title') : t('dashboard.quill_editor.dialogs.url_title')}
            </DialogTitle>
            <DialogDescription className="text-base text-muted-foreground">
              {dialogType === 'image' ? t('dashboard.quill_editor.prompts.image_url') : t('dashboard.quill_editor.prompts.url')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="url" className="text-sm font-medium">
                {t('dashboard.quill_editor.fields.url')}
              </Label>
              <Input
                id="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="w-full"
                placeholder={dialogType === 'image' ? 'https://example.com/image.jpg' : 'https://example.com'}
                onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()}
                autoFocus
              />
            </div>
          </div>
          <DialogFooter className="flex-col-reverse sm:flex-row gap-2 sm:gap-3">
            <Button 
              variant="outline" 
              onClick={handleCloseDialogs}
              className="w-full sm:w-auto"
            >
              {t('dashboard.actions.cancel')}
            </Button>
            <Button 
              onClick={handleUrlSubmit}
              className="w-full sm:w-auto"
              disabled={!urlInput.trim()}
            >
              {t('dashboard.actions.insert')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Video URL Dialog */}
      <Dialog open={showVideoDialog} onOpenChange={setShowVideoDialog}>
        <DialogContent className="sm:max-w-xl mx-4 max-w-[calc(100vw-2rem)]">
          <DialogHeader className="space-y-4 text-center sm:text-start">
            <DialogTitle className="text-xl font-semibold leading-tight">
              {t('dashboard.quill_editor.dialogs.video_title')}
            </DialogTitle>
            <DialogDescription className="text-base text-muted-foreground leading-relaxed">
              {t('dashboard.quill_editor.prompts.video_url')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-6">
            <div className="space-y-3">
              <Label htmlFor="video-url" className="text-sm font-medium block">
                {t('dashboard.quill_editor.fields.url')}
              </Label>
              <Input
                id="video-url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="w-full h-11 text-base"
                placeholder="https://youtube.com/watch?v=..."
                onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()}
                autoFocus
              />
            </div>
          </div>
          <DialogFooter className="flex flex-col-reverse sm:flex-row gap-3 pt-6">
            <Button 
              variant="outline" 
              onClick={handleCloseDialogs}
              className="w-full sm:w-auto min-w-[120px] h-11"
            >
              {t('dashboard.actions.cancel')}
            </Button>
            <Button 
              onClick={handleUrlSubmit}
              className="w-full sm:w-auto min-w-[120px] h-11"
              disabled={!urlInput.trim()}
            >
              {t('dashboard.actions.insert')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* URL Input Dialog */}
      <Dialog open={showUrlDialog} onOpenChange={setShowUrlDialog}>
        <DialogContent className="sm:max-w-xl mx-4 max-w-[calc(100vw-2rem)]">
          <DialogHeader className="space-y-4 text-center sm:text-start">
            <DialogTitle className="text-xl font-semibold leading-tight">
              {t('dashboard.quill_editor.dialogs.image_url_title')}
            </DialogTitle>
            <DialogDescription className="text-base text-muted-foreground leading-relaxed">
              {t('dashboard.quill_editor.prompts.image_url')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-6">
            <div className="space-y-3">
              <Label htmlFor="image-url" className="text-sm font-medium block">
                {t('dashboard.quill_editor.fields.url')}
              </Label>
              <Input
                id="image-url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="w-full h-11 text-base"
                placeholder="https://example.com/image.jpg"
                onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()}
                autoFocus
              />
            </div>
          </div>
          <DialogFooter className="flex flex-col-reverse sm:flex-row gap-3 pt-6">
            <Button 
              variant="outline" 
              onClick={handleCloseDialogs}
              className="w-full sm:w-auto min-w-[120px] h-11"
            >
              {t('dashboard.actions.cancel')}
            </Button>
            <Button 
              onClick={handleUrlSubmit}
              className="w-full sm:w-auto min-w-[120px] h-11"
              disabled={!urlInput.trim()}
            >
              {t('dashboard.actions.insert')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Error Dialog */}
      <AlertDialog open={showErrorDialog} onOpenChange={setShowErrorDialog}>
        <AlertDialogContent className="sm:max-w-lg mx-4 max-w-[calc(100vw-2rem)]">
          <AlertDialogHeader className="space-y-4 text-center">
            <AlertDialogTitle className="text-xl font-semibold text-destructive leading-tight">
              {t('dashboard.quill_editor.dialogs.error_title')}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground leading-relaxed">
              {errorMessage}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="justify-center pt-6">
            <AlertDialogAction 
              onClick={() => setShowErrorDialog(false)}
              className="w-full sm:w-auto min-w-[120px] h-11"
            >
              {t('dashboard.actions.ok')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* AI Popup */}
       {aiPopup.visible && (
         <AIPopup 
           top={aiPopup.top} 
           left={aiPopup.left} 
           text={aiPopup.text}
           onReplace={handleReplaceText} 
         />
       )}
    </>
  );
};

export default QuillEditorAdvanced;
