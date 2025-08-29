// Fix: Added global declaration for window.Quill to fix TypeScript error.
declare global {
  interface Window {
    Quill: any;
  }
}

import React, { useEffect, useRef, useState, useCallback } from 'react';
import type Quill from 'quill';
import { useLocalization } from '../hooks/useLocalization';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/AlertDialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/Dialog';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Label } from './ui/Label';
import AIPopup from './AIPopup';

interface QuillEditorProps {
  value: string;
  onChange: (content: string) => void;
  placeholder?: string;
  height?: string;
  className?: string;
}

interface PopupState {
  visible: boolean;
  top: number;
  left: number;
  text: string;
  range: { index: number; length: number } | null;
}

const QuillEditor: React.FC<QuillEditorProps> = ({
  value,
  onChange,
  placeholder,
  height = '500px',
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
  
  // AI Popup state
  const [aiPopup, setAIPopup] = useState<PopupState>({ visible: false, top: 0, left: 0, text: '', range: null });

  const localizedPlaceholder = placeholder || t('dashboard.quill_editor.placeholder');
  const isRTL = locale === 'ar';

  const handleReplaceText = useCallback((newText: string) => {
    if (quillRef.current && aiPopup.range) {
      quillRef.current.deleteText(aiPopup.range.index, aiPopup.range.length);
      quillRef.current.insertText(aiPopup.range.index, newText, { color: '#8b5cf6' });
      quillRef.current.setSelection(aiPopup.range.index, newText.length);
    }
    setAIPopup(prev => ({ ...prev, visible: false }));
  }, [aiPopup.range]);
  
  useEffect(() => {
    if (editorRef.current && !quillRef.current) {
      const Quill = window.Quill;
      if(!Quill) return;

      quillRef.current = new Quill(editorRef.current, {
        theme: 'snow',
        placeholder: localizedPlaceholder,
        modules: {
          toolbar: [
            [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
            [{ 'font': [] }],
            [{ 'size': ['small', false, 'large', 'huge'] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'color': [] }, { 'background': [] }],
            [{ 'script': 'sub'}, { 'script': 'super' }],
            [{ 'align': [] }],
            [{ 'indent': '-1'}, { 'indent': '+1' }],
            [{ 'direction': 'rtl' }],
            [{ 'list': 'ordered'}, { 'list': 'bullet' }],
            ['link', 'image', 'video'],
            ['blockquote', 'code-block'],
            ['clean']
          ],
        },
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
      
      quillRef.current.on('selection-change', (range, oldRange, source) => {
          if (range && range.length > 0) {
              const selectedText = quillRef.current?.getText(range.index, range.length) || '';
              if(selectedText.trim().length > 0) {
                const bounds = quillRef.current?.getBounds(range.index, range.length);
                if(bounds && editorRef.current) {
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
      // Fix: Cast toolbar to `any` to access `addHandler` and add a null check for safety.
      if (toolbar) {
        (toolbar as any).addHandler('image', () => { setDialogType('image'); setShowImageDialog(true); });
        (toolbar as any).addHandler('video', () => { setDialogType('video'); setUrlInput(''); setShowVideoDialog(true); });
        (toolbar as any).addHandler('link', (val: boolean) => {
          if (val) {
            setDialogType('link');
            setUrlInput('');
            setShowLinkDialog(true);
          } else {
            quillRef.current?.format('link', false);
          }
        });
      }
    }

  }, [localizedPlaceholder, onChange, value]);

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

  const isValidImageUrl = (url: string): boolean => {
    try {
      new URL(url);
      return /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(url) || url.startsWith('data:image/');
    } catch {
      return false;
    }
  };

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
        if (range) quillRef.current?.insertEmbed(range.index, 'image', urlInput);
        setShowUrlDialog(false);
        setShowImageDialog(false);
      } else {
        setErrorMessage(t('dashboard.quill_editor.prompts.invalid_image_url') || 'Please enter a valid image URL');
        setShowErrorDialog(true);
      }
    } else if (dialogType === 'video') {
      const range = quillRef.current?.getSelection(true);
      if (range) quillRef.current?.insertEmbed(range.index, 'video', urlInput);
      setShowVideoDialog(false);
    } else if (dialogType === 'link') {
      quillRef.current?.format('link', urlInput);
      setShowLinkDialog(false);
    }
    setUrlInput('');
  };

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
        <div ref={editorRef} style={{ height }} />
      <style>{`
        .ql-toolbar {
          border-color: #d1d5db; /* gray-300 */
          border-top-left-radius: 0.5rem;
          border-top-right-radius: 0.5rem;
        }
        .dark .ql-toolbar { border-color: #4b5563; }
        .dark .ql-snow .ql-stroke { stroke: #d1d5db; }
        .dark .ql-snow .ql-picker-label { color: #d1d5db; }
        .dark .ql-snow .ql-active .ql-stroke { stroke: #8b5cf6; }

        .ql-container {
          border-color: #d1d5db; /* gray-300 */
          border-bottom-left-radius: 0.5rem;
          border-bottom-right-radius: 0.5rem;
          font-family: inherit;
          font-size: 16px;
        }
        .dark .ql-container { border-color: #4b5563; color: #d1d5db; }

        .ql-editor {
          min-height: ${height};
        }
        .ql-editor.ql-blank::before {
            color: #9ca3af;
        }
        .dark .ql-editor.ql-blank::before {
            color: #6b7280;
        }
      `}</style>
      </div>

      {aiPopup.visible && (
        <AIPopup 
          top={aiPopup.top} 
          left={aiPopup.left} 
          text={aiPopup.text}
          onReplace={handleReplaceText} 
        />
      )}

      {/* Dialogs from original component */}
      <AlertDialog open={showImageDialog} onOpenChange={setShowImageDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('dashboard.quill_editor.dialogs.image_title')}</AlertDialogTitle>
            <AlertDialogDescription>{t('dashboard.quill_editor.prompts.image_choice')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCloseDialogs}>{t('dashboard.actions.cancel')}</AlertDialogCancel>
            <Button onClick={handleFileUpload}>{t('dashboard.quill_editor.actions.upload_file')}</Button>
            <Button onClick={handleShowUrlDialog}>{t('dashboard.quill_editor.actions.enter_url')}</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={showUrlDialog} onOpenChange={setShowUrlDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dialogType === 'image' ? t('dashboard.quill_editor.dialogs.image_url_title') : t('dashboard.quill_editor.dialogs.url_title')}</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="url">{t('dashboard.quill_editor.fields.url')}</Label>
            <Input id="url" value={urlInput} onChange={(e) => setUrlInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()} autoFocus />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialogs}>{t('dashboard.actions.cancel')}</Button>
            <Button onClick={handleUrlSubmit}>{t('dashboard.actions.insert')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <Dialog open={showVideoDialog} onOpenChange={setShowVideoDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('dashboard.quill_editor.dialogs.video_title')}</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="video-url">{t('dashboard.quill_editor.fields.url')}</Label>
            <Input id="video-url" value={urlInput} onChange={(e) => setUrlInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()} autoFocus />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialogs}>{t('dashboard.actions.cancel')}</Button>
            <Button onClick={handleUrlSubmit}>{t('dashboard.actions.insert')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <Dialog open={showLinkDialog} onOpenChange={setShowLinkDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('dashboard.quill_editor.dialogs.link_title')}</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="link-url">{t('dashboard.quill_editor.fields.url')}</Label>
            <Input id="link-url" value={urlInput} onChange={(e) => setUrlInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()} autoFocus />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialogs}>{t('dashboard.actions.cancel')}</Button>
            <Button onClick={handleUrlSubmit}>{t('dashboard.actions.insert')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showErrorDialog} onOpenChange={setShowErrorDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('dashboard.quill_editor.dialogs.error_title')}</AlertDialogTitle>
            <AlertDialogDescription>{errorMessage}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setShowErrorDialog(false)}>{t('dashboard.actions.ok')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default QuillEditor;