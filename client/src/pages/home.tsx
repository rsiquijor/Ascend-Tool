import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CreateVisionDialog } from "@/components/project/create-vision-dialog";
import { Link, useLocation } from "wouter";
import { 
  CheckCircle2, 
  Target, 
  Users, 
  Play, 
  Compass, 
  Trophy,
  Plus,
  Activity,
  Eye,
  TrendingUp,
  BarChart3,
  UserCheck,
  Settings,
  Cpu,
  Briefcase,
  Award
} from "lucide-react";
import type { MasterVision, VisionGoal, Assessment } from "@shared/schema";

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [showAssessmentDetails, setShowAssessmentDetails] = useState(false);
  const [showVisionDetails, setShowVisionDetails] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Get user's projects dynamically
  const { data: projects } = useQuery<any[]>({
    queryKey: ['/api/projects'],
    enabled: isAuthenticated,
  });
  
  const projectId = projects?.[0]?.id;

  const { data: masterVisions } = useQuery<MasterVision[]>({
    queryKey: ['/api/projects', projectId, 'master-visions'],
    enabled: !!projectId && isAuthenticated,
  });

  const { data: visionGoals } = useQuery<VisionGoal[]>({
    queryKey: ['/api/master-visions', masterVisions?.[0]?.id, 'goals'],
    enabled: !!masterVisions?.[0]?.id,
  });

  const { data: assessments } = useQuery<Assessment[]>({
    queryKey: ['/api/projects', projectId, 'assessments'],
    enabled: !!projectId && isAuthenticated,
  });

  const calculateDMI = () => {
    if (!assessments || assessments.length === 0) return null;
    const totalScore = assessments.reduce((sum, a) => sum + (a.overallScore || 0), 0);
    const avgScore = totalScore / assessments.length;
    return Math.round(avgScore);
  };

  const dmi = calculateDMI();
  const goals = visionGoals?.filter(g => g.type === 'goal') || [];
  const objectives = visionGoals?.filter(g => g.type === 'objective') || [];
  const projectItems = visionGoals?.filter(g => g.type === 'project') || [];
  const metrics = visionGoals?.filter(g => g.type === 'metric') || [];
  
  // Helper to count children linked to a parent
  const getLinkedObjectives = (goalId: number) => objectives.filter(o => o.parentGoalId === goalId);
  const getLinkedProjects = (objectiveId: number) => projectItems.filter(p => p.parentGoalId === objectiveId);
  const getLinkedMetrics = (objectiveId: number) => metrics.filter(m => m.parentGoalId === objectiveId);

  const phases = [
    { name: "Assess", icon: CheckCircle2, color: "text-primary", description: "Digital Maturity Index" },
    { name: "Strategize", icon: Target, color: "text-secondary", description: "Evolution Roadmap" },
    { name: "Cascade", icon: Users, color: "text-accent", description: "Stakeholder Communication" },
    { name: "Execute", icon: Play, color: "text-primary", description: "Project Implementation" },
    { name: "Navigate", icon: Compass, color: "text-warning", description: "Issue Resolution" },
    { name: "Deliver", icon: Trophy, color: "text-success", description: "Value Dashboard" },
  ];

  

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* ASCEND Framework Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="h-5 w-5 mr-2" />
            ASCEND Framework Dashboard:
          </CardTitle>
          <CardDescription>Six steps to guide your towards a successful transformation journey and create real value.  </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* DMI Score */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 rounded-xl p-6 border border-blue-200 dark:border-blue-700 min-h-[180px]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-blue-200 dark:bg-blue-800 rounded-lg flex items-center justify-center mr-3">
                    <BarChart3 className="h-6 w-6 text-blue-600 dark:text-blue-300" />
                  </div>
                  <span className="text-lg font-semibold text-blue-900 dark:text-blue-100">Digital Maturity Index</span>
                </div>
                {dmi !== null && (
                  <Badge 
                    variant="outline" 
                    className="cursor-pointer hover:bg-blue-200 dark:hover:bg-blue-800 px-3 py-1"
                    onClick={() => setShowAssessmentDetails(true)}
                  >
                    View Details
                  </Badge>
                )}
              </div>
              {dmi !== null ? (
                <div className="mt-4">
                  <div className="text-5xl font-bold text-blue-600 dark:text-blue-300 mb-3">{dmi}%</div>
                  <Progress value={dmi} className="h-3 mb-2" />
                  <p className="text-sm text-blue-700 dark:text-blue-400">Current maturity score across People, Process & Technology</p>
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-base text-blue-600 dark:text-blue-400 mb-4">No assessment completed yet</p>
                  <Link href="/assess">
                    <Button variant="outline" className="border-blue-300 text-blue-600 hover:bg-blue-100">
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Start Assessment
                    </Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Master Vision */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/30 dark:to-purple-800/30 rounded-xl p-6 border border-purple-200 dark:border-purple-700 min-h-[180px]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-purple-200 dark:bg-purple-800 rounded-lg flex items-center justify-center mr-3">
                    <Eye className="h-6 w-6 text-purple-600 dark:text-purple-300" />
                  </div>
                  <span className="text-lg font-semibold text-purple-900 dark:text-purple-100">Master Vision</span>
                </div>
                {masterVisions && masterVisions.length > 0 && (
                  <Badge 
                    variant="outline" 
                    className="cursor-pointer hover:bg-purple-200 dark:hover:bg-purple-800 px-3 py-1"
                    onClick={() => setShowVisionDetails(true)}
                  >
                    View Details
                  </Badge>
                )}
              </div>
              {masterVisions && masterVisions.length > 0 ? (
                <div className="mt-4">
                  <p className="text-xl font-semibold text-purple-800 dark:text-purple-200 mb-2">{masterVisions[0].title}</p>
                  <p className="text-base text-purple-600 dark:text-purple-400 italic leading-relaxed">"{masterVisions[0].visionStatement}"</p>
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-base text-purple-600 dark:text-purple-400 mb-4">No vision defined yet</p>
                  <CreateVisionDialog 
                    projectId={projectId}
                    trigger={
                      <Button variant="outline" className="border-purple-300 text-purple-600 hover:bg-purple-100">
                        <Plus className="h-4 w-4 mr-2" />
                        Create Vision
                      </Button>
                    }
                  />
                </div>
              )}
            </div>

            {/* Goals */}
            <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 rounded-xl p-6 border border-green-200 dark:border-green-700 min-h-[180px]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-green-200 dark:bg-green-800 rounded-lg flex items-center justify-center mr-3">
                    <Target className="h-6 w-6 text-green-600 dark:text-green-300" />
                  </div>
                  <span className="text-lg font-semibold text-green-900 dark:text-green-100">Strategic Goals</span>
                </div>
                <Link href="/strategize">
                  <Badge variant="outline" className="cursor-pointer hover:bg-green-200 dark:hover:bg-green-800 px-3 py-1">View All</Badge>
                </Link>
              </div>
              {goals.length > 0 ? (
                <div className="mt-4">
                  <div className="flex items-baseline mb-3">
                    <span className="text-4xl font-bold text-green-600 dark:text-green-300 mr-2">{goals.length}</span>
                    <span className="text-base text-green-700 dark:text-green-400">active goals</span>
                  </div>
                  <div className="space-y-2">
                    {goals.slice(0, 3).map(goal => {
                      const linkedCount = getLinkedObjectives(goal.id).length;
                      return (
                        <div key={goal.id} className="flex items-center justify-between">
                          <p className="text-base text-green-700 dark:text-green-400">• {goal.title}</p>
                          {linkedCount > 0 && (
                            <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300 text-xs">
                              {linkedCount} objectives →
                            </Badge>
                          )}
                        </div>
                      );
                    })}
                    {goals.length > 3 && (
                      <p className="text-sm text-green-600 dark:text-green-500 font-medium">+{goals.length - 3} more goals</p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-base text-green-600 dark:text-green-400 mb-4">No goals defined yet</p>
                  <Link href="/strategize">
                    <Button variant="outline" className="border-green-300 text-green-600 hover:bg-green-100">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Goals
                    </Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Strategy/Objectives */}
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/30 dark:to-orange-800/30 rounded-xl p-6 border border-orange-200 dark:border-orange-700 min-h-[180px]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-orange-200 dark:bg-orange-800 rounded-lg flex items-center justify-center mr-3">
                    <TrendingUp className="h-6 w-6 text-orange-600 dark:text-orange-300" />
                  </div>
                  <span className="text-lg font-semibold text-orange-900 dark:text-orange-100">Strategy & Objectives</span>
                </div>
                <Link href="/strategize">
                  <Badge variant="outline" className="cursor-pointer hover:bg-orange-200 dark:hover:bg-orange-800 px-3 py-1">View All</Badge>
                </Link>
              </div>
              {objectives.length > 0 ? (
                <div className="mt-4">
                  <div className="flex items-baseline mb-3">
                    <span className="text-4xl font-bold text-orange-600 dark:text-orange-300 mr-2">{objectives.length}</span>
                    <span className="text-base text-orange-700 dark:text-orange-400">strategic objectives</span>
                  </div>
                  <div className="space-y-2">
                    {objectives.slice(0, 3).map(obj => {
                      const linkedProjects = getLinkedProjects(obj.id).length;
                      const linkedMetrics = getLinkedMetrics(obj.id).length;
                      const parentGoal = goals.find(g => g.id === obj.parentGoalId);
                      return (
                        <div key={obj.id} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {parentGoal && (
                              <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 text-xs">
                                ← {parentGoal.title.substring(0, 10)}...
                              </Badge>
                            )}
                            <p className="text-base text-orange-700 dark:text-orange-400">• {obj.title}</p>
                          </div>
                          <div className="flex gap-1">
                            {linkedProjects > 0 && (
                              <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300 text-xs">
                                {linkedProjects} proj →
                              </Badge>
                            )}
                            {linkedMetrics > 0 && (
                              <Badge className="bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300 text-xs">
                                {linkedMetrics} results →
                              </Badge>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    {objectives.length > 3 && (
                      <p className="text-sm text-orange-600 dark:text-orange-500 font-medium">+{objectives.length - 3} more objectives</p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-base text-orange-600 dark:text-orange-400 mb-4">No strategy defined yet</p>
                  <Link href="/strategize">
                    <Button variant="outline" className="border-orange-300 text-orange-600 hover:bg-orange-100">
                      <Plus className="h-4 w-4 mr-2" />
                      Build Strategy
                    </Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Projects */}
            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/30 dark:to-indigo-800/30 rounded-xl p-6 border border-indigo-200 dark:border-indigo-700 min-h-[180px]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-indigo-200 dark:bg-indigo-800 rounded-lg flex items-center justify-center mr-3">
                    <Briefcase className="h-6 w-6 text-indigo-600 dark:text-indigo-300" />
                  </div>
                  <span className="text-lg font-semibold text-indigo-900 dark:text-indigo-100">Projects</span>
                </div>
                <Link href="/execute">
                  <Badge variant="outline" className="cursor-pointer hover:bg-indigo-200 dark:hover:bg-indigo-800 px-3 py-1">View All</Badge>
                </Link>
              </div>
              {projectItems.length > 0 ? (
                <div className="mt-4">
                  <div className="flex items-baseline mb-3">
                    <span className="text-4xl font-bold text-indigo-600 dark:text-indigo-300 mr-2">{projectItems.length}</span>
                    <span className="text-base text-indigo-700 dark:text-indigo-400">active projects</span>
                  </div>
                  <div className="space-y-2">
                    {projectItems.slice(0, 3).map(project => {
                      const parentObj = objectives.find(o => o.id === project.parentGoalId);
                      return (
                        <div key={project.id} className="flex items-center justify-between">
                          <p className="text-base text-indigo-700 dark:text-indigo-400">• {project.title}</p>
                          {parentObj && (
                            <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300 text-xs">
                              ← {parentObj.title.substring(0, 12)}...
                            </Badge>
                          )}
                        </div>
                      );
                    })}
                    {projectItems.length > 3 && (
                      <p className="text-sm text-indigo-600 dark:text-indigo-500 font-medium">+{projectItems.length - 3} more projects</p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-base text-indigo-600 dark:text-indigo-400 mb-4">No projects defined yet</p>
                  <Link href="/strategize">
                    <Button variant="outline" className="border-indigo-300 text-indigo-600 hover:bg-indigo-100">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Projects
                    </Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Results */}
            <div className="bg-gradient-to-br from-teal-50 to-teal-100 dark:from-teal-900/30 dark:to-teal-800/30 rounded-xl p-6 border border-teal-200 dark:border-teal-700 min-h-[180px]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-teal-200 dark:bg-teal-800 rounded-lg flex items-center justify-center mr-3">
                    <Award className="h-6 w-6 text-teal-600 dark:text-teal-300" />
                  </div>
                  <span className="text-lg font-semibold text-teal-900 dark:text-teal-100">Results</span>
                </div>
                <Link href="/deliver">
                  <Badge variant="outline" className="cursor-pointer hover:bg-teal-200 dark:hover:bg-teal-800 px-3 py-1">View All</Badge>
                </Link>
              </div>
              {metrics.length > 0 ? (
                <div className="mt-4">
                  <div className="flex items-baseline mb-3">
                    <span className="text-4xl font-bold text-teal-600 dark:text-teal-300 mr-2">{metrics.length}</span>
                    <span className="text-base text-teal-700 dark:text-teal-400">success metrics</span>
                  </div>
                  <div className="space-y-2">
                    {metrics.slice(0, 3).map(metric => {
                      const parentObj = objectives.find(o => o.id === metric.parentGoalId);
                      return (
                        <div key={metric.id} className="flex items-center justify-between">
                          <p className="text-base text-teal-700 dark:text-teal-400">• {metric.title}</p>
                          {parentObj && (
                            <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300 text-xs">
                              ← {parentObj.title.substring(0, 12)}...
                            </Badge>
                          )}
                        </div>
                      );
                    })}
                    {metrics.length > 3 && (
                      <p className="text-sm text-teal-600 dark:text-teal-500 font-medium">+{metrics.length - 3} more metrics</p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-base text-teal-600 dark:text-teal-400 mb-4">No results tracked yet</p>
                  <Link href="/deliver">
                    <Button variant="outline" className="border-teal-300 text-teal-600 hover:bg-teal-100">
                      <Plus className="h-4 w-4 mr-2" />
                      Track Results
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Assessment Details Dialog */}
      <Dialog open={showAssessmentDetails} onOpenChange={setShowAssessmentDetails}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <BarChart3 className="h-5 w-5 mr-2 text-blue-600" />
              Digital Maturity Assessment Details
            </DialogTitle>
            <DialogDescription>
              Your saved assessment scores across People, Process & Technology
            </DialogDescription>
          </DialogHeader>
          {assessments && assessments.length > 0 ? (
            <div className="space-y-6">
              {/* Overall Score */}
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 rounded-lg p-4 text-center">
                <div className="text-4xl font-bold text-blue-600 dark:text-blue-300 mb-1">{dmi}%</div>
                <p className="text-sm text-blue-700 dark:text-blue-400">Overall Digital Maturity Index</p>
              </div>

              {/* Individual Scores */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-purple-50 dark:bg-purple-900/30 rounded-lg p-4 text-center">
                  <UserCheck className="h-8 w-8 mx-auto mb-2 text-purple-600 dark:text-purple-300" />
                  <div className="text-2xl font-bold text-purple-700 dark:text-purple-200">
                    {assessments[assessments.length - 1].peopleScore || 0}%
                  </div>
                  <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">People</p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/30 rounded-lg p-4 text-center">
                  <Settings className="h-8 w-8 mx-auto mb-2 text-green-600 dark:text-green-300" />
                  <div className="text-2xl font-bold text-green-700 dark:text-green-200">
                    {assessments[assessments.length - 1].processScore || 0}%
                  </div>
                  <p className="text-xs text-green-600 dark:text-green-400 mt-1">Process</p>
                </div>
                <div className="bg-orange-50 dark:bg-orange-900/30 rounded-lg p-4 text-center">
                  <Cpu className="h-8 w-8 mx-auto mb-2 text-orange-600 dark:text-orange-300" />
                  <div className="text-2xl font-bold text-orange-700 dark:text-orange-200">
                    {assessments[assessments.length - 1].technologyScore || 0}%
                  </div>
                  <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">Technology</p>
                </div>
              </div>

              {/* Progress Bars */}
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-purple-700 dark:text-purple-300">People</span>
                    <span className="text-purple-600">{assessments[assessments.length - 1].peopleScore || 0}%</span>
                  </div>
                  <Progress value={assessments[assessments.length - 1].peopleScore || 0} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-green-700 dark:text-green-300">Process</span>
                    <span className="text-green-600">{assessments[assessments.length - 1].processScore || 0}%</span>
                  </div>
                  <Progress value={assessments[assessments.length - 1].processScore || 0} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-orange-700 dark:text-orange-300">Technology</span>
                    <span className="text-orange-600">{assessments[assessments.length - 1].technologyScore || 0}%</span>
                  </div>
                  <Progress value={assessments[assessments.length - 1].technologyScore || 0} className="h-2" />
                </div>
              </div>

              {/* Detailed Analysis */}
              <div className="border-t pt-4 space-y-4">
                <h4 className="font-semibold text-gray-900 dark:text-white">Detailed Analysis</h4>
                
                {/* People Analysis */}
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3">
                  <h5 className="font-medium text-purple-800 dark:text-purple-200 mb-2 flex items-center">
                    <UserCheck className="h-4 w-4 mr-2" />
                    People Assessment
                  </h5>
                  <p className="text-sm text-purple-700 dark:text-purple-300 mb-2">
                    {(assessments[assessments.length - 1].peopleScore || 0) >= 70 
                      ? "Your organization demonstrates strong digital literacy and change readiness. Team members are well-equipped to drive transformation initiatives."
                      : (assessments[assessments.length - 1].peopleScore || 0) >= 40
                      ? "Moderate digital skills are present but training gaps exist. Consider investing in upskilling programs and change management initiatives."
                      : "Significant skill gaps identified. Prioritize digital literacy training and establish a culture of continuous learning."}
                  </p>
                  <div className="text-xs text-purple-600 dark:text-purple-400">
                    <strong>Key Areas:</strong> Digital literacy, change readiness, leadership alignment, skills development
                  </div>
                </div>

                {/* Process Analysis */}
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
                  <h5 className="font-medium text-green-800 dark:text-green-200 mb-2 flex items-center">
                    <Settings className="h-4 w-4 mr-2" />
                    Process Assessment
                  </h5>
                  <p className="text-sm text-green-700 dark:text-green-300 mb-2">
                    {(assessments[assessments.length - 1].processScore || 0) >= 70 
                      ? "Well-optimized processes with strong automation and standardization. Business workflows support digital operations effectively."
                      : (assessments[assessments.length - 1].processScore || 0) >= 40
                      ? "Some processes are digitized but inconsistencies remain. Focus on standardizing workflows and eliminating manual bottlenecks."
                      : "Legacy processes hinder transformation. Recommend process mapping, automation opportunities, and workflow redesign."}
                  </p>
                  <div className="text-xs text-green-600 dark:text-green-400">
                    <strong>Key Areas:</strong> Workflow automation, process standardization, efficiency metrics, integration capabilities
                  </div>
                </div>

                {/* Technology Analysis */}
                <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-3">
                  <h5 className="font-medium text-orange-800 dark:text-orange-200 mb-2 flex items-center">
                    <Cpu className="h-4 w-4 mr-2" />
                    Technology Assessment
                  </h5>
                  <p className="text-sm text-orange-700 dark:text-orange-300 mb-2">
                    {(assessments[assessments.length - 1].technologyScore || 0) >= 70 
                      ? "Modern technology stack with cloud-native solutions and robust data infrastructure. Systems support scalability and innovation."
                      : (assessments[assessments.length - 1].technologyScore || 0) >= 40
                      ? "Mixed technology landscape with some legacy systems. Consider modernization roadmap and cloud migration strategies."
                      : "Outdated infrastructure limits digital capabilities. Urgent need for technology modernization and architecture review."}
                  </p>
                  <div className="text-xs text-orange-600 dark:text-orange-400">
                    <strong>Key Areas:</strong> Infrastructure modernization, cloud adoption, data analytics, cybersecurity, integration platforms
                  </div>
                </div>

                {/* Overall Recommendation */}
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-700">
                  <h5 className="font-medium text-blue-800 dark:text-blue-200 mb-2">Overall Recommendation</h5>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    {(dmi || 0) >= 70 
                      ? "Your organization is digitally mature and well-positioned for advanced transformation initiatives. Focus on innovation and competitive differentiation."
                      : (dmi || 0) >= 40
                      ? "Good foundation established. Prioritize closing gaps in your weakest areas while building on existing strengths to accelerate transformation."
                      : "Fundamental transformation needed. Start with foundational capabilities, build digital literacy, and create a phased modernization roadmap."}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <Link href="/assess" className="flex-1">
                  <Button variant="outline" className="w-full">
                    Retake Assessment
                  </Button>
                </Link>
                <Button onClick={() => setShowAssessmentDetails(false)} className="flex-1">
                  Close
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <p className="text-gray-500">No assessment data available</p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Master Vision Details Dialog */}
      <Dialog open={showVisionDetails} onOpenChange={setShowVisionDetails}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <Eye className="h-5 w-5 mr-2 text-purple-600" />
              Master Vision Details
            </DialogTitle>
            <DialogDescription>
              Your organization's digital transformation vision and strategic direction
            </DialogDescription>
          </DialogHeader>
          {masterVisions && masterVisions.length > 0 ? (
            <div className="space-y-6">
              {/* Vision Title */}
              <div className="bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/30 dark:to-purple-800/30 rounded-lg p-4">
                <h3 className="text-2xl font-bold text-purple-800 dark:text-purple-200 mb-2">
                  {masterVisions[0].title}
                </h3>
                <Badge className="bg-purple-200 text-purple-800 dark:bg-purple-700 dark:text-purple-200">
                  Priority: {masterVisions[0].priority || 'high'}
                </Badge>
              </div>

              {/* Vision Statement */}
              <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-purple-200 dark:border-purple-700">
                <h4 className="font-semibold text-purple-800 dark:text-purple-200 mb-2 flex items-center">
                  <Target className="h-4 w-4 mr-2" />
                  Vision Statement
                </h4>
                <p className="text-gray-700 dark:text-gray-300 italic text-lg leading-relaxed">
                  "{masterVisions[0].visionStatement}"
                </p>
              </div>

              {/* Description */}
              {masterVisions[0].description && (
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-purple-200 dark:border-purple-700">
                  <h4 className="font-semibold text-purple-800 dark:text-purple-200 mb-2">Description</h4>
                  <p className="text-gray-700 dark:text-gray-300">
                    {masterVisions[0].description}
                  </p>
                </div>
              )}

              {/* Strategic Hierarchy Overview */}
              <div className="border-t pt-4">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Strategic Hierarchy</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-green-50 dark:bg-green-900/30 rounded-lg p-3 text-center">
                    <Target className="h-6 w-6 mx-auto mb-1 text-green-600 dark:text-green-300" />
                    <div className="text-2xl font-bold text-green-700 dark:text-green-200">{goals.length}</div>
                    <p className="text-xs text-green-600 dark:text-green-400">Goals</p>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-3 text-center">
                    <TrendingUp className="h-6 w-6 mx-auto mb-1 text-blue-600 dark:text-blue-300" />
                    <div className="text-2xl font-bold text-blue-700 dark:text-blue-200">{objectives.length}</div>
                    <p className="text-xs text-blue-600 dark:text-blue-400">Objectives</p>
                  </div>
                  <div className="bg-orange-50 dark:bg-orange-900/30 rounded-lg p-3 text-center">
                    <Activity className="h-6 w-6 mx-auto mb-1 text-orange-600 dark:text-orange-300" />
                    <div className="text-2xl font-bold text-orange-700 dark:text-orange-200">
                      {visionGoals?.filter(g => g.type === 'metric').length || 0}
                    </div>
                    <p className="text-xs text-orange-600 dark:text-orange-400">Metrics</p>
                  </div>
                  <div className="bg-indigo-50 dark:bg-indigo-900/30 rounded-lg p-3 text-center">
                    <Compass className="h-6 w-6 mx-auto mb-1 text-indigo-600 dark:text-indigo-300" />
                    <div className="text-2xl font-bold text-indigo-700 dark:text-indigo-200">
                      {visionGoals?.filter(g => g.type === 'project').length || 0}
                    </div>
                    <p className="text-xs text-indigo-600 dark:text-indigo-400">Projects</p>
                  </div>
                </div>
              </div>

              {/* Goals List */}
              {goals.length > 0 && (
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                  <h4 className="font-semibold text-green-800 dark:text-green-200 mb-3 flex items-center">
                    <Target className="h-4 w-4 mr-2" />
                    Strategic Goals
                  </h4>
                  <div className="space-y-2">
                    {goals.map((goal) => (
                      <div key={goal.id} className="bg-white dark:bg-gray-800 p-3 rounded border border-green-200 dark:border-green-700">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-gray-900 dark:text-white">{goal.title}</span>
                          <Badge variant="outline" className="text-xs">
                            {goal.priority}
                          </Badge>
                        </div>
                        {goal.description && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{goal.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Objectives List */}
              {objectives.length > 0 && (
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                  <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-3 flex items-center">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Key Objectives
                  </h4>
                  <div className="space-y-2">
                    {objectives.slice(0, 5).map((obj) => (
                      <div key={obj.id} className="bg-white dark:bg-gray-800 p-3 rounded border border-blue-200 dark:border-blue-700">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-gray-900 dark:text-white">{obj.title}</span>
                          <Badge variant="outline" className="text-xs">
                            {obj.status}
                          </Badge>
                        </div>
                        {obj.description && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{obj.description}</p>
                        )}
                      </div>
                    ))}
                    {objectives.length > 5 && (
                      <p className="text-sm text-blue-600 dark:text-blue-400 font-medium text-center">
                        +{objectives.length - 5} more objectives
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <Link href="/strategize" className="flex-1">
                  <Button variant="outline" className="w-full">
                    Edit Vision & Goals
                  </Button>
                </Link>
                <Button onClick={() => setShowVisionDetails(false)} className="flex-1">
                  Close
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <p className="text-gray-500">No master vision defined yet</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
