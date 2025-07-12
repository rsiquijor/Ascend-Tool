import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertDocumentSchema } from "@shared/schema";
import { z } from "zod";
import { Eye, EyeOff, ExternalLink } from "lucide-react";
import type { Document } from "@shared/schema";

// Schema for editing - exclude file-related fields since we're only editing metadata
const editFormSchema = insertDocumentSchema.pick({
  title: true,
  description: true,
});

type EditFormData = z.infer<typeof editFormSchema>;

interface EditDocumentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  document: Document | null;
  projectId: number;
}

export function EditDocumentDialog({
  open,
  onOpenChange,
  document,
  projectId,
}: EditDocumentDialogProps) {
  const [showPreview, setShowPreview] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<EditFormData>({
    resolver: zodResolver(editFormSchema),
    defaultValues: {
      title: document?.title || "",
      description: document?.description || "",
    },
    values: {
      title: document?.title || "",
      description: document?.description || "",
    },
  });

  const updateDocumentMutation = useMutation({
    mutationFn: async (data: EditFormData) => {
      if (!document) throw new Error("No document to update");
      
      return await apiRequest(`/api/documents/${document.id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "documents"] });
      toast({
        title: "Success",
        description: "Document updated successfully",
      });
      onOpenChange(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update document",
        variant: "destructive",
      });
      console.error("Document update error:", error);
    },
  });

  const onSubmit = (data: EditFormData) => {
    updateDocumentMutation.mutate(data);
  };

  const renderFilePreview = () => {
    if (!document || !showPreview) return null;

    const fileType = document.fileType.toLowerCase();
    
    // For images
    if (fileType.startsWith('image/')) {
      return (
        <div className="mt-4 border rounded-lg overflow-hidden">
          <img
            src={document.filePath}
            alt={document.fileName}
            className="w-full max-h-96 object-contain bg-gray-50"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              target.nextElementSibling!.textContent = 'Image preview not available';
            }}
          />
          <div className="hidden p-4 text-center text-gray-500 text-sm">
            Image preview not available
          </div>
        </div>
      );
    }

    // For PDFs
    if (fileType.includes('pdf')) {
      return (
        <div className="mt-4 border rounded-lg">
          <iframe
            src={document.filePath}
            title={document.fileName}
            className="w-full h-96 rounded-lg"
            onError={() => {
              console.log('PDF preview failed');
            }}
          />
          <div className="p-2 text-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(document.filePath, '_blank')}
              className="text-xs"
            >
              <ExternalLink className="h-3 w-3 mr-1" />
              Open in new tab
            </Button>
          </div>
        </div>
      );
    }

    // For videos
    if (fileType.startsWith('video/')) {
      return (
        <div className="mt-4 border rounded-lg overflow-hidden">
          <video
            controls
            className="w-full max-h-96"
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
        <div className="mt-4 border rounded-lg p-4">
          <audio controls className="w-full">
            <source src={document.filePath} type={document.fileType} />
            Your browser does not support the audio tag.
          </audio>
        </div>
      );
    }

    // For text files
    if (fileType.includes('text/') || fileType.includes('json') || fileType.includes('xml')) {
      return (
        <div className="mt-4 border rounded-lg p-4 bg-gray-50 max-h-96 overflow-auto">
          <pre className="text-sm font-mono whitespace-pre-wrap">
            {/* Note: In a real implementation, you'd fetch the file content */}
            File content preview not available in demo mode.
            Click the external link button to view the full file.
          </pre>
          <div className="mt-2 text-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(document.filePath, '_blank')}
              className="text-xs"
            >
              <ExternalLink className="h-3 w-3 mr-1" />
              Open file
            </Button>
          </div>
        </div>
      );
    }

    // For other file types
    return (
      <div className="mt-4 border rounded-lg p-6 text-center bg-gray-50">
        <div className="text-gray-500 mb-3">
          <span className="text-4xl">📎</span>
        </div>
        <p className="text-sm text-gray-600 mb-3">
          Preview not available for this file type
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => window.open(document.filePath, '_blank')}
          className="text-xs"
        >
          <ExternalLink className="h-3 w-3 mr-1" />
          Open file
        </Button>
      </div>
    );
  };

  if (!document) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-purple-800">Edit Document</DialogTitle>
          <DialogDescription>
            Update the document title and description. The file itself cannot be changed.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Document Info Display */}
            <div className="space-y-2 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium text-gray-700">File Information</div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowPreview(!showPreview)}
                  className="text-xs"
                >
                  {showPreview ? (
                    <>
                      <EyeOff className="h-3 w-3 mr-1" />
                      Hide Preview
                    </>
                  ) : (
                    <>
                      <Eye className="h-3 w-3 mr-1" />
                      Show Preview
                    </>
                  )}
                </Button>
              </div>
              <div className="text-sm text-gray-600">
                <div>File: {document.fileName}</div>
                <div>Type: {document.fileType}</div>
                <div>Size: {document.fileSize ? `${(document.fileSize / 1024).toFixed(1)} KB` : 'Unknown'}</div>
              </div>
              {renderFilePreview()}
            </div>

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter document title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter document description (optional)"
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={updateDocumentMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={updateDocumentMutation.isPending}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                {updateDocumentMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}