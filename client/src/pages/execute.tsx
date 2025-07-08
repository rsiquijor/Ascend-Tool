import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Play } from "lucide-react";
import ProcessMapping from "@/components/execute/process-mapping";
import SolutionDesign from "@/components/execute/solution-design";
import ProjectCharter from "@/components/execute/project-charter";
import OKRTracker from "@/components/execute/okr-tracker";
import TaskManagement from "@/components/execute/task-management";

export default function Execute() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center justify-center w-12 h-12 bg-primary text-white rounded-lg">
          <Play className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Execute Phase</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Mission understanding, solution design, and project implementation
          </p>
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

      <Tabs defaultValue="process-mapping" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="process-mapping">Process Mapping</TabsTrigger>
          <TabsTrigger value="solution-design">Solution Design</TabsTrigger>
          <TabsTrigger value="project-charter">Project Charter</TabsTrigger>
          <TabsTrigger value="okrs">OKRs</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
        </TabsList>

        <TabsContent value="process-mapping">
          <ProcessMapping />
        </TabsContent>

        <TabsContent value="solution-design">
          <SolutionDesign />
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
      </Tabs>
    </div>
  );
}
