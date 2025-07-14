import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { insertVisionGoalSchema, type VisionGoal } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { z } from "zod";

const visionGoalFormSchema = insertVisionGoalSchema.extend({
  dueDate: z.date().optional(),
  parentGoalId: z.number().optional(),
}).omit({ createdBy: true }).refine((data) => {
  // Enforce hierarchy: Objectives must have parent Goals, Metrics must have parent Objectives, Projects must have parent Objectives
  if (data.type === 'objective' && !data.parentGoalId) {
    return false;
  }
  if (data.type === 'metric' && !data.parentGoalId) {
    return false;
  }
  if (data.type === 'project' && !data.parentGoalId) {
    return false;
  }
  return true;
}, {
  message: "Parent selection is required for objectives, metrics, and projects",
  path: ["parentGoalId"],
});

type VisionGoalFormData = z.infer<typeof visionGoalFormSchema>;

interface CreateVisionGoalDialogProps {
  masterVisionId: number;
  trigger?: React.ReactNode;
  editingGoal?: VisionGoal;
  onClose?: () => void;
  defaultType?: "goal" | "objective" | "metric" | "project";
}

export function CreateVisionGoalDialog({ masterVisionId, trigger, editingGoal, onClose, defaultType = "goal" }: CreateVisionGoalDialogProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Handle opening dialog when editing
  useEffect(() => {
    if (editingGoal) {
      setOpen(true);
    }
  }, [editingGoal]);

  // Fetch master vision data
  const { data: masterVision } = useQuery({
    queryKey: ['/api/master-visions', masterVisionId],
    enabled: !!masterVisionId,
  });

  // Fetch parent records for dropdown 
  const { data: goalRecords } = useQuery({
    queryKey: ['/api/master-visions', masterVisionId, 'goals'],
    enabled: (defaultType === 'objective' || defaultType === 'metric' || defaultType === 'project') || !!editingGoal,
  });

  const form = useForm<VisionGoalFormData>({
    resolver: zodResolver(visionGoalFormSchema),
    defaultValues: editingGoal ? {
      masterVisionId: editingGoal.masterVisionId,
      title: editingGoal.title,
      description: editingGoal.description || "",
      type: editingGoal.type,
      priority: editingGoal.priority,
      status: editingGoal.status,
      dueDate: editingGoal.dueDate ? (
        !isNaN(new Date(editingGoal.dueDate).getTime()) ? new Date(editingGoal.dueDate) : undefined
      ) : undefined,
      parentGoalId: editingGoal.parentGoalId || undefined,
    } : {
      masterVisionId,
      title: "",
      description: "",
      type: defaultType,
      priority: 1,
      status: "draft",
      dueDate: undefined,
      parentGoalId: undefined,
    },
  });

  const createVisionGoalMutation = useMutation({
    mutationFn: async (data: VisionGoalFormData) => {
      const payload = {
        ...data,
        dueDate: data.dueDate ? data.dueDate.toISOString() : null,
      };
      if (editingGoal) {
        return await apiRequest(`/api/vision-goals/${editingGoal.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        return await apiRequest(`/api/vision-goals`, {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: editingGoal ? "Vision goal updated successfully" : "Vision goal created successfully",
      });
      queryClient.invalidateQueries({ 
        queryKey: ['/api/master-visions', masterVisionId, 'goals'] 
      });
      setOpen(false);
      if (onClose) onClose();
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: editingGoal ? "Failed to update vision goal" : "Failed to create vision goal",
        variant: "destructive",
      });
      console.error("Error with vision goal:", error);
    },
  });

  const onSubmit = (data: VisionGoalFormData) => {
    createVisionGoalMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && (
        <DialogTrigger asChild>
          {trigger}
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {editingGoal 
              ? `Edit ${editingGoal.type === 'goal' ? 'Goal' : editingGoal.type === 'objective' ? 'Objective' : editingGoal.type === 'project' ? 'Project' : 'Success Metric'}`
              : `Add ${defaultType === 'goal' ? 'Goal' : defaultType === 'objective' ? 'Objective' : defaultType === 'project' ? 'Project' : 'Success Metric'}`
            }
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {editingGoal 
                      ? `${editingGoal.type === 'goal' ? 'Goal' : editingGoal.type === 'objective' ? 'Objective' : editingGoal.type === 'project' ? 'Project' : 'Success Metric'} Title`
                      : `${defaultType === 'goal' ? 'Goal' : defaultType === 'objective' ? 'Objective' : defaultType === 'project' ? 'Project' : 'Success Metric'} Title`
                    }
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder={`Enter ${editingGoal?.type || defaultType} title`} 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Parent Vision Display Box */}
            <div className="bg-purple-50 dark:bg-purple-900/30 p-3 rounded-lg border border-purple-200 dark:border-purple-700">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-purple-900 dark:text-purple-100">Parent Vision</h4>
                  <p className="text-xs text-purple-700 dark:text-purple-300 mt-1">
                    {masterVision?.title || 'Loading...'}
                  </p>
                  {masterVision?.visionStatement && (
                    <p className="text-xs text-purple-600 dark:text-purple-400 mt-1 italic">
                      "{masterVision.visionStatement}"
                    </p>
                  )}
                </div>
                <div className="px-2 py-1 bg-purple-100 dark:bg-purple-800 rounded text-xs text-purple-800 dark:text-purple-200">
                  Master Vision
                </div>
              </div>
            </div>

            {/* Parent Selection - enforce proper hierarchy */}
            {/* Objectives link to Goals, Metrics link to Objectives */}
            {(defaultType === 'objective' || (editingGoal && editingGoal.type === 'objective')) && (
              <FormField
                control={form.control}
                name="parentGoalId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Parent Goal</FormLabel>
                    <Select onValueChange={(value) => field.onChange(parseInt(value))} value={field.value?.toString()}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a parent goal" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {goalRecords?.filter(goal => goal.type === 'goal').map((goal) => (
                          <SelectItem key={goal.id} value={goal.id.toString()}>
                            {goal.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Success Metrics must link to Objectives */}
            {(defaultType === 'metric' || (editingGoal && editingGoal.type === 'metric')) && (
              <FormField
                control={form.control}
                name="parentGoalId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Parent Objective</FormLabel>
                    <Select onValueChange={(value) => field.onChange(parseInt(value))} value={field.value?.toString()}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a parent objective" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {goalRecords?.filter(goal => goal.type === 'objective').map((objective) => (
                          <SelectItem key={objective.id} value={objective.id.toString()}>
                            {objective.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Projects must link to Objectives */}
            {(defaultType === 'project' || (editingGoal && editingGoal.type === 'project')) && (
              <FormField
                control={form.control}
                name="parentGoalId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Parent Objective</FormLabel>
                    <Select onValueChange={(value) => field.onChange(parseInt(value))} value={field.value?.toString()}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a parent objective" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {goalRecords?.filter(goal => goal.type === 'objective').map((objective) => (
                          <SelectItem key={objective.id} value={objective.id.toString()}>
                            {objective.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe the goal in detail"
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="goal">Goal</SelectItem>
                        <SelectItem value="objective">Objective</SelectItem>
                        <SelectItem value="metric">Success Metric</SelectItem>
                        <SelectItem value="project">Project</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priority (1-10)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        min="1" 
                        max="10" 
                        placeholder="1-10"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="dueDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Due Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date < new Date() || date < new Date("1900-01-01")
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setOpen(false);
                  if (onClose) onClose();
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createVisionGoalMutation.isPending}
              >
                {createVisionGoalMutation.isPending 
                  ? "Saving..." 
                  : `Save ${editingGoal?.type === 'goal' ? 'Goal' : editingGoal?.type === 'objective' ? 'Objective' : editingGoal?.type === 'project' ? 'Project' : editingGoal?.type === 'metric' ? 'Success Metric' : defaultType === 'goal' ? 'Goal' : defaultType === 'objective' ? 'Objective' : defaultType === 'project' ? 'Project' : 'Success Metric'}`
                }
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}