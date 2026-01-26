import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProjectSelector } from "@/components/project/project-selector";
import { useSelectedProject } from "@/hooks/useSelectedProject";
import { Play } from "lucide-react";
import ProcessMapping from "@/components/execute/process-mapping";
import SolutionDesign from "@/components/execute/solution-design";
import ProjectCharter from "@/components/execute/project-charter";
import OKRTracker from "@/components/execute/okr-tracker";
import TaskManagement from "@/components/execute/task-management";
import RFQAndSoW from "@/components/execute/rfq-and-sow";

export default function Execute() {
  const { selectedProject } = useSelectedProject();
  
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center justify-center w-12 h-12 bg-primary text-white rounded-lg">
          <Play className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Execute Phase</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Mission understanding, solution design, and project implementation
          </p>
          {selectedProject && (
            <p className="text-sm text-primary mt-1">
              Project: {selectedProject.name}
            </p>
          )}
        </div>
      </div>

      {/* Progress Indicator */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Phase Progress</h2>
            <span className="text-sm text-gray-500">Step 4 of 6</span>
          </div>
          <Progress value={66.67} className="mb-2" />
          <div className="flex justify-between text-xs text-gray-500">
            <span>Assess</span>
            <span>Strategize</span>
            <span>Cascade</span>
            <span className="font-semibold text-primary">Execute</span>
            <span>Navigate</span>
            <span>Deliver</span>
          </div>
        </CardContent>
      </Card>

      {/* Project Selector */}
      <ProjectSelector />

      <Tabs defaultValue="process-mapping" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1 h-auto p-1">
          <TabsTrigger value="process-mapping" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
            <span className="hidden sm:inline">Process Mapping</span>
            <span className="sm:hidden">Process</span>
          </TabsTrigger>
          <TabsTrigger value="solution-design" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
            <span className="hidden sm:inline">Solution Design</span>
            <span className="sm:hidden">Solution</span>
          </TabsTrigger>
          <TabsTrigger value="project-charter" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
            <span className="hidden sm:inline">Project Charter</span>
            <span className="sm:hidden">Charter</span>
          </TabsTrigger>
          <TabsTrigger value="okrs" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
            OKRs
          </TabsTrigger>
          <TabsTrigger value="tasks" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
            Tasks
          </TabsTrigger>
          <TabsTrigger value="rfq-sow" className="text-xs sm:text-sm py-2 px-2 sm:px-3">
            <span className="hidden sm:inline">RFQ and SoW</span>
            <span className="sm:hidden">RFQ</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="process-mapping">
          <ProcessMapping />
        </TabsContent>

        <TabsContent value="solution-design">
          <SolutionDesign projectId={selectedProject?.id} />
        </TabsContent>

        <TabsContent value="project-charter">
          <ProjectCharter />
        </TabsContent>

        <TabsContent value="okrs">
          <OKRTracker />
        </TabsContent>

        <TabsContent value="tasks">
          <TaskManagement />
        </TabsContent>

        <TabsContent value="rfq-sow">
          <RFQAndSoW />
        </TabsContent>
      </Tabs>
    </div>
  );
}
