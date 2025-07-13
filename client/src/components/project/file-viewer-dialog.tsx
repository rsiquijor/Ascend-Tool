import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ExternalLink, Download } from "lucide-react";
import type { Document } from "@shared/schema";

interface FileViewerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  document: Document | null;
}

export function FileViewerDialog({
  open,
  onOpenChange,
  document,
}: FileViewerDialogProps) {
  const handleDownload = () => {
    if (!document) return;
    
    // In a real implementation, this would download from cloud storage
    // For now, we'll simulate the download
    const link = window.document.createElement('a');
    link.href = document.filePath;
    link.download = document.fileName;
    link.click();
  };

  const renderFileContent = () => {
    if (!document) return null;

    const fileType = document.fileType.toLowerCase();
    
    console.log('File viewer debug:', {
      fileName: document.fileName,
      fileType: document.fileType,
      filePath: document.filePath
    });
    
    // For images
    if (fileType.startsWith('image/')) {
      return (
        <div className="flex items-center justify-center bg-gray-50 rounded-lg min-h-[400px] relative">
          <img
            src={document.filePath}
            alt={document.fileName}
            className="max-w-full max-h-[600px] object-contain rounded-lg"
            onLoad={() => {
              console.log('Image loaded successfully:', document.filePath);
            }}
            onError={(e) => {
              console.error('Image failed to load:', document.filePath, e);
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const errorDiv = target.parentElement?.querySelector('.error-message') as HTMLElement;
              if (errorDiv) {
                errorDiv.classList.remove('hidden');
              }
            }}
          />
          <div className="error-message hidden text-center text-gray-500 absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-4xl mb-4">🖼️</div>
            <p>Image preview not available</p>
            <p className="text-sm mt-2">Path: {document.filePath}</p>
            <p className="text-sm">The file might be corrupted or the format is not supported.</p>
            <div className="mt-4 space-x-2">
              <Button onClick={() => window.open(document.filePath, '_blank')} size="sm" variant="outline">
                <ExternalLink className="h-3 w-3 mr-1" />
                Try External Link
              </Button>
            </div>
          </div>
        </div>
      );
    }

    // For PDFs
    if (fileType.includes('pdf')) {
      return (
        <div className="bg-gray-50 rounded-lg min-h-[600px]">
          <iframe
            src={document.filePath}
            title={document.fileName}
            className="w-full h-[600px] rounded-lg"
            frameBorder="0"
          />
        </div>
      );
    }

    // For videos
    if (fileType.startsWith('video/')) {
      return (
        <div className="bg-black rounded-lg flex items-center justify-center min-h-[400px]">
          <video
            controls
            className="max-w-full max-h-[600px] rounded-lg"
            preload="metadata"
          >
            <source src={document.filePath} type={document.fileType} />
            Your browser does not support the video tag.
          </video>
        </div>
      );
    }

    // For audio files
    if (fileType.startsWith('audio/')) {
      return (
        <div className="bg-gray-50 rounded-lg p-8 min-h-[300px] flex flex-col items-center justify-center">
          <div className="text-6xl mb-6">🎵</div>
          <h3 className="font-medium text-lg mb-4">{document.fileName}</h3>
          <audio controls className="w-full max-w-md">
            <source src={document.filePath} type={document.fileType} />
            Your browser does not support the audio tag.
          </audio>
        </div>
      );
    }

    // For text files
    if (fileType.includes('text/') || fileType.includes('json') || fileType.includes('xml')) {
      return (
        <div className="bg-gray-50 rounded-lg p-6 min-h-[400px]">
          <div className="bg-white rounded border p-4 font-mono text-sm max-h-[500px] overflow-auto">
            {/* Note: In a real implementation, you'd fetch the file content */}
            <div className="text-center text-gray-500 py-8">
              <div className="text-4xl mb-4">📄</div>
              <p className="mb-2">Text file preview</p>
              <p className="text-sm">File content preview not available in demo mode.</p>
              <p className="text-sm">Use the download button to view the full file.</p>
            </div>
          </div>
        </div>
      );
    }

    // For other file types
    return (
      <div className="bg-gray-50 rounded-lg p-8 min-h-[400px] flex flex-col items-center justify-center text-center">
        <div className="text-6xl mb-6">📎</div>
        <h3 className="font-medium text-lg mb-2">{document.fileName}</h3>
        <p className="text-gray-600 mb-6">
          Preview not available for this file type ({document.fileType})
        </p>
        <div className="space-x-2">
          <Button onClick={handleDownload} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Download File
          </Button>
          <Button onClick={() => window.open(document.filePath, '_blank')} variant="outline">
            <ExternalLink className="h-4 w-4 mr-2" />
            Open in New Tab
          </Button>
        </div>
      </div>
    );
  };

  if (!document) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle className="text-purple-800">{document.title}</DialogTitle>
          <DialogDescription>
            {document.description || `Viewing ${document.fileName}`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* File info bar */}
          <div className="flex items-center justify-between p-3 bg-gray-100 rounded-lg text-sm">
            <div className="flex items-center space-x-4 text-gray-600">
              <span>📄 {document.fileName}</span>
              <span>📊 {document.fileSize ? `${(document.fileSize / 1024).toFixed(1)} KB` : 'Unknown size'}</span>
              <span>🗓️ {new Date(document.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="flex space-x-2">
              <Button onClick={handleDownload} size="sm" variant="outline">
                <Download className="h-3 w-3 mr-1" />
                Download
              </Button>
              <Button onClick={() => window.open(document.filePath, '_blank')} size="sm" variant="outline">
                <ExternalLink className="h-3 w-3 mr-1" />
                Open External
              </Button>
            </div>
          </div>

          {/* File content */}
          {renderFileContent()}
        </div>
      </DialogContent>
    </Dialog>
  );
}