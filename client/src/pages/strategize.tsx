import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Target, Plus, Calendar, DollarSign, Users, TrendingUp, Eye, Edit, Trash2, ArrowLeft, CheckCircle, AlertCircle, Grid3X3, Sparkles, Loader2, Compass, Activity, Archive, Download } from "lucide-react";
import RoadmapBuilder from "@/components/roadmap/roadmap-builder";
import { CreateVisionDialog } from "@/components/project/create-vision-dialog";
import { CreateVisionGoalDialog } from "@/components/project/create-vision-goal-dialog";
import { HierarchyDiagram } from "@/components/project/hierarchy-diagram";
import type { MasterVision, VisionGoal } from "@shared/schema";

export default function Strategize() {
  const [activeSection, setActiveSection] = useState<"overview" | "roadmap" | "goals" | "analysis">("overview");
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

  // Archive Vision - export to file and create new blank vision
  const handleArchiveVision = async (vision: MasterVision) => {
    if (!confirm(`Are you sure you want to archive "${vision.title}"? This will save all data to a file and create a new blank vision.`)) {
      return;
    }

    try {
      // Prepare archive data
      const archiveData = {
        archivedAt: new Date().toISOString(),
        masterVision: vision,
        visionGoals: visionGoals || [],
        metadata: {
          goalsCount: visionGoals?.filter(g => g.type === 'goal').length || 0,
          objectivesCount: visionGoals?.filter(g => g.type === 'objective').length || 0,
          projectsCount: visionGoals?.filter(g => g.type === 'project').length || 0,
          metricsCount: visionGoals?.filter(g => g.type === 'metric').length || 0,
        }
      };

      // Create and download the archive file
      const blob = new Blob([JSON.stringify(archiveData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vision-archive-${vision.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Vision Archived",
        description: "Archive file downloaded. Now deleting current vision and creating a new blank one...",
      });

      // Delete the current vision (this will cascade delete all goals)
      await apiRequest(`/api/master-visions/${vision.id}`, {
        method: "DELETE",
      });

      // Create a new blank Master Vision
      await apiRequest("/api/master-visions", {
        method: "POST",
        body: JSON.stringify({
          projectId: projectId,
          title: "New Master Vision",
          visionStatement: "Define your transformational vision here...",
          description: "",
          priority: "high",
        }),
      });

      // Refresh data
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/master-visions`] });

      toast({
        title: "Archive Complete",
        description: "Vision archived successfully! A new blank Master Vision has been created.",
      });
    } catch (error) {
      console.error("Archive error:", error);
      toast({
        title: "Archive Failed",
        description: "Failed to archive the vision. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Auto-fill with AI mutation
  const autoFillMutation = useMutation({
    mutationFn: async (masterVisionId: number) => {
      const response = await apiRequest(`/api/master-visions/${masterVisionId}/auto-fill`, {
        method: "POST",
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [`/api/master-visions/${masterVisions?.[0]?.id}/goals`] });
      queryClient.invalidateQueries({ queryKey: ["/api/master-visions"] });
      toast({
        title: "Success",
        description: `AI generated ${data.itemsCreated} items (goals, objectives, metrics, projects)`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to auto-fill strategy. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAutoFill = () => {
    if (!masterVisions || masterVisions.length === 0) {
      toast({
        title: "Create a Vision First",
        description: "Please create a Master Vision before auto-filling strategy.",
        variant: "destructive",
      });
      return;
    }
    autoFillMutation.mutate(masterVisions[0].id);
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
        >Vision Plotter</Button>
        <Button
          variant={activeSection === "roadmap" ? "default" : "outline"}
          onClick={() => setActiveSection("roadmap")}
        >Roadmap Viewer</Button>
      </div>
      {/* Overview Section */}
      {activeSection === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveSection("goals")}>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2" />
                  Vision Plotter
                </CardTitle>
                <CardDescription>
                  Define your transformation vision and strategic objectives
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    • Create Master Vision statements
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    • Set measurable goals and objectives
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    • Define success metrics
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveSection("roadmap")}>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  Roadmap Builder
                </CardTitle>
                <CardDescription>
                  Create interactive timelines and track progress
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    • Visual timeline planning
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    • Resource allocation
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    • Progress tracking
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-lg transition-shadow border-purple-200 dark:border-purple-700" onClick={() => setActiveSection("analysis")}>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Strategic Analysis
                </CardTitle>
                <CardDescription>
                  Analyze and optimize your transformation strategy
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    • Hierarchy visualization
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    • Priority analysis
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    • Strategic alignment
                  </p>
                </div>
              </CardContent>
            </Card>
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
                    <div className="space-y-4">
                      {masterVisions.map((vision) => (
                        <div key={vision.id} className="bg-purple-50 dark:bg-purple-900/30 p-4 rounded-lg border border-purple-200 dark:border-purple-700">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h5 className="font-semibold text-lg text-purple-900 dark:text-purple-100">{vision.title}</h5>
                                <Badge className="bg-purple-200 text-purple-800 dark:bg-purple-700 dark:text-purple-200 text-xs">
                                  Priority: {vision.priority || 'high'}
                                </Badge>
                              </div>
                            </div>
                            <div className="flex items-center space-x-1 ml-2">
                              <Button 
                                size="sm" 
                                variant="ghost" 
                                className="h-7 w-7 p-0 text-purple-600 hover:text-purple-700"
                                onClick={() => setEditingVision(vision)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="ghost" 
                                className="h-7 w-7 p-0 text-red-600 hover:text-red-700"
                                onClick={() => handleDeleteVision(vision)}
                                disabled={deleteMasterVisionMutation.isPending}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                              <Button 
                                size="sm" 
                                className="h-7 px-2 bg-red-600 hover:bg-red-700 text-white text-xs"
                                onClick={() => handleArchiveVision(vision)}
                              >
                                <Archive className="w-3 h-3 mr-1" />
                                Archive
                              </Button>
                            </div>
                          </div>
                          
                          {/* Vision Statement */}
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 mb-3 border border-purple-100 dark:border-purple-800">
                            <h6 className="text-xs font-medium text-purple-600 dark:text-purple-400 mb-1 uppercase tracking-wide">Vision Statement</h6>
                            <p className="text-base font-medium text-purple-800 dark:text-purple-200 italic">
                              "{vision.visionStatement}"
                            </p>
                          </div>
                          
                          {/* Description */}
                          {vision.description && (
                            <div className="bg-white dark:bg-gray-800 rounded-lg p-3 mb-3 border border-purple-100 dark:border-purple-800">
                              <h6 className="text-xs font-medium text-purple-600 dark:text-purple-400 mb-1 uppercase tracking-wide">Description</h6>
                              <p className="text-sm text-gray-700 dark:text-gray-300">
                                {vision.description}
                              </p>
                            </div>
                          )}
                          
                          {/* Strategic Summary */}
                          <div className="grid grid-cols-4 gap-2 mt-3">
                            <div className="bg-green-100 dark:bg-green-900/40 rounded p-2 text-center">
                              <div className="text-lg font-bold text-green-700 dark:text-green-300">
                                {visionGoals?.filter(g => g.type === 'goal').length || 0}
                              </div>
                              <div className="text-xs text-green-600 dark:text-green-400">Goals</div>
                            </div>
                            <div className="bg-blue-100 dark:bg-blue-900/40 rounded p-2 text-center">
                              <div className="text-lg font-bold text-blue-700 dark:text-blue-300">
                                {visionGoals?.filter(g => g.type === 'objective').length || 0}
                              </div>
                              <div className="text-xs text-blue-600 dark:text-blue-400">Objectives</div>
                            </div>
                            <div className="bg-orange-100 dark:bg-orange-900/40 rounded p-2 text-center">
                              <div className="text-lg font-bold text-orange-700 dark:text-orange-300">
                                {visionGoals?.filter(g => g.type === 'metric').length || 0}
                              </div>
                              <div className="text-xs text-orange-600 dark:text-orange-400">Metrics</div>
                            </div>
                            <div className="bg-indigo-100 dark:bg-indigo-900/40 rounded p-2 text-center">
                              <div className="text-lg font-bold text-indigo-700 dark:text-indigo-300">
                                {visionGoals?.filter(g => g.type === 'project').length || 0}
                              </div>
                              <div className="text-xs text-indigo-600 dark:text-indigo-400">Projects</div>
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
                
                {/* Auto-fill with AI Button */}
                {masterVisions && masterVisions.length > 0 && (
                  <div className="flex justify-end mb-4">
                    <Button
                      onClick={handleAutoFill}
                      disabled={autoFillMutation.isPending}
                      className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white"
                    >
                      {autoFillMutation.isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4 mr-2" />
                          Auto-fill with AI
                        </>
                      )}
                    </Button>
                  </div>
                )}
                
                {/* Edit Vision Goal Dialog */}
                {editingGoal && (
                  <CreateVisionGoalDialog 
                    masterVisionId={editingGoal.masterVisionId}
                    editingGoal={editingGoal}
                    onClose={() => setEditingGoal(null)}
                  />
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Goals Section */}
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/20 rounded-xl p-5 border border-blue-200 dark:border-blue-700 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                          <Target className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <h5 className="font-semibold text-blue-900 dark:text-blue-100">Goals</h5>
                          <p className="text-xs text-blue-600 dark:text-blue-300">Core focus areas</p>
                        </div>
                      </div>
                      {masterVisions && masterVisions.length > 0 && (
                        <CreateVisionGoalDialog 
                          masterVisionId={masterVisions[0].id}
                          trigger={
                            <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                              <Plus className="h-3 w-3 mr-1" />
                              Add
                            </Button>
                          }
                        />
                      )}
                    </div>

                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {isLoadingGoals ? (
                        <div className="space-y-2">
                          <div className="h-12 bg-blue-200/50 dark:bg-blue-700/30 rounded animate-pulse"></div>
                        </div>
                      ) : visionGoals && visionGoals.filter(goal => goal.type === 'goal').length > 0 ? (
                        visionGoals.filter(goal => goal.type === 'goal').map((goal) => (
                          <div key={goal.id} className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-blue-200 dark:border-blue-700 hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setEditingGoal(goal)}>
                                <h6 className="text-sm font-medium text-gray-900 dark:text-white truncate hover:text-blue-600 dark:hover:text-blue-300 transition-colors">
                                  {goal.title}
                                </h6>
                                <div className="flex items-center gap-2 mt-2">
                                  <Badge className={`text-xs ${goal.priority === 'high' ? 'bg-red-100 text-red-700' : goal.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                                    {goal.priority}
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    {goal.status}
                                  </Badge>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 ml-2">
                                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setEditingGoal(goal)}>
                                  <Edit className="h-3.5 w-3.5 text-gray-500" />
                                </Button>
                                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => handleDeleteGoal(goal)}>
                                  <Trash2 className="h-3.5 w-3.5 text-red-500" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-6">
                          <Target className="h-8 w-8 mx-auto text-blue-300 dark:text-blue-600 mb-2" />
                          <p className="text-sm text-blue-600 dark:text-blue-400">
                            {masterVisions && masterVisions.length > 0 ? 'No goals yet' : 'Create a Vision first'}
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="mt-3 pt-3 border-t border-blue-200 dark:border-blue-700">
                      <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                        {visionGoals?.filter(g => g.type === 'goal').length || 0} goals defined
                      </div>
                    </div>
                  </div>
                  
                  {/* Objectives Section */}
                  <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/20 rounded-xl p-5 border border-green-200 dark:border-green-700 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                          <TrendingUp className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <h5 className="font-semibold text-green-900 dark:text-green-100">Objectives</h5>
                          <p className="text-xs text-green-600 dark:text-green-300">Measurable outcomes</p>
                        </div>
                      </div>
                      {masterVisions && masterVisions.length > 0 && (
                        <CreateVisionGoalDialog 
                          masterVisionId={masterVisions[0].id} 
                          defaultType="objective"
                          trigger={
                            <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white">
                              <Plus className="h-3 w-3 mr-1" />
                              Add
                            </Button>
                          }
                        />
                      )}
                    </div>

                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {isLoadingGoals ? (
                        <div className="space-y-2">
                          <div className="h-12 bg-green-200/50 dark:bg-green-700/30 rounded animate-pulse"></div>
                        </div>
                      ) : visionGoals && visionGoals.filter(goal => goal.type === 'objective').length > 0 ? (
                        visionGoals.filter(goal => goal.type === 'objective').map((objective) => (
                          <div key={objective.id} className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-green-200 dark:border-green-700 hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setEditingGoal(objective)}>
                                <h6 className="text-sm font-medium text-gray-900 dark:text-white truncate hover:text-green-600 dark:hover:text-green-300 transition-colors">
                                  {objective.title}
                                </h6>
                                <div className="flex items-center gap-2 mt-2">
                                  <Badge className={`text-xs ${objective.priority === 'high' ? 'bg-red-100 text-red-700' : objective.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                                    {objective.priority}
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    {objective.status}
                                  </Badge>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 ml-2">
                                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setEditingGoal(objective)}>
                                  <Edit className="h-3.5 w-3.5 text-gray-500" />
                                </Button>
                                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => handleDeleteGoal(objective)}>
                                  <Trash2 className="h-3.5 w-3.5 text-red-500" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-6">
                          <TrendingUp className="h-8 w-8 mx-auto text-green-300 dark:text-green-600 mb-2" />
                          <p className="text-sm text-green-600 dark:text-green-400">
                            {masterVisions && masterVisions.length > 0 ? 'No objectives yet' : 'Create a Vision first'}
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="mt-3 pt-3 border-t border-green-200 dark:border-green-700">
                      <div className="text-xs text-green-600 dark:text-green-400 font-medium">
                        {visionGoals?.filter(g => g.type === 'objective').length || 0} objectives defined
                      </div>
                    </div>
                  </div>
                  
                  {/* Projects Section */}
                  <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/30 dark:to-indigo-800/20 rounded-xl p-5 border border-indigo-200 dark:border-indigo-700 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
                          <Compass className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <h5 className="font-semibold text-indigo-900 dark:text-indigo-100">Projects</h5>
                          <p className="text-xs text-indigo-600 dark:text-indigo-300">Strategic initiatives</p>
                        </div>
                      </div>
                      {masterVisions && masterVisions.length > 0 && (
                        <CreateVisionGoalDialog 
                          masterVisionId={masterVisions[0].id} 
                          defaultType="project"
                          trigger={
                            <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                              <Plus className="h-3 w-3 mr-1" />
                              Add
                            </Button>
                          }
                        />
                      )}
                    </div>

                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {isLoadingGoals ? (
                        <div className="space-y-2">
                          <div className="h-12 bg-indigo-200/50 dark:bg-indigo-700/30 rounded animate-pulse"></div>
                        </div>
                      ) : visionGoals && visionGoals.filter(goal => goal.type === 'project').length > 0 ? (
                        visionGoals.filter(goal => goal.type === 'project').map((project) => (
                          <div key={project.id} className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-indigo-200 dark:border-indigo-700 hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setEditingGoal(project)}>
                                <h6 className="text-sm font-medium text-gray-900 dark:text-white truncate hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors">
                                  {project.title}
                                </h6>
                                <div className="flex items-center gap-2 mt-2">
                                  <Badge className={`text-xs ${project.priority === 'high' ? 'bg-red-100 text-red-700' : project.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                                    {project.priority}
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    {project.status}
                                  </Badge>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 ml-2">
                                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setEditingGoal(project)}>
                                  <Edit className="h-3.5 w-3.5 text-gray-500" />
                                </Button>
                                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => handleDeleteGoal(project)}>
                                  <Trash2 className="h-3.5 w-3.5 text-red-500" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-6">
                          <Compass className="h-8 w-8 mx-auto text-indigo-300 dark:text-indigo-600 mb-2" />
                          <p className="text-sm text-indigo-600 dark:text-indigo-400">
                            {masterVisions && masterVisions.length > 0 ? 'No projects yet' : 'Create a Vision first'}
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="mt-3 pt-3 border-t border-indigo-200 dark:border-indigo-700">
                      <div className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                        {visionGoals?.filter(g => g.type === 'project').length || 0} projects defined
                      </div>
                    </div>
                  </div>
                  
                  {/* Success Metrics Section */}
                  <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/30 dark:to-orange-800/20 rounded-xl p-5 border border-orange-200 dark:border-orange-700 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                          <Activity className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <h5 className="font-semibold text-orange-900 dark:text-orange-100">Success Metrics</h5>
                          <p className="text-xs text-orange-600 dark:text-orange-300">Key indicators</p>
                        </div>
                      </div>
                      {masterVisions && masterVisions.length > 0 && (
                        <CreateVisionGoalDialog 
                          masterVisionId={masterVisions[0].id} 
                          defaultType="metric"
                          trigger={
                            <Button size="sm" className="bg-orange-600 hover:bg-orange-700 text-white">
                              <Plus className="h-3 w-3 mr-1" />
                              Add
                            </Button>
                          }
                        />
                      )}
                    </div>

                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {isLoadingGoals ? (
                        <div className="space-y-2">
                          <div className="h-12 bg-orange-200/50 dark:bg-orange-700/30 rounded animate-pulse"></div>
                        </div>
                      ) : visionGoals && visionGoals.filter(goal => goal.type === 'metric').length > 0 ? (
                        visionGoals.filter(goal => goal.type === 'metric').map((metric) => (
                          <div key={metric.id} className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-orange-200 dark:border-orange-700 hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setEditingGoal(metric)}>
                                <h6 className="text-sm font-medium text-gray-900 dark:text-white truncate hover:text-orange-600 dark:hover:text-orange-300 transition-colors">
                                  {metric.title}
                                </h6>
                                <div className="flex items-center gap-2 mt-2">
                                  <Badge className={`text-xs ${metric.priority === 'high' ? 'bg-red-100 text-red-700' : metric.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                                    {metric.priority}
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    {metric.status}
                                  </Badge>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 ml-2">
                                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setEditingGoal(metric)}>
                                  <Edit className="h-3.5 w-3.5 text-gray-500" />
                                </Button>
                                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => handleDeleteGoal(metric)}>
                                  <Trash2 className="h-3.5 w-3.5 text-red-500" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-6">
                          <Activity className="h-8 w-8 mx-auto text-orange-300 dark:text-orange-600 mb-2" />
                          <p className="text-sm text-orange-600 dark:text-orange-400">
                            {masterVisions && masterVisions.length > 0 ? 'No metrics yet' : 'Create a Vision first'}
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="mt-3 pt-3 border-t border-orange-200 dark:border-orange-700">
                      <div className="text-xs text-orange-600 dark:text-orange-400 font-medium">
                        {visionGoals?.filter(g => g.type === 'metric').length || 0} metrics defined
                      </div>
                    </div>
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
        </div>
      )}
      {/* Strategic Analysis Section */}
      {activeSection === "analysis" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Button 
              variant="ghost" 
              onClick={() => setActiveSection("overview")}
              className="text-purple-600 hover:text-purple-700"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Overview
            </Button>
          </div>

          {/* Prioritization Matrix */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Grid3X3 className="h-5 w-5 mr-2" />
                Prioritization Matrix
              </CardTitle>
              <CardDescription>
                Analyze initiatives by impact vs effort to optimize resource allocation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-1 h-96 border-2 border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                {/* High Impact, Low Effort - Quick Wins */}
                <div className="bg-green-50 dark:bg-green-900/30 p-4 border-r border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-green-800 dark:text-green-200">Quick Wins</h4>
                    <Badge className="bg-green-500 text-white">High Impact / Low Effort</Badge>
                  </div>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {visionGoals?.filter(g => g.priority === 'high' && g.type === 'goal').slice(0, 3).map(goal => (
                      <div key={goal.id} className="bg-white dark:bg-gray-800 p-2 rounded text-sm border border-green-200 dark:border-green-700">
                        <div className="font-medium text-gray-900 dark:text-white truncate">{goal.title}</div>
                        <Badge variant="outline" className="text-xs mt-1">{goal.type}</Badge>
                      </div>
                    ))}
                    {(!visionGoals || visionGoals.filter(g => g.priority === 'high' && g.type === 'goal').length === 0) && (
                      <p className="text-sm text-green-600 dark:text-green-300 italic">No quick wins identified yet</p>
                    )}
                  </div>
                </div>

                {/* High Impact, High Effort - Major Projects */}
                <div className="bg-blue-50 dark:bg-blue-900/30 p-4 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-blue-800 dark:text-blue-200">Major Projects</h4>
                    <Badge className="bg-blue-500 text-white">High Impact / High Effort</Badge>
                  </div>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {visionGoals?.filter(g => g.priority === 'high' && g.type === 'objective').slice(0, 3).map(goal => (
                      <div key={goal.id} className="bg-white dark:bg-gray-800 p-2 rounded text-sm border border-blue-200 dark:border-blue-700">
                        <div className="font-medium text-gray-900 dark:text-white truncate">{goal.title}</div>
                        <Badge variant="outline" className="text-xs mt-1">{goal.type}</Badge>
                      </div>
                    ))}
                    {(!visionGoals || visionGoals.filter(g => g.priority === 'high' && g.type === 'objective').length === 0) && (
                      <p className="text-sm text-blue-600 dark:text-blue-300 italic">No major projects identified yet</p>
                    )}
                  </div>
                </div>

                {/* Low Impact, Low Effort - Fill-ins */}
                <div className="bg-yellow-50 dark:bg-yellow-900/30 p-4 border-r border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-yellow-800 dark:text-yellow-200">Fill-ins</h4>
                    <Badge className="bg-yellow-500 text-white">Low Impact / Low Effort</Badge>
                  </div>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {visionGoals?.filter(g => g.priority === 'low').slice(0, 3).map(goal => (
                      <div key={goal.id} className="bg-white dark:bg-gray-800 p-2 rounded text-sm border border-yellow-200 dark:border-yellow-700">
                        <div className="font-medium text-gray-900 dark:text-white truncate">{goal.title}</div>
                        <Badge variant="outline" className="text-xs mt-1">{goal.type}</Badge>
                      </div>
                    ))}
                    {(!visionGoals || visionGoals.filter(g => g.priority === 'low').length === 0) && (
                      <p className="text-sm text-yellow-600 dark:text-yellow-300 italic">No fill-in items identified yet</p>
                    )}
                  </div>
                </div>

                {/* Low Impact, High Effort - Avoid */}
                <div className="bg-red-50 dark:bg-red-900/30 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-red-800 dark:text-red-200">Consider Carefully</h4>
                    <Badge className="bg-red-500 text-white">Low Impact / High Effort</Badge>
                  </div>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {visionGoals?.filter(g => g.priority === 'medium' && g.type === 'project').slice(0, 3).map(goal => (
                      <div key={goal.id} className="bg-white dark:bg-gray-800 p-2 rounded text-sm border border-red-200 dark:border-red-700">
                        <div className="font-medium text-gray-900 dark:text-white truncate">{goal.title}</div>
                        <Badge variant="outline" className="text-xs mt-1">{goal.type}</Badge>
                      </div>
                    ))}
                    {(!visionGoals || visionGoals.filter(g => g.priority === 'medium' && g.type === 'project').length === 0) && (
                      <p className="text-sm text-red-600 dark:text-red-300 italic">No items requiring careful consideration</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Axis Labels */}
              <div className="flex justify-between mt-2 text-xs text-gray-500">
                <span>← Low Effort</span>
                <span className="font-semibold">EFFORT</span>
                <span>High Effort →</span>
              </div>
              <div className="flex flex-col items-start -mt-40 -ml-6 text-xs text-gray-500">
                <span className="transform -rotate-90 origin-center">↑ High Impact</span>
              </div>
            </CardContent>
          </Card>

          {/* Hierarchy Visualization */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Hierarchy Visualization
              </CardTitle>
              <CardDescription>
                Visual representation of your strategic hierarchy from Vision to Projects
              </CardDescription>
            </CardHeader>
            <CardContent>
              <HierarchyDiagram projectId={projectId} />
            </CardContent>
          </Card>

          {/* Strategic Alignment to Vision */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Eye className="h-5 w-5 mr-2" />
                Strategic Alignment to Vision
              </CardTitle>
              <CardDescription>
                How your initiatives align with your Master Vision
              </CardDescription>
            </CardHeader>
            <CardContent>
              {masterVisions && masterVisions.length > 0 ? (
                <div className="space-y-6">
                  {masterVisions.map((vision) => (
                    <div key={vision.id} className="border border-purple-200 dark:border-purple-700 rounded-lg p-4">
                      <div className="flex items-start space-x-3 mb-4">
                        <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/50 rounded-full flex items-center justify-center">
                          <Eye className="h-5 w-5 text-purple-600 dark:text-purple-300" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-purple-900 dark:text-purple-100">{vision.title}</h4>
                          <p className="text-sm text-purple-700 dark:text-purple-300 italic">"{vision.visionStatement}"</p>
                        </div>
                      </div>

                      {/* Goals aligned to this vision */}
                      <div className="ml-6 border-l-2 border-purple-300 dark:border-purple-600 pl-4 space-y-3">
                        {visionGoals?.filter(g => g.type === 'goal').map((goal) => {
                          const alignedObjectives = visionGoals?.filter(o => o.type === 'objective' && o.parentGoalId === goal.id);
                          const alignedMetrics = visionGoals?.filter(m => m.type === 'metric');
                          const alignedProjects = visionGoals?.filter(p => p.type === 'project');
                          
                          const alignmentScore = ((alignedObjectives?.length || 0) > 0 ? 25 : 0) + 
                                                  ((alignedMetrics?.length || 0) > 0 ? 25 : 0) + 
                                                  ((alignedProjects?.length || 0) > 0 ? 25 : 0) + 
                                                  (goal.description ? 25 : 0);

                          return (
                            <div key={goal.id} className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center space-x-2">
                                  <Target className="h-4 w-4 text-purple-600" />
                                  <span className="font-medium text-gray-900 dark:text-white">{goal.title}</span>
                                  <Badge variant="outline" className="text-xs">
                                    {goal.priority} priority
                                  </Badge>
                                </div>
                                <div className="flex items-center space-x-2">
                                  {alignmentScore >= 75 ? (
                                    <CheckCircle className="h-4 w-4 text-green-500" />
                                  ) : alignmentScore >= 50 ? (
                                    <AlertCircle className="h-4 w-4 text-yellow-500" />
                                  ) : (
                                    <AlertCircle className="h-4 w-4 text-red-500" />
                                  )}
                                  <span className="text-xs font-medium">
                                    {alignmentScore}% aligned
                                  </span>
                                </div>
                              </div>
                              
                              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-2">
                                <div 
                                  className={`h-2 rounded-full ${
                                    alignmentScore >= 75 ? 'bg-green-500' : 
                                    alignmentScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                                  }`}
                                  style={{ width: `${alignmentScore}%` }}
                                ></div>
                              </div>

                              <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                                <span>{alignedObjectives?.length || 0} objectives</span>
                                <span>{alignedMetrics?.length || 0} metrics</span>
                                <span>{alignedProjects?.length || 0} projects</span>
                              </div>
                            </div>
                          );
                        })}
                        
                        {(!visionGoals || visionGoals.filter(g => g.type === 'goal').length === 0) && (
                          <p className="text-sm text-gray-500 dark:text-gray-400 italic py-2">
                            No goals created yet. Create goals to see alignment.
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <Eye className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No Master Vision created yet.</p>
                  <p className="text-sm">Create a Master Vision in the Goals & Objectives section to see strategic alignment.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-purple-50 dark:bg-purple-900/30 border-purple-200 dark:border-purple-700">
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600 dark:text-purple-300">
                    {visionGoals?.filter(g => g.type === 'goal').length || 0}
                  </div>
                  <p className="text-sm text-purple-700 dark:text-purple-400">Total Goals</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-700">
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 dark:text-blue-300">
                    {visionGoals?.filter(g => g.type === 'objective').length || 0}
                  </div>
                  <p className="text-sm text-blue-700 dark:text-blue-400">Objectives</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-700">
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 dark:text-green-300">
                    {visionGoals?.filter(g => g.type === 'metric').length || 0}
                  </div>
                  <p className="text-sm text-green-700 dark:text-green-400">Success Metrics</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-orange-50 dark:bg-orange-900/30 border-orange-200 dark:border-orange-700">
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-orange-600 dark:text-orange-300">
                    {visionGoals?.filter(g => g.priority === 'high').length || 0}
                  </div>
                  <p className="text-sm text-orange-700 dark:text-orange-400">High Priority Items</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
