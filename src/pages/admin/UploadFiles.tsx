import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Upload,
  FileText,
  FileSpreadsheet,
  File,
  Image as ImageIcon,
  Video as VideoIcon,
  X,
  CheckCircle,
  AlertCircle,
  Eye,
  Shield,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { AdminFile, useAdminFiles } from '@/contexts/AdminFilesContext';
import AdminFilePreviewDialog from '@/components/admin/AdminFilePreviewDialog';

const SUPPORTED_TYPES = [
  // Documents
  { ext: 'PDF', mime: 'application/pdf' },
  { ext: 'DOC', mime: 'application/msword' },
  { ext: 'DOCX', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
  { ext: 'XLS', mime: 'application/vnd.ms-excel' },
  { ext: 'XLSX', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  { ext: 'TXT', mime: 'text/plain' },
  { ext: 'CSV', mime: 'text/csv' },
  // Medical images
  { ext: 'JPG', mime: 'image/jpeg' },
  { ext: 'JPEG', mime: 'image/jpeg' },
  { ext: 'PNG', mime: 'image/png' },
  { ext: 'TIF', mime: 'image/tiff' },
  { ext: 'TIFF', mime: 'image/tiff' },
  // Medical videos
  { ext: 'MP4', mime: 'video/mp4' },
  { ext: 'AVI', mime: 'video/x-msvideo' },
  { ext: 'MOV', mime: 'video/quicktime' },
  // DICOM
  { ext: 'DCM', mime: 'application/dicom' },
];

export default function UploadFiles() {
  const { files, addFiles, removeFile, anonymizeFile } = useAdminFiles();
  const [isDragging, setIsDragging] = useState(false);
  const [previewFile, setPreviewFile] = useState<AdminFile | null>(null);
  const { toast } = useToast();

  const getFileIcon = (kind: string) => {
    if (kind === 'PDF') return <FileText className="h-5 w-5 text-destructive" />;
    if (kind === 'Excel') return <FileSpreadsheet className="h-5 w-5 text-success" />;
    if (kind === 'Text') return <FileText className="h-5 w-5 text-primary" />;
    if (kind === 'Image') return <ImageIcon className="h-5 w-5 text-primary" />;
    if (kind === 'Video') return <VideoIcon className="h-5 w-5 text-primary" />;
    return <File className="h-5 w-5 text-primary" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const handleFiles = useCallback((fileList: FileList) => {
    const accepted: File[] = [];
    
    Array.from(fileList).forEach((file) => {
      const isSupported = SUPPORTED_TYPES.some(t => 
        file.type === t.mime || file.name.toLowerCase().endsWith(t.ext.toLowerCase())
      );
      
      if (!isSupported) {
        toast({
          title: 'Unsupported file type',
          description: `${file.name} is not a supported file type.`,
          variant: 'destructive',
        });
        return;
      }
      accepted.push(file);
    });

    if (accepted.length) {
      addFiles(accepted);
    }
  }, [addFiles, toast]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Upload Files</h1>
        <p className="text-muted-foreground">Upload medical documents for anonymization</p>
      </div>

      {/* Upload Zone */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Drag & Drop Files</CardTitle>
          <CardDescription>
            Supported formats: documents (PDF, Word, Excel, TXT, CSV), medical images (JPG, PNG, TIFF, DICOM),
            and videos (MP4, AVI, MOV)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${
              isDragging 
                ? 'border-primary bg-primary/5' 
                : 'border-border hover:border-primary/50'
            }`}
          >
            <div className="h-16 w-16 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-4">
              <Upload className="h-8 w-8 text-primary-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {isDragging ? 'Drop files here' : 'Drag and drop files here'}
            </h3>
            <p className="text-muted-foreground mb-4">or</p>
            <label htmlFor="file-input">
              <Button asChild className="gradient-primary text-primary-foreground cursor-pointer">
                <span>Browse Files</span>
              </Button>
            </label>
            <input
              id="file-input"
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.csv,.jpg,.jpeg,.png,.tif,.tiff,.mp4,.avi,.mov,.dcm"
              className="hidden"
              onChange={(e) => e.target.files && handleFiles(e.target.files)}
            />
          </div>
        </CardContent>
      </Card>

      {/* File List */}
      {files.length > 0 && (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Uploaded Files</CardTitle>
            <CardDescription>{files.length} file(s) selected</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {files.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg"
                >
                  <div className="h-10 w-10 rounded-lg bg-background flex items-center justify-center">
                    {getFileIcon(file.kind)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{file.name}</p>
                    <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {file.status === 'anonymized' ? 'Anonymized' : 'Pending anonymization'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {file.status === 'anonymized' && (
                      <CheckCircle className="h-5 w-5 text-success" />
                    )}
                    {file.status === 'uploaded' && <AlertCircle className="h-5 w-5 text-warning" />}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setPreviewFile(file)}
                      className="text-muted-foreground hover:text-primary"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => anonymizeFile(file.id)}
                      className="text-muted-foreground hover:text-success"
                      disabled={file.status === 'anonymized'}
                    >
                      <Shield className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFile(file.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Supported Types Info */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Supported File Types</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {SUPPORTED_TYPES.map((type) => (
              <div
                key={type.ext}
                className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg"
              >
                <FileText className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-foreground">.{type.ext.toLowerCase()}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <AdminFilePreviewDialog
        file={previewFile}
        open={!!previewFile}
        onOpenChange={(open) => !open && setPreviewFile(null)}
      />
    </div>
  );
}
