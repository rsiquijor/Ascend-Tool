import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Users, Target, CheckCircle, Activity, Calendar } from "lucide-react";
import type { Project, Assessment, OKR, Task } from "@shared/schema";

export default function ProgressIndicator() {
  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects"],
    retry: false,
  });

  const getPhaseProgress = (phase: string | null | undefined) => {
    switch (phase) {
      case "assess": return 16.67;
      case "strategize": return 33.33;
      case "cascade": return 50;
      case "execute": return 66.67;
      case "navigate": return 83.33;
      case "deliver": return 100;
      default: return 0;
    }
  };

  const getPhaseColor = (phase: string | null | undefined) => {
    switch (phase) {
      case "assess": return "text-primary";
      case "strategize": return "text-secondary";
      case "cascade": return "text-accent";
      case "execute": return "text-primary";
      case "navigate": return "text-warning";
      case "deliver": return "text-success";
      default: return "text-gray-500";
    }
  };

  const getStatusColor = (status: string | null | undefined) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "completed": return "bg-blue-100 text-blue-800";
      case "on-hold": return "bg-yellow-100 text-yellow-800";
      case "cancelled": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (date: string | Date | null | undefined) => {
    if (!date) return "Not set";
    return new Date(date).toLocaleDateString();
  };

  const formatCurrency = (amount: number | null | undefined) => {
    if (!amount) return "$0";
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (projectsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!projects || projects.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="h-5 w-5 mr-2" />
            Transformation Progress
          </CardTitle>
          <CardDescription>
            Overview of your digital transformation initiatives
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Activity className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-500 mb-4">No projects found</p>
            <p className="text-sm text-gray-400">
              Create your first project to start tracking transformation progress
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const activeProjects = projects.filter((p: Project) => p.status === "active" || !p.status);
  const totalBudget = projects.reduce((sum: number, p: Project) => sum + (p.budget || 0), 0);
  const averageROI = projects.reduce((sum: number, p: Project) => sum + (p.expectedRoi || 0), 0) / projects.length;

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Target className="h-8 w-8 text-primary" />
              <div>
                <div className="text-2xl font-bold">{projects.length}</div>
                <div className="text-sm text-gray-600">Total Projects</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Activity className="h-8 w-8 text-green-600" />
              <div>
                <div className="text-2xl font-bold">{activeProjects.length}</div>
                <div className="text-sm text-gray-600">Active Projects</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 bg-blue-500 rounded flex items-center justify-center text-white font-bold">$</div>
              <div>
                <div className="text-2xl font-bold">{formatCurrency(totalBudget)}</div>
                <div className="text-sm text-gray-600">Total Budget</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-8 w-8 text-green-600" />
              <div>
                <div className="text-2xl font-bold">{Math.round(averageROI || 0)}%</div>
                <div className="text-sm text-gray-600">Average ROI</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ASCEND Framework Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <CheckCircle className="h-5 w-5 mr-2" />
            ASCEND Framework Progress
          </CardTitle>
          <CardDescription>
            Track progress across all transformation phases
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {projects.map((project: Project) => (
              <div key={project.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg">{project.name}</h3>
                    <p className="text-sm text-gray-600">{project.description}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={getStatusColor(project.status)}>
                      {project.status || "active"}
                    </Badge>
                    <Badge variant="outline" className={getPhaseColor(project.currentPhase)}>
                      {project.currentPhase || "assess"}
                    </Badge>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Phase Progress</span>
                    <span className="text-sm text-gray-500">
                      {Math.round(getPhaseProgress(project.currentPhase))}%
                    </span>
                  </div>
                  <Progress value={getPhaseProgress(project.currentPhase)} className="h-2" />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span className={project.currentPhase === "assess" ? "font-semibold text-primary" : ""}>
                      Assess
                    </span>
                    <span className={project.currentPhase === "strategize" ? "font-semibold text-secondary" : ""}>
                      Strategize
                    </span>
                    <span className={project.currentPhase === "cascade" ? "font-semibold text-accent" : ""}>
                      Cascade
                    </span>
                    <span className={project.currentPhase === "execute" ? "font-semibold text-primary" : ""}>
                      Execute
                    </span>
                    <span className={project.currentPhase === "navigate" ? "font-semibold text-warning" : ""}>
                      Navigate
                    </span>
                    <span className={project.currentPhase === "deliver" ? "font-semibold text-success" : ""}>
                      Deliver
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4 pt-4 border-t">
                  <div className="text-center">
                    <div className="text-sm text-gray-500">Budget</div>
                    <div className="font-semibold">{formatCurrency(project.budget)}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-500">Expected ROI</div>
                    <div className="font-semibold text-green-600">
                      {project.expectedRoi ? `${project.expectedRoi}%` : "Not set"}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-500">Team Size</div>
                    <div className="font-semibold">{project.teamSize || "Not set"}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-500">End Date</div>
                    <div className="font-semibold">{formatDate(project.endDate)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Phase Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="h-5 w-5 mr-2" />
            Phase Distribution
          </CardTitle>
          <CardDescription>
            Distribution of projects across ASCEND phases
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {["assess", "strategize", "cascade", "execute", "navigate", "deliver"].map((phase) => {
              const count = projects.filter((p: Project) => p.currentPhase === phase).length;
              const percentage = projects.length > 0 ? Math.round((count / projects.length) * 100) : 0;
              
              return (
                <div key={phase} className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold mb-1">{count}</div>
                  <div className="text-sm text-gray-600 mb-2 capitalize">{phase}</div>
                  <div className="text-xs text-gray-500">{percentage}%</div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
