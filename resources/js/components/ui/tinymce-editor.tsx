import { Editor } from '@tinymce/tinymce-react';
import { useRef } from 'react';
import { cn } from '@/lib/utils';

interface TinyMCEEditorProps {
  value: string;
  onChange: (content: string) => void;
  placeholder?: string;
  height?: number;
  className?: string;
  disabled?: boolean;
}

// Type definitions for TinyMCE callbacks
interface FilePickerCallback {
  (url: string, meta?: { alt?: string; title?: string }): void;
}

interface FilePickerMeta {
  filetype: 'image' | 'media' | 'file';
  fieldname: string;
}

export function TinyMCEEditor({
  value,
  onChange,
  placeholder = 'Start writing your content...',
  height = 400,
  className,
  disabled = false,
}: TinyMCEEditorProps) {
  const editorRef = useRef<any>(null);

  return (
    <div className={cn('tinymce-wrapper w-full', className)}>
      <Editor
        apiKey="r1racrxd2joy9wp9xp9sj91ka9j4m3humenifqvwtx9s6i3y"
        onInit={(evt, editor) => editorRef.current = editor}
        value={value}
        onEditorChange={(content) => onChange(content)}
        disabled={disabled}
        init={{
          height,
          menubar: true,
          plugins: [
            'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
            'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
            'insertdatetime', 'media', 'table', 'help', 'wordcount', 'emoticons',
            'codesample', 'pagebreak', 'nonbreaking', 'quickbars', 'accordion'
          ],
          toolbar: 'undo redo | blocks | bold italic underline | link image table | align | numlist bullist | removeformat',
          content_style: `
            body { 
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif; 
              font-size: 14px; 
              line-height: 1.6;
              color: hsl(var(--foreground));
              background-color: hsl(var(--background));
              margin: 0;
              padding: 1rem;
            }
            .mce-content-body[data-mce-placeholder]:not(.mce-visualblocks)::before {
              color: hsl(var(--muted-foreground));
              font-style: italic;
            }
            h1, h2, h3, h4, h5, h6 {
              color: hsl(var(--foreground));
              margin-top: 1.5em;
              margin-bottom: 0.5em;
            }
            p {
              margin-bottom: 1em;
            }
            a {
              color: hsl(var(--primary));
              text-decoration: underline;
            }
            a:hover {
              color: hsl(var(--primary) / 0.8);
            }
            blockquote {
              border-left: 4px solid hsl(var(--border));
              margin: 1em 0;
              padding-left: 1em;
              color: hsl(var(--muted-foreground));
            }
            code {
              background-color: hsl(var(--muted));
              color: hsl(var(--muted-foreground));
              padding: 0.2em 0.4em;
              border-radius: 0.25rem;
              font-size: 0.875em;
            }
            pre {
              background-color: hsl(var(--muted));
              color: hsl(var(--muted-foreground));
              padding: 1em;
              border-radius: 0.5rem;
              overflow-x: auto;
            }
            table {
              border-collapse: collapse;
              width: 100%;
              margin: 1em 0;
            }
            table td, table th {
              border: 1px solid hsl(var(--border));
              padding: 0.5em;
            }
            table th {
              background-color: hsl(var(--muted));
              font-weight: 600;
            }
            img {
              max-width: 100%;
              height: auto;
              border-radius: 0.5rem;
            }
          `,
          placeholder,
          skin: 'oxide',
          content_css: 'default',
          branding: false,
          promotion: false,
          resize: 'both',
          autosave_ask_before_unload: true,
          autosave_interval: '30s',
          autosave_prefix: '{path}{query}-{id}-',
          autosave_restore_when_empty: false,
          autosave_retention: '2m',
          image_advtab: true,
          link_list: [
            { title: 'My page 1', value: 'https://www.example.com' },
            { title: 'My page 2', value: 'http://www.moxiecode.com' }
          ],
          image_list: [
            { title: 'My page 1', value: 'https://www.example.com' },
            { title: 'My page 2', value: 'http://www.moxiecode.com' }
          ],
          image_class_list: [
            { title: 'None', value: '' },
            { title: 'Some class', value: 'class-name' }
          ],
          importcss_append: true,
          file_picker_callback: (callback: FilePickerCallback, _value: string, meta: FilePickerMeta) => {
            // Custom file picker implementation
            if (meta.filetype === 'image') {
              const input = document.createElement('input');
              input.setAttribute('type', 'file');
              input.setAttribute('accept', 'image/*');
              input.addEventListener('change', (e: Event) => {
                const target = e.target as HTMLInputElement;
                const file = target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.addEventListener('load', () => {
                    callback(reader.result as string, {
                      alt: file.name
                    });
                  });
                  reader.readAsDataURL(file);
                }
              });
              input.click();
            }
          },

          image_caption: true,
          quickbars_selection_toolbar: 'bold italic | quicklink h2 h3 blockquote quickimage quicktable',

          toolbar_mode: 'sliding',
          contextmenu: 'link image table',
          a11y_advanced_options: true,
          width: '100%',
          max_width: '100%',
          setup: (editor: any) => {
            editor.on('init', () => {
              const container = editor.getContainer();
              if (container) {
                container.style.transition = 'border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out';
                container.style.width = '100%';
                container.style.maxWidth = '100%';
                
                // Apply dark/light mode styling to the editor container
                const iframe = container.querySelector('iframe');
                if (iframe) {
                  iframe.style.width = '100%';
                }
              }
              
              // Listen for theme changes
              const updateTheme = () => {
                const isDark = document.documentElement.classList.contains('dark');
                const editorBody = editor.getBody();
                if (editorBody) {
                  editorBody.style.backgroundColor = isDark ? 'hsl(var(--background))' : 'hsl(var(--background))';
                  editorBody.style.color = isDark ? 'hsl(var(--foreground))' : 'hsl(var(--foreground))';
                }
              };
              
              // Initial theme setup
              updateTheme();
              
              // Watch for theme changes
              const observer = new MutationObserver(updateTheme);
              observer.observe(document.documentElement, {
                attributes: true,
                attributeFilter: ['class']
              });
              
              // Cleanup observer when editor is destroyed
              editor.on('remove', () => {
                observer.disconnect();
              });
            });
          }
        }}
      />
      
      <style>{`
        .tox .tox-editor-container {
          border-color: hsl(var(--border)) !important;
        }
        
        .tox .tox-toolbar,
        .tox .tox-toolbar__overflow,
        .tox .tox-toolbar__primary {
          background-color: hsl(var(--background)) !important;
          border-color: hsl(var(--border)) !important;
        }
        
        .tox .tox-menubar {
          background-color: hsl(var(--background)) !important;
          border-color: hsl(var(--border)) !important;
        }
        
        .tox .tox-button {
          color: hsl(var(--foreground)) !important;
        }
        
        .tox .tox-button:hover {
          background-color: hsl(var(--muted)) !important;
        }
        
        .tox .tox-button--enabled {
          background-color: hsl(var(--primary)) !important;
          color: hsl(var(--primary-foreground)) !important;
        }
        
        .tox .tox-statusbar {
          background-color: hsl(var(--background)) !important;
          border-color: hsl(var(--border)) !important;
          color: hsl(var(--muted-foreground)) !important;
        }
        
        .tox .tox-edit-area {
          border-color: hsl(var(--border)) !important;
        }
        
        .tox .tox-edit-area__iframe {
          background-color: hsl(var(--background)) !important;
        }
        
        /* Dark mode specific styles */
        .dark .tox .tox-toolbar,
        .dark .tox .tox-toolbar__overflow,
        .dark .tox .tox-toolbar__primary,
        .dark .tox .tox-menubar {
          background-color: hsl(var(--background)) !important;
          border-color: hsl(var(--border)) !important;
        }
        
        .dark .tox .tox-button {
          color: hsl(var(--foreground)) !important;
        }
        
        .dark .tox .tox-button:hover {
          background-color: hsl(var(--muted)) !important;
        }
        
        /* Expand editor to full width */
        .tinymce-wrapper {
          width: 100% !important;
          max-width: 100% !important;
        }
        
        .tinymce-wrapper .tox {
          width: 100% !important;
          max-width: 100% !important;
        }
        
        .tinymce-wrapper .tox .tox-editor-container {
          width: 100% !important;
          max-width: 100% !important;
        }
        
        .tinymce-wrapper .tox .tox-edit-area {
          width: 100% !important;
          max-width: 100% !important;
        }
        
        .tinymce-wrapper .tox .tox-edit-area__iframe {
          width: 100% !important;
          max-width: 100% !important;
        }
      `}</style>
    </div>
  );
}