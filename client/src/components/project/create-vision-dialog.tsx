import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Plus, 
  Target, 
  Users, 
  Zap, 
  CheckCircle2, 
  Navigation, 
  Trophy,
  Lightbulb,
  Calendar,
  DollarSign
} from "lucide-react";

const createVisionSchema = z.object({
  name: z.string().min(1, "Vision name is required").max(100, "Name must be less than 100 characters"),
  description: z.string().min(10, "Description must be at least 10 characters").max(500, "Description must be less than 500 characters"),
  objective: z.string().min(10, "Business objective is required").max(300, "Objective must be less than 300 characters"),
  targetTimeline: z.string().min(1, "Timeline is required"),
  expectedROI: z.string().min(1, "Expected ROI is required"),
  keyStakeholders: z.string().min(5, "Key stakeholders are required").max(200, "Stakeholders must be less than 200 characters"),
});

type CreateVisionForm = z.infer<typeof createVisionSchema>;

interface CreateVisionDialogProps {
  children: React.ReactNode;
}

const ascendPhases = [
  {
    name: "Assess",
    icon: CheckCircle2,
    color: "text-blue-600",
    description: "Digital maturity evaluation",
    outputs: ["Digital Maturity Index", "Gap Analysis", "Baseline Assessment"]
  },
  {
    name: "Strategize",
    icon: Target,
    color: "text-green-600",
    description: "Evolution roadmap creation",
    outputs: ["Interactive Roadmap", "Strategic Priorities", "Investment Plan"]
  },
  {
    name: "Cascade",
    icon: Users,
    color: "text-purple-600",
    description: "Stakeholder communication",
    outputs: ["Communication Plan", "Change Management", "Stakeholder Alignment"]
  },
  {
    name: "Execute",
    icon: Zap,
    color: "text-orange-600",
    description: "Project implementation",
    outputs: ["Project Charter", "Solution Design", "Implementation Plan"]
  },
  {
    name: "Navigate",
    icon: Navigation,
    color: "text-red-600",
    description: "Constraint tracking",
    outputs: ["Issue Tracker", "Risk Registry", "Constraint Resolution"]
  },
  {
    name: "Deliver",
    icon: Trophy,
    color: "text-yellow-600",
    description: "Value measurement",
    outputs: ["Value Dashboard", "ROI Metrics", "Success Validation"]
  }
];

export function CreateVisionDialog({ children }: CreateVisionDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<CreateVisionForm>({
    resolver: zodResolver(createVisionSchema),
    defaultValues: {
      name: "",
      description: "",
      objective: "",
      targetTimeline: "",
      expectedROI: "",
      keyStakeholders: "",
    },
  });

  const createVisionMutation = useMutation({
    mutationFn: async (data: CreateVisionForm) => {
      // Send only the essential fields that are required
      const projectData = {
        name: data.name,
        description: data.description,
        objective: data.objective,
      };

      console.log("Sending project data:", projectData);

      const response = await apiRequest("POST", "/api/projects", projectData);
      const newProject = await response.json();

      return newProject;
    },
    onSuccess: (newProject) => {
      console.log("Project created successfully:", newProject);
      toast({
        title: "Vision Created Successfully",
        description: `"${newProject?.name || 'Your vision'}" has been created and is ready for the ASCEND journey.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      setIsOpen(false);
      form.reset();
    },
    onError: (error) => {
      console.error("Create vision error:", error);
      toast({
        title: "Error Creating Vision",
        description: error.message || "Failed to create vision. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CreateVisionForm) => {
    createVisionMutation.mutate(data);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center text-2xl">
            <Lightbulb className="h-6 w-6 mr-2 text-yellow-500" />
            Create New Vision
          </DialogTitle>
          <DialogDescription>
            Launch your digital transformation journey with a comprehensive vision that guides you through all 6 ASCEND phases.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* ASCEND Framework Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">ASCEND Framework Overview</CardTitle>
              <CardDescription>
                Your vision will be structured around these 6 phases for systematic digital transformation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {ascendPhases.map((phase, index) => {
                  const Icon = phase.icon;
                  return (
                    <div key={phase.name} className="border rounded-lg p-3">
                      <div className="flex items-center mb-2">
                        <Icon className={`h-4 w-4 mr-2 ${phase.color}`} />
                        <span className="font-medium text-sm">{index + 1}. {phase.name}</span>
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-300 mb-2">{phase.description}</p>
                      <div className="space-y-1">
                        {phase.outputs.map((output) => (
                          <Badge key={output} variant="secondary" className="text-xs mr-1 mb-1">
                            {output}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Separator />

          {/* Vision Creation Form */}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Vision Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Customer Experience Digital Evolution" {...field} />
                      </FormControl>
                      <FormDescription>
                        A compelling name that captures your transformation vision
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="targetTimeline"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        Target Timeline
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 12 months, Q2 2025" {...field} />
                      </FormControl>
                      <FormDescription>
                        Expected duration for complete transformation
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vision Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe your digital transformation vision, including current challenges and desired future state..."
                        className="min-h-[100px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      Provide a comprehensive overview of your transformation goals
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="objective"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Objective</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="e.g., Increase customer satisfaction by 30%, reduce operational costs by 25%, improve time-to-market by 40%..."
                        className="min-h-[80px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      Specific, measurable business outcomes you want to achieve
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="expectedROI"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center">
                        <DollarSign className="h-4 w-4 mr-1" />
                        Expected ROI
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 200% ROI in 18 months, $2M cost savings" {...field} />
                      </FormControl>
                      <FormDescription>
                        Anticipated return on investment
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="keyStakeholders"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        Key Stakeholders
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., CEO, CTO, Operations Team, Customers" {...field} />
                      </FormControl>
                      <FormDescription>
                        Primary stakeholders involved in transformation
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createVisionMutation.isPending}
                  className="bg-primary text-white hover:bg-blue-700"
                >
                  {createVisionMutation.isPending ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Creating Vision...
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4 mr-2" />
                      Create Vision
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}