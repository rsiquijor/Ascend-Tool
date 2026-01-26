import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSelectedProject } from "@/hooks/useSelectedProject";
import { CreateVisionDialog } from "./create-vision-dialog";
import { Button } from "@/components/ui/button";
import { Plus, Building, CheckCircle2 } from "lucide-react";
import type { Project } from "@shared/schema";

interface ProjectSelectorProps {
  className?: string;
}

export function ProjectSelector({ className }: ProjectSelectorProps) {
  const { selectedProject, selectProject, projects, hasProjects } = useSelectedProject();
  const projectList = (projects || []) as Project[];

  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case "assess": return "bg-blue-100 text-blue-800";
      case "strategize": return "bg-purple-100 text-purple-800";
      case "cascade": return "bg-green-100 text-green-800";
      case "execute": return "bg-orange-100 text-orange-800";
      case "navigate": return "bg-yellow-100 text-yellow-800";
      case "deliver": return "bg-emerald-100 text-emerald-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (!hasProjects) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Building className="h-5 w-5 mr-2" />
            No Projects Found
          </CardTitle>
          <CardDescription>
            Create your first project to get started with the ASCEND framework
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CreateVisionDialog 
            trigger={
              <Button className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Project
              </Button>
            }
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center">
            <Building className="h-5 w-5 mr-2" />
            All Projects ({projectList.length})
          </div>
          <CreateVisionDialog 
            trigger={
              <Button variant="outline" size="sm">
                <Plus className="h-4 w-4 mr-1" />
                New
              </Button>
            }
          />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projectList.map((project: Project) => {
            const isSelected = selectedProject?.id === project.id;
            return (
              <div
                key={project.id}
                onClick={() => selectProject(project)}
                className={`p-5 rounded-xl border-2 cursor-pointer transition-all hover:shadow-lg hover:scale-[1.02] ${
                  isSelected 
                    ? 'border-purple-500 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/30 dark:to-purple-800/20 shadow-md' 
                    : 'border-gray-200 dark:border-gray-700 hover:border-purple-300 bg-white dark:bg-gray-800'
                }`}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between">
                    <Badge className={getPhaseColor(project.currentPhase || 'assess')}>
                      {(project.currentPhase || 'assess').charAt(0).toUpperCase() + (project.currentPhase || 'assess').slice(1)}
                    </Badge>
                    {isSelected && (
                      <CheckCircle2 className="h-5 w-5 text-purple-600 flex-shrink-0" />
                    )}
                  </div>
                  <div>
                    <h4 className={`font-bold text-lg ${isSelected ? 'text-purple-700 dark:text-purple-300' : 'text-gray-800 dark:text-gray-200'}`}>
                      {project.name}
                    </h4>
                    {project.description && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mt-1">
                        {project.description}
                      </p>
                    )}
                  </div>
                  <div className="text-xs text-gray-400 dark:text-gray-500 mt-auto pt-2 border-t border-gray-100 dark:border-gray-700">
                    {isSelected ? 'Currently Selected' : 'Click to select'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}