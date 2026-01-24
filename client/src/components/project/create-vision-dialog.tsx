import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus } from "lucide-react";
import { insertMasterVisionSchema, type MasterVision } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// Create form schema from the insert schema
const formSchema = insertMasterVisionSchema.extend({
  projectId: z.number().optional(),
  priority: z.number().optional().default(1),
}).omit({ 
  createdBy: true // This will be added server-side
});

interface CreateVisionDialogProps {
  projectId?: number;
  trigger?: React.ReactNode;
  editingVision?: MasterVision;
  onClose?: () => void;
  isOpen?: boolean;
}

export function CreateVisionDialog({ projectId, trigger, editingVision, onClose, isOpen }: CreateVisionDialogProps) {
  const [open, setOpen] = useState(isOpen || false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEditing = !!editingVision;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      projectId,
      title: editingVision?.title || "",
      visionStatement: editingVision?.visionStatement || "",
      description: editingVision?.description || "",
      status: editingVision?.status || "draft",
      priority: editingVision?.priority || 1,
    },
  });

  // Update open state when isOpen prop changes
  useEffect(() => {
    if (isOpen !== undefined) {
      setOpen(isOpen);
    }
  }, [isOpen]);

  // Reset form when editing vision changes
  useEffect(() => {
    if (editingVision) {
      form.reset({
        projectId,
        title: editingVision.title,
        visionStatement: editingVision.visionStatement,
        description: editingVision.description || "",
        status: editingVision.status,
        priority: editingVision.priority ?? 1,
      });
    }
  }, [editingVision, form, projectId]);

  const createVisionMutation = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      if (isEditing && editingVision) {
        return apiRequest(`/api/master-visions/${editingVision.id}`, {
          method: "PATCH",
          body: JSON.stringify(data),
        });
      } else {
        // Always use the prop projectId, or create a project first if none exists
        let targetProjectId = projectId;
        if (!targetProjectId) {
          const projectRes = await apiRequest("/api/projects", {
            method: "POST",
            body: JSON.stringify({ name: "My Project" }),
          });
          const newProject = await projectRes.json() as { id: number };
          targetProjectId = newProject.id;
        }
        
        // Explicitly build the payload with projectId
        const payload = {
          title: data.title,
          description: data.description,
          visionStatement: data.visionStatement,
          status: data.status,
          priority: data.priority,
          projectId: targetProjectId,
        };
        
        return apiRequest("/api/master-visions", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects'] });
      if (projectId) {
        queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/master-visions`] });
      }
      toast({
        title: "Success",
        description: isEditing ? "Master Vision updated successfully" : "Master Vision created successfully",
      });
      const closeDialog = () => {
        setOpen(false);
        if (onClose) onClose();
        form.reset();
      };
      closeDialog();
    },
    onError: (error) => {
      console.error("Master Vision mutation error:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : `Failed to ${isEditing ? 'update' : 'create'} Master Vision`,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    console.log("Form submitted with data:", data);
    console.log("Form errors:", form.formState.errors);
    console.log("Form valid:", form.formState.isValid);
    console.log("Mutation pending:", createVisionMutation.isPending);
    createVisionMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Master Vision' : 'Create New Master Vision'}</DialogTitle>
          <DialogDescription>
            {isEditing 
              ? 'Update your vision statement to better align with your transformation goals.'
              : 'Define a compelling vision statement that will guide your digital transformation journey.'
            }
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit, (errors) => {
            console.log("Form validation errors:", errors);
          })} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Vision Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter a compelling vision title..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="visionStatement"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Vision Statement</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe the aspirational future state this vision represents..."
                      className="min-h-[100px]"
                      {...field} 
                    />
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
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Additional context, background, or supporting details..."
                      className="min-h-[80px]"
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Priority</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      min="1" 
                      max="10" 
                      placeholder="1-10 (1 = highest priority)"
                      value={field.value || 1}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-3">
              <Button type="button" variant="outline" onClick={() => {
                setOpen(false);
                if (onClose) onClose();
              }}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={createVisionMutation.isPending}
                onClick={() => console.log("Save button clicked")}
              >
                {createVisionMutation.isPending 
                  ? "Saving..." 
                  : "Save"
                }
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}