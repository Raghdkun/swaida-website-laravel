import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Head, router, useForm } from '@inertiajs/react';
import { Upload, MoreHorizontal, Trash2, Download, Eye, Image, FileText, Video, Music, File } from 'lucide-react';
import { useState, useRef, FormEventHandler } from 'react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { useLocalization } from '@/hooks/use-localization';
import { route } from 'ziggy-js';

interface User {
  id: number;
  name: string;
  email: string;
}

interface Media {
  id: number;
  file_path: string;
  file_type: string;
  file_size?: number;
  original_name?: string;
  created_at: string;
  updated_at: string;
  user: User;
}

interface PaginatedMedia {
  data: Media[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

interface Props {
  media: PaginatedMedia;
}

interface UploadFormData {
  file: File | null;
}

const getFileIcon = (fileType: string) => {
  if (fileType.startsWith('image/')) return Image;
  if (fileType.startsWith('video/')) return Video;
  if (fileType.startsWith('audio/')) return Music;
  if (fileType.includes('pdf') || fileType.includes('document')) return FileText;
  return File;
};

const formatFileSize = (bytes?: number) => {
  if (!bytes) return 'Unknown size';
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function MediaIndex({ media }: Props) {
  const { t, locale } = useLocalization();
  
  const breadcrumbs: BreadcrumbItem[] = [
    {
      title: t('dashboard.breadcrumbs.dashboard'),
      href: route('dashboard.index', { locale }),
    },
    {
      title: t('dashboard.media.index.title'),
      href: route('dashboard.media.index', { locale }),
    },
  ];

  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { data, setData, post, processing, errors, reset } = useForm<UploadFormData>({
    file: null,
  });

  const handleDelete = (id: number) => {
    router.delete(`/media/${id}`, {
      onSuccess: () => setDeletingId(null),
      onError: () => setDeletingId(null),
    });
  };

  const handleFileSelect = (file: File) => {
    setData('file', file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const submit: FormEventHandler = (e) => {
    e.preventDefault();
    if (!data.file) return;
    
    const formData = new FormData();
    formData.append('file', data.file);
    
    post('/media/upload', {
      forceFormData: true,
      onSuccess: () => {
        reset();
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      },
    });
  };

  const getFileUrl = (filePath: string) => {
    return `/storage/${filePath}`;
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={t('dashboard.media.index.title')} />
      
      <div className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t('dashboard.media.index.title')}</h1>
            <p className="text-muted-foreground">
              {t('dashboard.media.index.description')}
            </p>
          </div>
        </div>

        {/* Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.media.index.upload_title')}</CardTitle>
            <CardDescription>
              {t('dashboard.media.index.upload_description')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragOver
                    ? 'border-primary bg-primary/5'
                    : 'border-muted-foreground/25 hover:border-muted-foreground/50'
                } ${errors.file ? 'border-destructive' : ''}`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
              >
                <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <div className="space-y-2">
                  <p className="text-lg font-medium">
                    {data.file ? data.file.name : t('dashboard.media.index.drop_files')}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {data.file
                      ? `${formatFileSize(data.file.size)} • ${data.file.type}`
                      : t('dashboard.media.index.supported_files')}
                  </p>
                </div>
                <Input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelect(file);
                  }}
                  accept="*/*"
                />
                <Button
                  type="button"
                  variant="outline"
                  className="mt-4"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {t('dashboard.media.index.choose_file')}
                </Button>
              </div>
              
              {errors.file && (
                <p className="text-sm text-destructive">{errors.file}</p>
              )}
              
              {data.file && (
                <div className="flex gap-2">
                  <Button type="submit" disabled={processing}>
                    <Upload className="mr-2 h-4 w-4" />
                    {processing ? t('dashboard.media.index.uploading') : t('dashboard.media.index.upload_file')}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      reset();
                      if (fileInputRef.current) {
                        fileInputRef.current.value = '';
                      }
                    }}
                  >
                    {t('dashboard.actions.cancel')}
                  </Button>
                </div>
              )}
            </form>
          </CardContent>
        </Card>

        {/* Media Grid */}
        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.media.index.uploaded_files')}</CardTitle>
            <CardDescription>
              {t('dashboard.media.index.files_count', { count: media.total })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {media.data.length === 0 ? (
              <div className="text-center py-12">
                <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium mb-2">{t('dashboard.media.index.no_files')}</p>
                <p className="text-muted-foreground mb-4">
                  {t('dashboard.media.index.upload_first_file')}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                {media.data.map((item) => {
                  const FileIcon = getFileIcon(item.file_type);
                  const isImage = item.file_type.startsWith('image/');
                  
                  return (
                    <div key={item.id} className="group relative border rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                      <div className="aspect-square bg-muted flex items-center justify-center">
                        {isImage ? (
                          <img
                            src={getFileUrl(item.file_path)}
                            alt={item.original_name || 'Media file'}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <FileIcon className="h-8 w-8 text-muted-foreground" />
                        )}
                      </div>
                      
                      <div className="p-3">
                        <p className="text-sm font-medium truncate" title={item.original_name}>
                          {item.original_name || 'Untitled'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(item.file_size)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(item.created_at)}
                        </p>
                      </div>
                      
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="secondary" size="sm" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <a href={getFileUrl(item.file_path)} target="_blank" rel="noopener noreferrer">
                                <Eye className="mr-2 h-4 w-4" />
                                {t('dashboard.actions.view')}
                              </a>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <a href={getFileUrl(item.file_path)} download>
                                <Download className="mr-2 h-4 w-4" />
                                {t('dashboard.actions.download')}
                              </a>
                            </DropdownMenuItem>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  {t('dashboard.actions.delete')}
                                </DropdownMenuItem>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>{t('dashboard.media.index.delete_file')}</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    {t('dashboard.media.index.delete_confirmation', { name: item.original_name || t('dashboard.media.index.this_file') })}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>{t('dashboard.actions.cancel')}</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(item.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    {t('dashboard.actions.delete')}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}