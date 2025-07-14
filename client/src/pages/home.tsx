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
  ArrowRight,
  Activity
} from "lucide-react";
import type { Project } from "@shared/schema";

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

  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects"],
    enabled: isAuthenticated,
    retry: false,
  });

  const phases = [
    { name: "Assess", icon: CheckCircle2, color: "text-primary", description: "Digital Maturity Index" },
    { name: "Strategize", icon: Target, color: "text-secondary", description: "Evolution Roadmap" },
    { name: "Cascade", icon: Users, color: "text-accent", description: "Stakeholder Communication" },
    { name: "Execute", icon: Play, color: "text-primary", description: "Project Implementation" },
    { name: "Navigate", icon: Compass, color: "text-warning", description: "Issue Resolution" },
    { name: "Deliver", icon: Trophy, color: "text-success", description: "Value Dashboard" },
  ];

  const getPhaseProgress = (phase: string) => {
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

  const openProject = (project: Project) => {
    console.log("Opening project:", project);
    
    // Store selected project in localStorage for access across pages
    localStorage.setItem('selectedProject', JSON.stringify(project));
    
    // Navigate to the project's current phase
    const phase = project.currentPhase || "assess";
    const targetUrl = `/${phase}?project=${project.id}`;
    
    console.log("Navigating to:", targetUrl);
    setLocation(targetUrl);
    
    toast({
      title: "Project Opened",
      description: `Opening ${project.name} in ${phase} phase`
    });
  };

  if (isLoading || projectsLoading) {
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
        <CreateVisionDialog>
          <Button className="bg-primary text-white hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            New Vision
          </Button>
        </CreateVisionDialog>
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {phases.map((phase, index) => {
              const Icon = phase.icon;
              return (
                <Link key={phase.name} href={`/${phase.name.toLowerCase()}`}>
                  <div className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                    <div className="flex items-center mb-2">
                      <Icon className={`h-5 w-5 mr-2 ${phase.color}`} />
                      <span className="font-medium">{index + 1}. {phase.name}</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300">{phase.description}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </CardContent>
      </Card>
      {/* Active Projects */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Active Projects</CardTitle>
              <CardDescription>Your current digital transformation initiatives</CardDescription>
            </div>
            <Button variant="outline" size="sm">
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {projects && projects.length > 0 ? (
            <div className="space-y-4">
              {projects.slice(0, 3).map((project: Project) => (
                <div key={project.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <h3 className="font-semibold">{project.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">{project.description}</p>
                    <div className="flex items-center space-x-4">
                      <Badge variant="secondary">{project.currentPhase}</Badge>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500">Progress</span>
                        <Progress value={getPhaseProgress(project.currentPhase || "assess")} className="w-20" />
                        <span className="text-sm text-gray-500">{Math.round(getPhaseProgress(project.currentPhase || "assess"))}%</span>
                      </div>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => openProject(project)}
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-gray-500 dark:text-gray-400 mb-4">
                <Target className="h-12 w-12 mx-auto mb-2" />
                <p>No projects yet</p>
              </div>
              <CreateVisionDialog>
                <Button className="bg-primary text-white hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Vision
                </Button>
              </CreateVisionDialog>
            </div>
          )}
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
