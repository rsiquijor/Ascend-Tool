import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Target, Plus, Calendar, DollarSign, Users, TrendingUp, Eye, Edit, Trash2 } from "lucide-react";
import RoadmapBuilder from "@/components/roadmap/roadmap-builder";
import { CreateVisionDialog } from "@/components/project/create-vision-dialog";
import { CreateVisionGoalDialog } from "@/components/project/create-vision-goal-dialog";
import { HierarchyDiagram } from "@/components/project/hierarchy-diagram";
import type { MasterVision, VisionGoal } from "@shared/schema";

export default function Strategize() {
  const [activeSection, setActiveSection] = useState<"overview" | "roadmap" | "goals">("overview");
  const [editingVision, setEditingVision] = useState<MasterVision | null>(null);
  const [editingGoal, setEditingGoal] = useState<VisionGoal | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  // For demo purposes, using project ID 2. In real app, this would come from route params
  const projectId = 2;

  const { data: masterVisions, isLoading: isLoadingVisions, error: visionsError } = useQuery<MasterVision[]>({
    queryKey: [`/api/projects/${projectId}/master-visions`],
    enabled: !!projectId,
  });

  // Get vision goals for each master vision
  const { data: visionGoals, isLoading: isLoadingGoals } = useQuery<VisionGoal[]>({
    queryKey: [`/api/master-visions/${masterVisions?.[0]?.id}/goals`],
    enabled: !!masterVisions?.[0]?.id,
  });

  // Debug logging
  console.log("Master Visions Debug:", { 
    masterVisions, 
    isLoadingVisions, 
    visionsError, 
    projectId,
    queryUrl: `/api/projects/${projectId}/master-visions`
  });

  // Delete Master Vision mutation
  const deleteMasterVisionMutation = useMutation({
    mutationFn: async (visionId: number) => {
      await apiRequest(`/api/master-visions/${visionId}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/master-visions`] });
      toast({
        title: "Success",
        description: "Master Vision deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete Master Vision",
        variant: "destructive",
      });
    },
  });

  const handleDeleteVision = (vision: MasterVision) => {
    if (confirm(`Are you sure you want to delete "${vision.title}"? This action cannot be undone.`)) {
      deleteMasterVisionMutation.mutate(vision.id);
    }
  };

  // Delete Vision Goal mutation
  const deleteVisionGoalMutation = useMutation({
    mutationFn: async (goalId: number) => {
      await apiRequest(`/api/vision-goals/${goalId}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      // Invalidate all related queries to refresh the hierarchy diagram and lists
      queryClient.invalidateQueries({ queryKey: ["/api/master-visions", masterVisions?.[0]?.id, "goals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/master-visions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({
        title: "Success",
        description: "Goal deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete goal",
        variant: "destructive",
      });
    },
  });

  const handleDeleteGoal = (goal: VisionGoal) => {
    if (confirm(`Are you sure you want to delete "${goal.title}"? This action cannot be undone.`)) {
      deleteVisionGoalMutation.mutate(goal.id);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center justify-center w-12 h-12 bg-secondary text-white rounded-lg">
          <Target className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Strategize Phase</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Develop your digital evolution roadmap with clear vision and objectives
          </p>
        </div>
      </div>
      {/* Progress Indicator */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Phase Progress</h2>
            <span className="text-sm text-gray-500">Step 2 of 6</span>
          </div>
          <Progress value={33.33} className="mb-2" />
          <div className="flex justify-between text-xs text-gray-500">
            <span>Assess</span>
            <span className="font-semibold text-secondary">Strategize</span>
            <span>Cascade</span>
            <span>Execute</span>
            <span>Navigate</span>
            <span>Deliver</span>
          </div>
        </CardContent>
      </Card>
      {/* Navigation */}
      <div className="flex space-x-4">
        <Button
          variant={activeSection === "overview" ? "default" : "outline"}
          onClick={() => setActiveSection("overview")}
        >
          Overview
        </Button>
        <Button
          variant={activeSection === "goals" ? "default" : "outline"}
          onClick={() => setActiveSection("goals")}
        >
          Goals & Objectives
        </Button>
        <Button
          variant={activeSection === "roadmap" ? "default" : "outline"}
          onClick={() => setActiveSection("roadmap")}
        >Roadmap Viewer</Button>
      </div>
      {/* Overview Section */}
      {activeSection === "overview" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="h-5 w-5 mr-2" />
                Digital Evolution Strategy
              </CardTitle>
              <CardDescription>
                Create your organization's digital transformation roadmap
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Vision & Goals</h3>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-secondary text-white rounded-full text-sm font-semibold">
                        1
                      </div>
                      <div>
                        <h4 className="font-semibold">Define Vision</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          Establish clear digital transformation vision
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-secondary text-white rounded-full text-sm font-semibold">
                        2
                      </div>
                      <div>
                        <h4 className="font-semibold">Set Goals</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          Create measurable transformation goals
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-secondary text-white rounded-full text-sm font-semibold">
                        3
                      </div>
                      <div>
                        <h4 className="font-semibold">Rank Objectives</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          Force-rank objectives by priority
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Interactive Roadmap</h3>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-secondary text-white rounded-full text-sm font-semibold">
                        4
                      </div>
                      <div>
                        <h4 className="font-semibold">Timeline Planning</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          Create visual timeline with milestones
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-secondary text-white rounded-full text-sm font-semibold">
                        5
                      </div>
                      <div>
                        <h4 className="font-semibold">Resource Allocation</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          Assign resources and dependencies
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="flex items-center justify-center w-8 h-8 bg-secondary text-white rounded-full text-sm font-semibold">
                        6
                      </div>
                      <div>
                        <h4 className="font-semibold">Track Progress</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          Monitor roadmap execution
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Master Vision Section */}
          <Card className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 border-purple-200 dark:border-purple-700">
            <CardHeader>
              <CardTitle className="flex items-center text-xl">
                <Eye className="h-6 w-6 mr-2 text-purple-600" />
                Master Vision
              </CardTitle>
              <CardDescription className="text-purple-700 dark:text-purple-300">
                Define your organization's transformational vision and strategic direction
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-purple-200 dark:border-purple-700">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-gray-900 dark:text-white">Vision Statement</h4>
                    <CreateVisionDialog 
                      projectId={projectId}
                      trigger={
                        <Button size="sm" variant="outline" className="border-purple-300 text-purple-700 hover:bg-purple-50 dark:border-purple-600 dark:text-purple-300 dark:hover:bg-purple-900/30">
                          <Plus className="w-3 h-3 mr-1" />
                          New Vision
                        </Button>
                      }
                    />
                    
                    {/* Edit Vision Dialog */}
                    {editingVision && (
                      <CreateVisionDialog 
                        projectId={projectId} 
                        editingVision={editingVision}
                        onClose={() => setEditingVision(null)}
                        isOpen={true}
                      />
                    )}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                    Craft compelling visions that align your digital transformation with business objectives
                  </p>
                  
                  {isLoadingVisions ? (
                    <div className="space-y-2">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
                    </div>
                  ) : masterVisions && masterVisions.length > 0 ? (
                    <div className="space-y-3">
                      {masterVisions.map((vision) => (
                        <div key={vision.id} className="bg-purple-50 dark:bg-purple-900/30 p-3 rounded-lg border border-purple-200 dark:border-purple-700">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h5 className="font-medium text-purple-900 dark:text-purple-100 mb-1">{vision.title}</h5>
                              <p className="text-base font-bold text-purple-700 dark:text-purple-300 mb-2">{vision.visionStatement}</p>
                              <div className="flex items-center space-x-2">
                                <Badge variant="secondary" className="text-xs">
                                  Master Vision
                                </Badge>
                              </div>
                            </div>
                            <div className="flex items-center space-x-1 ml-2">
                              <Button 
                                size="sm" 
                                variant="ghost" 
                                className="h-6 w-6 p-0 text-purple-600 hover:text-purple-700"
                                onClick={() => setEditingVision(vision)}
                              >
                                <Edit className="w-3 h-3" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="ghost" 
                                className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                                onClick={() => handleDeleteVision(vision)}
                                disabled={deleteMasterVisionMutation.isPending}
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                      <Eye className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No visions created yet</p>
                    </div>
                  )}
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-purple-200 dark:border-purple-700">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium text-gray-900 dark:text-white">Goals</h5>
                      {masterVisions && masterVisions.length > 0 && (
                        <CreateVisionGoalDialog 
                          masterVisionId={masterVisions[0].id}
                          trigger={
                            <Button size="sm" variant="ghost" className="text-purple-600 hover:text-purple-700 dark:text-purple-400 p-0 h-auto">
                              + Add Goal
                            </Button>
                          }
                        />
                      )}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mb-3">
                      Core focus areas driving transformation
                    </p>

                    {/* Display existing goals */}
                    {isLoadingGoals ? (
                      <div className="space-y-2">
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
                      </div>
                    ) : visionGoals && visionGoals.filter(goal => goal.type === 'goal').length > 0 ? (
                      <div className="space-y-2">
                        {visionGoals.filter(goal => goal.type === 'goal').map((goal) => (
                          <div key={goal.id} className="bg-purple-50 dark:bg-purple-900/30 p-2 rounded border border-purple-200 dark:border-purple-700">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setEditingGoal(goal)}>
                                <h6 className="text-sm font-medium text-gray-900 dark:text-white truncate hover:text-purple-700 dark:hover:text-purple-200 transition-colors">
                                  {goal.title}
                                </h6>
                                {goal.description && (
                                  <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
                                    {goal.description}
                                  </p>
                                )}
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="outline" className="text-xs">
                                    Priority: {goal.priority}
                                  </Badge>
                                  <Badge variant="secondary" className="text-xs">
                                    {goal.status}
                                  </Badge>
                                </div>
                              </div>
                              <div className="flex items-center space-x-1 ml-2">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                  onClick={() => setEditingGoal(goal)}
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0 text-red-400 hover:text-red-600 dark:hover:text-red-300"
                                  onClick={() => handleDeleteGoal(goal)}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : masterVisions && masterVisions.length > 0 ? (
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                        No goals created yet
                      </p>
                    ) : (
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                        Create a Master Vision first
                      </p>
                    )}
                  </div>
                  
                  {/* Edit Vision Goal Dialog */}
                  {editingGoal && (
                    <CreateVisionGoalDialog 
                      masterVisionId={editingGoal.masterVisionId}
                      editingGoal={editingGoal}
                      onClose={() => setEditingGoal(null)}
                    />
                  )}
                  
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-purple-200 dark:border-purple-700">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium text-gray-900 dark:text-white">Objectives</h5>
                      {masterVisions && masterVisions.length > 0 && (
                        <CreateVisionGoalDialog 
                          masterVisionId={masterVisions[0].id} 
                          defaultType="objective"
                          trigger={
                            <Button size="sm" variant="ghost" className="text-purple-600 hover:text-purple-700 dark:text-purple-400 p-0 h-auto">
                              + Add Objective
                            </Button>
                          }
                        />
                      )}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mb-3">
                      Specific measurable outcomes
                    </p>

                    {/* Display existing objectives */}
                    {isLoadingGoals ? (
                      <div className="space-y-2">
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
                      </div>
                    ) : visionGoals && visionGoals.filter(goal => goal.type === 'objective').length > 0 ? (
                      <div className="space-y-2">
                        {visionGoals.filter(goal => goal.type === 'objective').map((objective) => (
                          <div key={objective.id} className="bg-purple-50 dark:bg-purple-900/30 p-2 rounded border border-purple-200 dark:border-purple-700">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0">
                                <h6 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                  {objective.title}
                                </h6>
                                {objective.description && (
                                  <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
                                    {objective.description}
                                  </p>
                                )}
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="outline" className="text-xs">
                                    Priority: {objective.priority}
                                  </Badge>
                                  <Badge variant="secondary" className="text-xs">
                                    {objective.status}
                                  </Badge>
                                </div>
                              </div>
                              <div className="flex items-center space-x-1 ml-2">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                  onClick={() => setEditingGoal(objective)}
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0 text-red-400 hover:text-red-600 dark:hover:text-red-300"
                                  onClick={() => handleDeleteGoal(objective)}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : masterVisions && masterVisions.length > 0 ? (
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                        No objectives created yet
                      </p>
                    ) : (
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                        Create a Master Vision first
                      </p>
                    )}
                  </div>
                  
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-purple-200 dark:border-purple-700">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium text-gray-900 dark:text-white">Success Metrics</h5>
                      {masterVisions && masterVisions.length > 0 && (
                        <CreateVisionGoalDialog 
                          masterVisionId={masterVisions[0].id} 
                          defaultType="metric"
                          trigger={
                            <Button size="sm" variant="ghost" className="text-purple-600 hover:text-purple-700 dark:text-purple-400 p-0 h-auto">
                              + Define Success Metrics
                            </Button>
                          }
                        />
                      )}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mb-3">
                      Key indicators of transformation success
                    </p>

                    {/* Display existing success metrics */}
                    {isLoadingGoals ? (
                      <div className="space-y-2">
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
                      </div>
                    ) : visionGoals && visionGoals.filter(goal => goal.type === 'metric').length > 0 ? (
                      <div className="space-y-2">
                        {visionGoals.filter(goal => goal.type === 'metric').map((metric) => (
                          <div key={metric.id} className="bg-purple-50 dark:bg-purple-900/30 p-2 rounded border border-purple-200 dark:border-purple-700">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0">
                                <h6 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                  {metric.title}
                                </h6>
                                {metric.description && (
                                  <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
                                    {metric.description}
                                  </p>
                                )}
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="outline" className="text-xs">
                                    Priority: {metric.priority}
                                  </Badge>
                                  <Badge variant="secondary" className="text-xs">
                                    {metric.status}
                                  </Badge>
                                </div>
                              </div>
                              <div className="flex items-center space-x-1 ml-2">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                  onClick={() => setEditingGoal(metric)}
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0 text-red-400 hover:text-red-600 dark:hover:text-red-300"
                                  onClick={() => handleDeleteGoal(metric)}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : masterVisions && masterVisions.length > 0 ? (
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                        No success metrics created yet
                      </p>
                    ) : (
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                        Create a Master Vision first
                      </p>
                    )}
                  </div>
                  
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-purple-200 dark:border-purple-700">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium text-gray-900 dark:text-white">Projects</h5>
                      {masterVisions && masterVisions.length > 0 && (
                        <CreateVisionGoalDialog 
                          masterVisionId={masterVisions[0].id} 
                          defaultType="project"
                          trigger={
                            <Button size="sm" variant="ghost" className="text-purple-600 hover:text-purple-700 dark:text-purple-400 p-0 h-auto">
                              + Add Project
                            </Button>
                          }
                        />
                      )}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mb-3">
                      Specific initiatives to achieve objectives
                    </p>

                    {/* Display existing projects */}
                    {isLoadingGoals ? (
                      <div className="space-y-2">
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
                      </div>
                    ) : visionGoals && visionGoals.filter(goal => goal.type === 'project').length > 0 ? (
                      <div className="space-y-2">
                        {visionGoals.filter(goal => goal.type === 'project').map((project) => (
                          <div key={project.id} className="bg-purple-50 dark:bg-purple-900/30 p-2 rounded border border-purple-200 dark:border-purple-700">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0">
                                <h6 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                  {project.title}
                                </h6>
                                {project.description && (
                                  <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
                                    {project.description}
                                  </p>
                                )}
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="outline" className="text-xs">
                                    Priority: {project.priority}
                                  </Badge>
                                  <Badge variant="secondary" className="text-xs">
                                    {project.status}
                                  </Badge>
                                </div>
                              </div>
                              <div className="flex items-center space-x-1 ml-2">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                  onClick={() => setEditingGoal(project)}
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0 text-red-400 hover:text-red-600 dark:hover:text-red-300"
                                  onClick={() => handleDeleteGoal(project)}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : masterVisions && masterVisions.length > 0 ? (
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                        No projects created yet
                      </p>
                    ) : (
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                        Create a Master Vision first
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Calendar className="h-5 w-5 mr-2" />
                  Timeline View
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                  Visualize your transformation timeline with drag-and-drop milestone management
                </p>
                <Button size="sm" className="w-full">
                  Build Timeline
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <DollarSign className="h-5 w-5 mr-2" />
                  Budget Planning
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                  Allocate budgets across initiatives and track spending
                </p>
                <Button size="sm" className="w-full">
                  Set Budget
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Users className="h-5 w-5 mr-2" />
                  Team Assignment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                  Assign team members and define roles for each initiative
                </p>
                <Button size="sm" className="w-full">
                  Manage Teams
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-center">
            <Button 
              size="lg" 
              className="bg-secondary text-white hover:bg-green-700"
              onClick={() => setActiveSection("roadmap")}
            >
              <Plus className="h-4 w-4 mr-2" />
              Build Roadmap
            </Button>
          </div>
        </div>
      )}
      {/* Roadmap Builder Section */}
      {activeSection === "roadmap" && (
        <RoadmapBuilder projectId={projectId} />
      )}
      {/* Goals & Objectives Section */}
      {activeSection === "goals" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-xl">
                <Eye className="h-6 w-6 mr-2" />
                Vision & Strategic Planning
              </CardTitle>
              <CardDescription className="text-purple-700 dark:text-purple-300">
                Define your organization's transformational vision and strategic direction
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-purple-200 dark:border-purple-700">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-gray-900 dark:text-white">Vision Statement</h4>
                    <CreateVisionDialog 
                      projectId={projectId}
                      trigger={
                        <Button size="sm" variant="outline" className="border-purple-300 text-purple-700 hover:bg-purple-50 dark:border-purple-600 dark:text-purple-300 dark:hover:bg-purple-900/30">
                          <Plus className="w-3 h-3 mr-1" />
                          New Vision
                        </Button>
                      }
                    />
                    
                    {/* Edit Vision Dialog */}
                    {editingVision && (
                      <CreateVisionDialog 
                        projectId={projectId} 
                        editingVision={editingVision}
                        onClose={() => setEditingVision(null)}
                        isOpen={true}
                      />
                    )}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                    Craft compelling visions that align your digital transformation with business objectives
                  </p>
                  
                  {isLoadingVisions ? (
                    <div className="space-y-2">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
                    </div>
                  ) : masterVisions && masterVisions.length > 0 ? (
                    <div className="space-y-3">
                      {masterVisions.map((vision) => (
                        <div key={vision.id} className="bg-purple-50 dark:bg-purple-900/30 p-3 rounded-lg border border-purple-200 dark:border-purple-700">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h5 className="font-medium text-purple-900 dark:text-purple-100 mb-1">{vision.title}</h5>
                              <p className="text-base font-bold text-purple-700 dark:text-purple-300 mb-2">{vision.visionStatement}</p>
                              <div className="flex items-center space-x-2">
                                <Badge variant="secondary" className="text-xs">
                                  Master Vision
                                </Badge>
                              </div>
                            </div>
                            <div className="flex items-center space-x-1 ml-2">
                              <Button 
                                size="sm" 
                                variant="ghost" 
                                className="h-6 w-6 p-0 text-purple-600 hover:text-purple-700"
                                onClick={() => setEditingVision(vision)}
                              >
                                <Edit className="w-3 h-3" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="ghost" 
                                className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                                onClick={() => handleDeleteVision(vision)}
                                disabled={deleteMasterVisionMutation.isPending}
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                      <Eye className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No visions created yet</p>
                    </div>
                  )}
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-purple-200 dark:border-purple-700">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium text-gray-900 dark:text-white">Goals</h5>
                      {masterVisions && masterVisions.length > 0 && (
                        <CreateVisionGoalDialog 
                          masterVisionId={masterVisions[0].id}
                          trigger={
                            <Button size="sm" variant="ghost" className="text-purple-600 hover:text-purple-700 dark:text-purple-400 p-0 h-auto">
                              + Add Goal
                            </Button>
                          }
                        />
                      )}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mb-3">
                      Core focus areas driving transformation
                    </p>

                    {/* Display existing goals */}
                    {isLoadingGoals ? (
                      <div className="space-y-2">
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
                      </div>
                    ) : visionGoals && visionGoals.filter(goal => goal.type === 'goal').length > 0 ? (
                      <div className="space-y-2">
                        {visionGoals.filter(goal => goal.type === 'goal').map((goal) => (
                          <div key={goal.id} className="bg-purple-50 dark:bg-purple-900/30 p-2 rounded border border-purple-200 dark:border-purple-700">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setEditingGoal(goal)}>
                                <h6 className="text-sm font-medium text-gray-900 dark:text-white truncate hover:text-purple-700 dark:hover:text-purple-200 transition-colors">
                                  {goal.title}
                                </h6>
                                {goal.description && (
                                  <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
                                    {goal.description}
                                  </p>
                                )}
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="outline" className="text-xs">
                                    Priority: {goal.priority}
                                  </Badge>
                                  <Badge variant="secondary" className="text-xs">
                                    {goal.status}
                                  </Badge>
                                </div>
                              </div>
                              <div className="flex items-center space-x-1 ml-2">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                  onClick={() => setEditingGoal(goal)}
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0 text-red-400 hover:text-red-600 dark:hover:text-red-300"
                                  onClick={() => handleDeleteGoal(goal)}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : masterVisions && masterVisions.length > 0 ? (
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                        No goals created yet
                      </p>
                    ) : (
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                        Create a Master Vision first
                      </p>
                    )}
                  </div>
                  
                  {/* Edit Vision Goal Dialog */}
                  {editingGoal && (
                    <CreateVisionGoalDialog 
                      masterVisionId={editingGoal.masterVisionId}
                      editingGoal={editingGoal}
                      onClose={() => setEditingGoal(null)}
                    />
                  )}
                  
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-purple-200 dark:border-purple-700">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium text-gray-900 dark:text-white">Objectives</h5>
                      {masterVisions && masterVisions.length > 0 && (
                        <CreateVisionGoalDialog 
                          masterVisionId={masterVisions[0].id} 
                          defaultType="objective"
                          trigger={
                            <Button size="sm" variant="ghost" className="text-purple-600 hover:text-purple-700 dark:text-purple-400 p-0 h-auto">
                              + Add Objective
                            </Button>
                          }
                        />
                      )}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mb-3">
                      Specific measurable outcomes
                    </p>

                    {/* Display existing objectives */}
                    {isLoadingGoals ? (
                      <div className="space-y-2">
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
                      </div>
                    ) : visionGoals && visionGoals.filter(goal => goal.type === 'objective').length > 0 ? (
                      <div className="space-y-2">
                        {visionGoals.filter(goal => goal.type === 'objective').map((objective) => (
                          <div key={objective.id} className="bg-purple-50 dark:bg-purple-900/30 p-2 rounded border border-purple-200 dark:border-purple-700">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0">
                                <h6 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                  {objective.title}
                                </h6>
                                {objective.description && (
                                  <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
                                    {objective.description}
                                  </p>
                                )}
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="outline" className="text-xs">
                                    Priority: {objective.priority}
                                  </Badge>
                                  <Badge variant="secondary" className="text-xs">
                                    {objective.status}
                                  </Badge>
                                </div>
                              </div>
                              <div className="flex items-center space-x-1 ml-2">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                  onClick={() => setEditingGoal(objective)}
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0 text-red-400 hover:text-red-600 dark:hover:text-red-300"
                                  onClick={() => handleDeleteGoal(objective)}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : masterVisions && masterVisions.length > 0 ? (
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                        No objectives created yet
                      </p>
                    ) : (
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                        Create a Master Vision first
                      </p>
                    )}
                  </div>
                  
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-purple-200 dark:border-purple-700">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium text-gray-900 dark:text-white">Success Metrics</h5>
                      {masterVisions && masterVisions.length > 0 && (
                        <CreateVisionGoalDialog 
                          masterVisionId={masterVisions[0].id} 
                          defaultType="metric"
                          trigger={
                            <Button size="sm" variant="ghost" className="text-purple-600 hover:text-purple-700 dark:text-purple-400 p-0 h-auto">
                              + Define Success Metrics
                            </Button>
                          }
                        />
                      )}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mb-3">
                      Key indicators of transformation success
                    </p>

                    {/* Display existing success metrics */}
                    {isLoadingGoals ? (
                      <div className="space-y-2">
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
                      </div>
                    ) : visionGoals && visionGoals.filter(goal => goal.type === 'metric').length > 0 ? (
                      <div className="space-y-2">
                        {visionGoals.filter(goal => goal.type === 'metric').map((metric) => (
                          <div key={metric.id} className="bg-purple-50 dark:bg-purple-900/30 p-2 rounded border border-purple-200 dark:border-purple-700">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0">
                                <h6 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                  {metric.title}
                                </h6>
                                {metric.description && (
                                  <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
                                    {metric.description}
                                  </p>
                                )}
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="outline" className="text-xs">
                                    Priority: {metric.priority}
                                  </Badge>
                                  <Badge variant="secondary" className="text-xs">
                                    {metric.status}
                                  </Badge>
                                </div>
                              </div>
                              <div className="flex items-center space-x-1 ml-2">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                  onClick={() => setEditingGoal(metric)}
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0 text-red-400 hover:text-red-600 dark:hover:text-red-300"
                                  onClick={() => handleDeleteGoal(metric)}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : masterVisions && masterVisions.length > 0 ? (
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                        No success metrics created yet
                      </p>
                    ) : (
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                        Create a Master Vision first
                      </p>
                    )}
                  </div>
                  
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-purple-200 dark:border-purple-700">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium text-gray-900 dark:text-white">Projects</h5>
                      {masterVisions && masterVisions.length > 0 && (
                        <CreateVisionGoalDialog 
                          masterVisionId={masterVisions[0].id} 
                          defaultType="project"
                          trigger={
                            <Button size="sm" variant="ghost" className="text-purple-600 hover:text-purple-700 dark:text-purple-400 p-0 h-auto">
                              + Add Project
                            </Button>
                          }
                        />
                      )}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mb-3">
                      Specific initiatives to achieve objectives
                    </p>

                    {/* Display existing projects */}
                    {isLoadingGoals ? (
                      <div className="space-y-2">
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4"></div>
                      </div>
                    ) : visionGoals && visionGoals.filter(goal => goal.type === 'project').length > 0 ? (
                      <div className="space-y-2">
                        {visionGoals.filter(goal => goal.type === 'project').map((project) => (
                          <div key={project.id} className="bg-purple-50 dark:bg-purple-900/30 p-2 rounded border border-purple-200 dark:border-purple-700">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0">
                                <h6 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                  {project.title}
                                </h6>
                                {project.description && (
                                  <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
                                    {project.description}
                                  </p>
                                )}
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="outline" className="text-xs">
                                    Priority: {project.priority}
                                  </Badge>
                                  <Badge variant="secondary" className="text-xs">
                                    {project.status}
                                  </Badge>
                                </div>
                              </div>
                              <div className="flex items-center space-x-1 ml-2">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                  onClick={() => setEditingGoal(project)}
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0 text-red-400 hover:text-red-600 dark:hover:text-red-300"
                                  onClick={() => handleDeleteGoal(project)}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : masterVisions && masterVisions.length > 0 ? (
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                        No projects created yet
                      </p>
                    ) : (
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                        Create a Master Vision first
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Hierarchy Visualization
              </CardTitle>
              <CardDescription>
                Visual representation of your strategic hierarchy
              </CardDescription>
            </CardHeader>
            <CardContent>
              <HierarchyDiagram projectId={projectId} />
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Hierarchy Visualization
              </CardTitle>
              <CardDescription>
                Visual representation of your strategic hierarchy
              </CardDescription>
            </CardHeader>
            <CardContent>
              <HierarchyDiagram projectId={projectId} />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
