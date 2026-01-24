import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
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
  BarChart3
} from "lucide-react";
import type { MasterVision, VisionGoal, Assessment } from "@shared/schema";

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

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

  

  const projectId = 2;

  const { data: masterVisions } = useQuery<MasterVision[]>({
    queryKey: [`/api/projects/${projectId}/master-visions`],
    enabled: !!projectId && isAuthenticated,
  });

  const { data: visionGoals } = useQuery<VisionGoal[]>({
    queryKey: [`/api/master-visions/${masterVisions?.[0]?.id}/goals`],
    enabled: !!masterVisions?.[0]?.id,
  });

  const { data: assessments } = useQuery<Assessment[]>({
    queryKey: [`/api/projects/${projectId}/assessments`],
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
      {/* Header */}
      <div className="flex justify-between items-center font-extrabold">
        <div>
          <p className="text-gray-600 dark:text-gray-300">Your vision’s lever. Your transformation’s fulcrum. Evolve.  Disrupt.  ASCEND.</p>
        </div>
        <CreateVisionDialog 
          projectId={projectId}
          trigger={
            <Button className="bg-primary text-white hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              New Vision
            </Button>
          }
        />
      </div>
      {/* ASCEND Framework Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="h-5 w-5 mr-2" />
            ASCEND Framework Steps:
          </CardTitle>
          <CardDescription>Six structured phases to help you drive towards a successful transformation journey and create real value.  </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* DMI Score */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <BarChart3 className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-2" />
                  <span className="font-semibold text-blue-900 dark:text-blue-100">DMI Score</span>
                </div>
                <Link href="/assess">
                  <Badge variant="outline" className="cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-800">View</Badge>
                </Link>
              </div>
              {dmi !== null ? (
                <div>
                  <div className="text-4xl font-bold text-blue-600 dark:text-blue-300 mb-2">{dmi}%</div>
                  <Progress value={dmi} className="h-2" />
                  <p className="text-xs text-blue-700 dark:text-blue-400 mt-2">Digital Maturity Index</p>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-blue-600 dark:text-blue-400 mb-2">No assessment yet</p>
                  <Link href="/assess">
                    <Button size="sm" variant="outline" className="border-blue-300 text-blue-600">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Start Assessment
                    </Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Master Vision */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/30 dark:to-purple-800/30 rounded-lg p-4 border border-purple-200 dark:border-purple-700">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <Eye className="h-5 w-5 text-purple-600 dark:text-purple-400 mr-2" />
                  <span className="font-semibold text-purple-900 dark:text-purple-100">Vision</span>
                </div>
                <Link href="/strategize">
                  <Badge variant="outline" className="cursor-pointer hover:bg-purple-100 dark:hover:bg-purple-800">View</Badge>
                </Link>
              </div>
              {masterVisions && masterVisions.length > 0 ? (
                <div>
                  <p className="font-medium text-purple-800 dark:text-purple-200 mb-1 truncate">{masterVisions[0].title}</p>
                  <p className="text-sm text-purple-600 dark:text-purple-400 italic line-clamp-2">"{masterVisions[0].visionStatement}"</p>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-purple-600 dark:text-purple-400 mb-2">No vision defined</p>
                  <CreateVisionDialog 
                    projectId={projectId}
                    trigger={
                      <Button size="sm" variant="outline" className="border-purple-300 text-purple-600">
                        <Plus className="h-3 w-3 mr-1" />
                        Create Vision
                      </Button>
                    }
                  />
                </div>
              )}
            </div>

            {/* Goals */}
            <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 rounded-lg p-4 border border-green-200 dark:border-green-700">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <Target className="h-5 w-5 text-green-600 dark:text-green-400 mr-2" />
                  <span className="font-semibold text-green-900 dark:text-green-100">Goals</span>
                </div>
                <Link href="/strategize">
                  <Badge variant="outline" className="cursor-pointer hover:bg-green-100 dark:hover:bg-green-800">View</Badge>
                </Link>
              </div>
              {goals.length > 0 ? (
                <div className="space-y-2">
                  <div className="text-3xl font-bold text-green-600 dark:text-green-300">{goals.length}</div>
                  <div className="space-y-1">
                    {goals.slice(0, 2).map(goal => (
                      <p key={goal.id} className="text-sm text-green-700 dark:text-green-400 truncate">• {goal.title}</p>
                    ))}
                    {goals.length > 2 && (
                      <p className="text-xs text-green-600 dark:text-green-500">+{goals.length - 2} more</p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-green-600 dark:text-green-400 mb-2">No goals defined</p>
                  <Link href="/strategize">
                    <Button size="sm" variant="outline" className="border-green-300 text-green-600">
                      <Plus className="h-3 w-3 mr-1" />
                      Add Goals
                    </Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Strategy/Objectives */}
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/30 dark:to-orange-800/30 rounded-lg p-4 border border-orange-200 dark:border-orange-700">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <TrendingUp className="h-5 w-5 text-orange-600 dark:text-orange-400 mr-2" />
                  <span className="font-semibold text-orange-900 dark:text-orange-100">Strategy</span>
                </div>
                <Link href="/strategize">
                  <Badge variant="outline" className="cursor-pointer hover:bg-orange-100 dark:hover:bg-orange-800">View</Badge>
                </Link>
              </div>
              {objectives.length > 0 ? (
                <div className="space-y-2">
                  <div className="text-3xl font-bold text-orange-600 dark:text-orange-300">{objectives.length}</div>
                  <p className="text-sm text-orange-700 dark:text-orange-400">Strategic objectives</p>
                  <div className="flex items-center space-x-2">
                    <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 text-xs">
                      {visionGoals?.filter(g => g.priority === 'high').length || 0} High Priority
                    </Badge>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-orange-600 dark:text-orange-400 mb-2">No strategy defined</p>
                  <Link href="/strategize">
                    <Button size="sm" variant="outline" className="border-orange-300 text-orange-600">
                      <Plus className="h-3 w-3 mr-1" />
                      Build Strategy
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Assessment</CardTitle>
            <CardDescription>Evaluate digital maturity</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/assess">
              <Button className="w-full">
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Start Assessment
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Build Roadmap</CardTitle>
            <CardDescription>Create evolution strategy</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/strategize">
              <Button className="w-full">
                <Target className="h-4 w-4 mr-2" />
                Create Roadmap
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Track Progress</CardTitle>
            <CardDescription>Monitor transformation</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/deliver">
              <Button className="w-full">
                <Trophy className="h-4 w-4 mr-2" />
                View Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
