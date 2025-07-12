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
              <div className="text-sm font-medium text-gray-700">File Information</div>
              <div className="text-sm text-gray-600">
                <div>File: {document.fileName}</div>
                <div>Type: {document.fileType}</div>
                <div>Size: {document.fileSize ? `${(document.fileSize / 1024).toFixed(1)} KB` : 'Unknown'}</div>
              </div>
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