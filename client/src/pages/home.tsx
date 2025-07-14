import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
  Activity
} from "lucide-react";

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
