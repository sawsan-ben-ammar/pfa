import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Search, 
  FileText, 
  FileSpreadsheet,
  File,
  Grid,
  List,
  Download,
  Eye,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import { AdminFile, useAdminFiles } from '@/contexts/AdminFilesContext';
import { useResearcherActivity } from '@/contexts/ResearcherActivityContext';
import { useToast } from '@/hooks/use-toast';

const fileTypes = ['All', 'PDF', 'Word', 'Excel', 'Text', 'Image', 'Video', 'DICOM', 'Other'] as const;

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default function BrowseDataset() {
  const { files, ensurePreviewUrl } = useAdminFiles();
  const { toast } = useToast();
  const { recordDownload, recordSearch } = useResearcherActivity();
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type');
  const normalizedType = fileTypes.includes(initialType || '') ? initialType || 'All' : 'All';
  const [searchQuery, setSearchQuery] = useState(searchParams.get('query') || '');
  const [selectedType, setSelectedType] = useState(normalizedType);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const filteredFiles = useMemo(() => {
    return files.filter((file) => {
      const matchesSearch = file.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = selectedType === 'All' || file.kind === selectedType;
      return matchesSearch && matchesType;
    });
  }, [files, searchQuery, selectedType]);

  const totalPages = Math.ceil(filteredFiles.length / itemsPerPage) || 1;
  const paginatedFiles = filteredFiles.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'PDF':
        return <FileText className="h-6 w-6 text-destructive" />;
      case 'Excel':
        return <FileSpreadsheet className="h-6 w-6 text-success" />;
      case 'Word':
        return <File className="h-6 w-6 text-primary" />;
      default:
        return <FileText className="h-6 w-6 text-muted-foreground" />;
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedType('All');
    setCurrentPage(1);
  };

  const hasActiveFilters = searchQuery || selectedType !== 'All';

  const handleDownload = async (file: AdminFile) => {
    const url = file.previewUrl || (await ensurePreviewUrl(file.id));
    if (!url) {
      toast({
        title: 'Download unavailable',
        description: 'Re-upload the file to download it again.',
        variant: 'destructive',
      });
      return;
    }

    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    recordDownload(file.id);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Browse Dataset</h1>
          <p className="text-muted-foreground">Explore medical documents from all admins</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            size="icon"
            onClick={() => setViewMode('grid')}
          >
            <Grid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="icon"
            onClick={() => setViewMode('list')}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="shadow-card">
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search files..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    recordSearch(searchQuery);
                  }
                }}
                className="pl-10"
              />
            </div>
            <Select value={selectedType} onValueChange={(v) => { setSelectedType(v); setCurrentPage(1); }}>
              <SelectTrigger className="w-full md:w-40">
                <SelectValue placeholder="File Type" />
              </SelectTrigger>
              <SelectContent>
                {fileTypes.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="h-4 w-4 mr-1" />
              Clear Filters
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Results */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {filteredFiles.length} files found
        </p>
      </div>

      {/* Grid/List View */}
      {viewMode === 'grid' ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedFiles.map((file) => (
            <Card key={file.id} className="shadow-card hover:shadow-card-hover transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                    {getFileIcon(file.kind)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-base truncate">{file.name}</CardTitle>
                    <CardDescription className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">{file.kind}</Badge>
                      <span className="text-xs">{formatFileSize(file.size)}</span>
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                  Added {new Date(file.anonymizedAt || file.uploadedAt).toLocaleDateString()}
                </p>
                <div className="flex flex-wrap gap-1 mb-4">
                  <Badge variant={file.status === 'anonymized' ? 'secondary' : 'outline'} className="text-xs">
                    {file.status === 'anonymized' ? 'Anonymized' : 'Pending'}
                  </Badge>
                </div>
                <div className="flex gap-2">
                  <Button asChild variant="outline" size="sm" className="flex-1">
                    <Link to={`/researcher/file/${file.id}`} className="w-full">
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Link>
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDownload(file)}>
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {paginatedFiles.map((file) => (
            <Card key={file.id} className="shadow-card hover:shadow-card-hover transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                    {getFileIcon(file.kind)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-foreground">{file.name}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      Added {new Date(file.anonymizedAt || file.uploadedAt).toLocaleDateString()}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">{file.kind}</Badge>
                      <Badge variant={file.status === 'anonymized' ? 'secondary' : 'outline'} className="text-xs">
                        {file.status === 'anonymized' ? 'Anonymized' : 'Pending'}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatFileSize(file.size)}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link to={`/researcher/file/${file.id}`}>
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Link>
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDownload(file)}>
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
