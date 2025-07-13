import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { CreateDocumentDialog } from "./create-document-dialog";
import { EditDocumentDialog } from "./edit-document-dialog";
import { FileViewerDialog } from "./file-viewer-dialog";
import { 
  Plus, 
  FileText, 
  Download, 
  MoreVertical, 
  Edit3, 
  Trash2,
  Calendar,
  User,
  HardDrive
} from "lucide-react";
import type { Document } from "@shared/schema";

interface DocumentListProps {
  projectId: number;
}

export function DocumentList({ projectId }: DocumentListProps) {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingDocument, setEditingDocument] = useState<Document | null>(null);
  const [viewingDocument, setViewingDocument] = useState<Document | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ["/api/projects", projectId, "documents"],
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: async (documentId: number) => {
      await apiRequest(`/api/documents/${documentId}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "documents"] });
      toast({
        title: "Success",
        description: "Document deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete document",
        variant: "destructive",
      });
    },
  });

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getFileTypeIcon = (fileType: string) => {
    if (fileType.startsWith("image/")) return "🖼️";
    if (fileType.startsWith("video/")) return "🎥";
    if (fileType.startsWith("audio/")) return "🎵";
    if (fileType.includes("pdf")) return "📄";
    if (fileType.includes("word")) return "📝";
    if (fileType.includes("excel") || fileType.includes("spreadsheet")) return "📊";
    if (fileType.includes("powerpoint") || fileType.includes("presentation")) return "📈";
    return "📎";
  };

  const getFileTypeBadge = (fileType: string) => {
    const type = fileType.split("/")[1]?.toUpperCase() || "FILE";
    const colors: { [key: string]: string } = {
      PDF: "bg-red-100 text-red-800",
      DOC: "bg-blue-100 text-blue-800",
      DOCX: "bg-blue-100 text-blue-800",
      XLS: "bg-green-100 text-green-800",
      XLSX: "bg-green-100 text-green-800",
      PPT: "bg-orange-100 text-orange-800",
      PPTX: "bg-orange-100 text-orange-800",
      JPG: "bg-purple-100 text-purple-800",
      JPEG: "bg-purple-100 text-purple-800",
      PNG: "bg-purple-100 text-purple-800",
      MP4: "bg-pink-100 text-pink-800",
      AVI: "bg-pink-100 text-pink-800",
      MP3: "bg-yellow-100 text-yellow-800",
      WAV: "bg-yellow-100 text-yellow-800",
    };
    
    return colors[type] || "bg-gray-100 text-gray-800";
  };

  const handleDownload = (document: Document) => {
    // In a real implementation, this would download from cloud storage
    toast({
      title: "Download",
      description: `Downloading ${document.title}...`,
    });
  };

  const handleDelete = (documentId: number) => {
    if (confirm("Are you sure you want to delete this document?")) {
      deleteDocumentMutation.mutate(documentId);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-purple-800">Project Documents</h3>
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            Upload Document
          </Button>
        </div>
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-purple-800">Project Documents</h3>
        <Button
          onClick={() => setShowCreateDialog(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Upload Document
        </Button>
      </div>

      {documents.length === 0 ? (
        <Card className="border-dashed border-2 border-gray-300">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <FileText className="h-12 w-12 text-gray-400 mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">No documents yet</h4>
            <p className="text-gray-500 mb-6 max-w-sm">
              Upload documents, videos, or any files to share with stakeholders during the Cascade phase.
            </p>
            <Button
              onClick={() => setShowCreateDialog(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Upload First Document
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {documents.map((document: Document) => (
            <Card key={document.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setViewingDocument(document)}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div
                      className="text-2xl mt-1 hover:scale-110 transition-transform"
                      title={`Click to ${document.fileType.startsWith('video/') ? 'play' : 'view'} file`}
                    >
                      {getFileTypeIcon(document.fileType)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base font-medium text-gray-900 truncate">
                        {document.title}
                      </CardTitle>
                      {document.description && (
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                          {document.description}
                        </p>
                      )}
                      <p className="text-xs text-blue-600 mt-1 font-medium">
                        {document.fileType.startsWith('video/') ? '▶ Click to play' : 
                         document.fileType.startsWith('image/') ? '👁 Click to view' : 
                         document.fileType.startsWith('audio/') ? '🔊 Click to play' :
                         '📄 Click to open'}
                      </p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleDownload(document); }}>
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setEditingDocument(document); }}>
                        <Edit3 className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={(e) => { e.stopPropagation(); handleDelete(document.id); }}
                        className="text-red-600"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center">
                      <HardDrive className="h-4 w-4 mr-1" />
                      {formatFileSize(document.fileSize)}
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(document.createdAt).toLocaleDateString()}
                    </div>
                    <div className="flex items-center">
                      <User className="h-4 w-4 mr-1" />
                      Uploaded by you
                    </div>
                  </div>
                  <Badge 
                    variant="secondary" 
                    className={getFileTypeBadge(document.fileType)}
                  >
                    {document.fileType.split("/")[1]?.toUpperCase() || "FILE"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <CreateDocumentDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        projectId={projectId}
      />

      <EditDocumentDialog
        open={!!editingDocument}
        onOpenChange={(open) => !open && setEditingDocument(null)}
        document={editingDocument}
        projectId={projectId}
      />

      <FileViewerDialog
        open={!!viewingDocument}
        onOpenChange={(open) => !open && setViewingDocument(null)}
        document={viewingDocument}
      />
    </div>
  );
}