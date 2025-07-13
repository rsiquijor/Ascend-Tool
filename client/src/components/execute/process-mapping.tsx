import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Network, AlertTriangle, CheckCircle, Edit, Plus, ArrowRight } from "lucide-react";

interface ProcessStep {
  id: string;
  name: string;
  type: "start" | "process" | "decision" | "end";
  status: "normal" | "bottleneck" | "issue";
  description: string;
  estimatedTime: number;
  actualTime: number;
  owner: string;
}

export default function ProcessMapping() {
  const [activeTab, setActiveTab] = useState("current");
  const [showAddStep, setShowAddStep] = useState(false);

  const [currentProcess, setCurrentProcess] = useState<ProcessStep[]>([
    {
      id: "1",
      name: "Start Process",
      type: "start",
      status: "normal",
      description: "Process initiation",
      estimatedTime: 0,
      actualTime: 0,
      owner: "System"
    },
    {
      id: "2",
      name: "Input Data",
      type: "process",
      status: "normal",
      description: "Manual data entry by user",
      estimatedTime: 30,
      actualTime: 45,
      owner: "Data Entry Team"
    },
    {
      id: "3",
      name: "Data Validation",
      type: "process",
      status: "bottleneck",
      description: "Validate data accuracy and completeness",
      estimatedTime: 15,
      actualTime: 60,
      owner: "QA Team"
    },
    {
      id: "4",
      name: "Approval Required?",
      type: "decision",
      status: "normal",
      description: "Check if approval is needed",
      estimatedTime: 5,
      actualTime: 5,
      owner: "System"
    },
    {
      id: "5",
      name: "Manager Approval",
      type: "process",
      status: "issue",
      description: "Wait for manager approval",
      estimatedTime: 60,
      actualTime: 4320, // 3 days
      owner: "Manager"
    },
    {
      id: "6",
      name: "Process Complete",
      type: "end",
      status: "normal",
      description: "Process completed successfully",
      estimatedTime: 0,
      actualTime: 0,
      owner: "System"
    }
  ]);

  const problemAreas = [
    {
      id: "1",
      issue: "Manual Data Entry",
      impact: "High error rate, time consuming",
      severity: "critical",
      solution: "Implement automated data capture"
    },
    {
      id: "2",
      issue: "Approval Delays",
      impact: "Average 3-day wait time",
      severity: "high",
      solution: "Implement digital approval workflow"
    },
    {
      id: "3",
      issue: "Data Validation Bottleneck",
      impact: "Process slows down significantly",
      severity: "medium",
      solution: "Automated validation rules"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "normal": return "bg-green-100 text-green-800 border-green-300";
      case "bottleneck": return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "issue": return "bg-red-100 text-red-800 border-red-300";
      default: return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-red-500 text-white";
      case "high": return "bg-orange-500 text-white";
      case "medium": return "bg-yellow-500 text-white";
      case "low": return "bg-green-500 text-white";
      default: return "bg-gray-500 text-white";
    }
  };

  const getStepIcon = (type: string) => {
    switch (type) {
      case "start": return <div className="w-3 h-3 bg-green-500 rounded-full"></div>;
      case "process": return <div className="w-8 h-6 bg-blue-500 rounded"></div>;
      case "decision": return <div className="w-6 h-6 bg-orange-500 transform rotate-45"></div>;
      case "end": return <div className="w-3 h-3 bg-red-500 rounded-full"></div>;
      default: return <div className="w-3 h-3 bg-gray-500 rounded-full"></div>;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Network className="h-5 w-5 mr-2" />
            Business Process Mapping
          </CardTitle>
          <CardDescription>
            Map current processes and identify problem areas through Kaizen and Gemba analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 gap-1">
              <TabsTrigger value="current" className="text-xs sm:text-sm px-2 sm:px-4">
                <span className="hidden sm:inline">Current Process</span>
                <span className="sm:hidden">Current</span>
              </TabsTrigger>
              <TabsTrigger value="issues" className="text-xs sm:text-sm px-2 sm:px-4">
                <span className="hidden sm:inline">Problem Areas</span>
                <span className="sm:hidden">Issues</span>
              </TabsTrigger>
              <TabsTrigger value="future" className="text-xs sm:text-sm px-2 sm:px-4 col-span-2 sm:col-span-1">
                <span className="hidden sm:inline">Future State</span>
                <span className="sm:hidden">Future</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="current" className="space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
                <div className="flex flex-wrap gap-2 sm:space-x-4 sm:gap-0">
                  <div className="flex items-center space-x-1 sm:space-x-2">
                    <div className="w-2 h-2 sm:w-3 sm:h-3 bg-green-500 rounded-full"></div>
                    <span className="text-xs sm:text-sm">Normal</span>
                  </div>
                  <div className="flex items-center space-x-1 sm:space-x-2">
                    <div className="w-2 h-2 sm:w-3 sm:h-3 bg-yellow-500 rounded-full"></div>
                    <span className="text-xs sm:text-sm">Bottleneck</span>
                  </div>
                  <div className="flex items-center space-x-1 sm:space-x-2">
                    <div className="w-2 h-2 sm:w-3 sm:h-3 bg-red-500 rounded-full"></div>
                    <span className="text-xs sm:text-sm">Issue</span>
                  </div>
                </div>
                <Button size="sm" onClick={() => setShowAddStep(true)} className="w-full sm:w-auto">
                  <Plus className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">Add Step</span>
                  <span className="sm:hidden">Add</span>
                </Button>
              </div>

              <div className="bg-gray-50 rounded-lg p-2 sm:p-4">
                <div className="flex items-center space-x-1 sm:space-x-2 overflow-x-auto pb-2">
                  {currentProcess.map((step, index) => (
                    <div key={step.id} className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0">
                      <div className={`border-2 rounded-lg p-2 sm:p-3 min-w-[80px] sm:min-w-[120px] text-center ${getStatusColor(step.status)}`}>
                        <div className="flex justify-center mb-1 sm:mb-2">
                          {getStepIcon(step.type)}
                        </div>
                        <div className="font-medium text-xs sm:text-sm truncate">{step.name}</div>
                        <div className="text-xs mt-1">
                          {step.actualTime > 0 && (
                            <span className={step.actualTime > step.estimatedTime ? "text-red-600" : "text-green-600"}>
                              {step.actualTime}min
                            </span>
                          )}
                        </div>
                      </div>
                      {index < currentProcess.length - 1 && (
                        <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400 flex-shrink-0" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">Process Statistics</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Total Steps:</span>
                      <span className="font-medium">{currentProcess.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Estimated Time:</span>
                      <span className="font-medium">
                        {currentProcess.reduce((sum, step) => sum + step.estimatedTime, 0)} min
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Actual Time:</span>
                      <span className="font-medium text-red-600">
                        {currentProcess.reduce((sum, step) => sum + step.actualTime, 0)} min
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Issues Found:</span>
                      <span className="font-medium text-red-600">
                        {currentProcess.filter(step => step.status === "issue").length}
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Kaizen Observations</h4>
                  <div className="text-sm space-y-1">
                    <div>• Manual processes causing delays</div>
                    <div>• Approval bottlenecks identified</div>
                    <div>• Data validation needs automation</div>
                    <div>• Process documentation outdated</div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="issues" className="space-y-4">
              <div className="space-y-4">
                {problemAreas.map((problem) => (
                  <Card key={problem.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <AlertTriangle className="h-5 w-5 text-red-500" />
                          <h3 className="font-semibold">{problem.issue}</h3>
                        </div>
                        <Badge className={getSeverityColor(problem.severity)}>
                          {problem.severity}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <div className="text-sm text-gray-500 mb-1">Impact</div>
                          <div className="text-sm">{problem.impact}</div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500 mb-1">Proposed Solution</div>
                          <div className="text-sm">{problem.solution}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="future" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <CheckCircle className="h-5 w-5 mr-2 text-green-500" />
                    Future State Process Map
                  </CardTitle>
                  <CardDescription>
                    Optimized process with automation and improvements
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Network className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-500 mb-4">Future state process mapping</p>
                    <p className="text-sm text-gray-400">
                      Design the optimized process flow with automation
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
