import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSelectedProject } from "@/hooks/useSelectedProject";
import { CreateVisionDialog } from "./create-vision-dialog";
import { Button } from "@/components/ui/button";
import { Plus, Building } from "lucide-react";
import type { Project } from "@shared/schema";

interface ProjectSelectorProps {
  className?: string;
}

export function ProjectSelector({ className }: ProjectSelectorProps) {
  const { selectedProject, selectProject, projects, hasProjects } = useSelectedProject();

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
          <CreateVisionDialog>
            <Button className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Project
            </Button>
          </CreateVisionDialog>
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
            Current Project
          </div>
          <CreateVisionDialog>
            <Button variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-1" />
              New
            </Button>
          </CreateVisionDialog>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Select
          value={selectedProject?.id?.toString() || ""}
          onValueChange={(value) => {
            const project = projects.find((p: Project) => p.id.toString() === value);
            if (project) {
              selectProject(project);
            }
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select a project..." />
          </SelectTrigger>
          <SelectContent>
            {projects.map((project: Project) => (
              <SelectItem key={project.id} value={project.id.toString()}>
                <div className="flex items-center justify-between w-full">
                  <span className="truncate">{project.name}</span>
                  <Badge 
                    className={`ml-2 text-xs ${getPhaseColor(project.currentPhase || 'assess')}`}
                    variant="outline"
                  >
                    {(project.currentPhase || 'assess').charAt(0).toUpperCase() + (project.currentPhase || 'assess').slice(1)}
                  </Badge>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {selectedProject && (
          <div className="space-y-2">
            <div className="text-sm text-gray-600 dark:text-gray-300">
              {selectedProject.description}
            </div>
            <div className="flex items-center space-x-2">
              <Badge className={getPhaseColor(selectedProject.currentPhase || 'assess')}>
                Current Phase: {(selectedProject.currentPhase || 'assess').charAt(0).toUpperCase() + (selectedProject.currentPhase || 'assess').slice(1)}
              </Badge>
              {selectedProject.organizationId && (
                <Badge variant="outline">
                  Org: {selectedProject.organizationId}
                </Badge>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}