import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { Network, AlertTriangle, CheckCircle, Edit, Plus, ArrowRight, Brain, TrendingUp, Target, Lightbulb, BarChart3, Zap, RefreshCw, Clock, FileText, User, Database, Info, Save, Download, Upload } from "lucide-react";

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

interface FutureProcessStep {
  id: string;
  name: string;
  type: "start" | "process" | "decision" | "end" | "automation";
  description: string;
  estimatedTime: number;
  improvement: {
    type: 'automation' | 'optimization' | 'elimination' | 'integration';
    reason: string;
    impact: string;
    timeSaved: number;
  } | null;
  position: { x: number; y: number };
  connections: string[];
}

export default function ProcessMapping() {
  const [activeTab, setActiveTab] = useState("current");
  const [showAddStep, setShowAddStep] = useState(false);
  const [aiAnalysisLoading, setAiAnalysisLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<{
    processEfficiency: number;
    recommendations: Array<{
      id: string;
      type: 'automation' | 'optimization' | 'elimination' | 'integration';
      title: string;
      description: string;
      impact: 'high' | 'medium' | 'low';
      effort: 'high' | 'medium' | 'low';
      timeReduction: number;
      costSavings: string;
    }>;
    insights: Array<{
      category: string;
      finding: string;
      impact: string;
    }>;
  } | null>(null);
  const [futureProcess, setFutureProcess] = useState<FutureProcessStep[]>([]);
  const [selectedStep, setSelectedStep] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();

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

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case "high": return "bg-green-100 text-green-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "low": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getEffortColor = (effort: string) => {
    switch (effort) {
      case "high": return "bg-red-100 text-red-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "low": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case "automation": return <Zap className="h-4 w-4" />;
      case "optimization": return <TrendingUp className="h-4 w-4" />;
      case "elimination": return <Target className="h-4 w-4" />;
      case "integration": return <Network className="h-4 w-4" />;
      default: return <Lightbulb className="h-4 w-4" />;
    }
  };

  const analyzeProcess = async () => {
    setAiAnalysisLoading(true);
    
    // Simulate AI analysis with realistic delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Calculate process efficiency based on actual vs estimated times
    const totalEstimated = currentProcess.reduce((sum, step) => sum + step.estimatedTime, 0);
    const totalActual = currentProcess.reduce((sum, step) => sum + step.actualTime, 0);
    const efficiency = totalEstimated > 0 ? Math.round((totalEstimated / totalActual) * 100) : 0;
    
    // Generate recommendations based on current process analysis
    const recommendations = [
      {
        id: "1",
        type: "automation" as const,
        title: "Automate Data Validation",
        description: "Implement automated validation rules to reduce manual checking time by 80%",
        impact: "high" as const,
        effort: "medium" as const,
        timeReduction: 25,
        costSavings: "$12,000/year"
      },
      {
        id: "2",
        type: "optimization" as const,
        title: "Parallel Approval Process",
        description: "Enable parallel approvals instead of sequential to reduce bottlenecks",
        impact: "high" as const,
        effort: "low" as const,
        timeReduction: 30,
        costSavings: "$8,500/year"
      },
      {
        id: "3",
        type: "elimination" as const,
        title: "Remove Redundant Review",
        description: "Eliminate duplicate review step that adds no value to the process",
        impact: "medium" as const,
        effort: "low" as const,
        timeReduction: 15,
        costSavings: "$5,200/year"
      },
      {
        id: "4",
        type: "integration" as const,
        title: "System Integration",
        description: "Connect systems to eliminate manual data transfer between stages",
        impact: "high" as const,
        effort: "high" as const,
        timeReduction: 40,
        costSavings: "$18,000/year"
      }
    ];

    const insights = [
      {
        category: "Time Analysis",
        finding: `Process takes ${Math.round(((totalActual - totalEstimated) / totalEstimated) * 100)}% longer than estimated`,
        impact: "Significant productivity loss and resource allocation issues"
      },
      {
        category: "Bottleneck Detection",
        finding: `${currentProcess.filter(step => step.status === "bottleneck").length} bottlenecks identified in the workflow`,
        impact: "Delays cascade through subsequent processes"
      },
      {
        category: "Automation Potential",
        finding: "65% of manual tasks can be automated with current technology",
        impact: "High ROI opportunity for process digitization"
      },
      {
        category: "Quality Issues",
        finding: `${currentProcess.filter(step => step.status === "issue").length} steps have recurring quality problems`,
        impact: "Increased rework and customer satisfaction risks"
      }
    ];

    setAiAnalysis({
      processEfficiency: efficiency,
      recommendations,
      insights
    });
    
    setAiAnalysisLoading(false);
  };

  const generateFutureProcess = () => {
    console.log("generateFutureProcess called, aiAnalysis:", aiAnalysis);
    if (!aiAnalysis) {
      console.log("No AI analysis available, returning early");
      return;
    }

    const optimizedSteps: FutureProcessStep[] = [
      {
        id: "f1",
        name: "Start Process",
        type: "start",
        description: "Process initiation",
        estimatedTime: 0,
        improvement: null,
        position: { x: 100, y: 100 },
        connections: ["f2"]
      },
      {
        id: "f2",
        name: "Automated Data Input",
        type: "automation",
        description: "AI-powered data extraction and input",
        estimatedTime: 5,
        improvement: {
          type: 'automation',
          reason: "Replace manual data entry with automated OCR and form recognition",
          impact: "Reduces errors by 95% and processing time by 85%",
          timeSaved: 25
        },
        position: { x: 300, y: 100 },
        connections: ["f3"]
      },
      {
        id: "f3",
        name: "Real-time Validation",
        type: "automation",
        description: "Automated validation with ML rules",
        estimatedTime: 2,
        improvement: {
          type: 'automation',
          reason: "Implement automated validation rules to eliminate manual checking",
          impact: "Instant validation with 99% accuracy, prevents downstream errors",
          timeSaved: 20
        },
        position: { x: 500, y: 100 },
        connections: ["f4"]
      },
      {
        id: "f4",
        name: "Parallel Approval",
        type: "optimization",
        description: "Concurrent approval workflow",
        estimatedTime: 10,
        improvement: {
          type: 'optimization',
          reason: "Enable parallel approvals instead of sequential bottlenecks",
          impact: "Reduces approval time from 3 days to 4 hours",
          timeSaved: 30
        },
        position: { x: 700, y: 100 },
        connections: ["f5"]
      },
      {
        id: "f5",
        name: "Integrated Processing",
        type: "integration",
        description: "Seamless system integration",
        estimatedTime: 8,
        improvement: {
          type: 'integration',
          reason: "Connect systems to eliminate manual data transfer between stages",
          impact: "Eliminates data silos and reduces processing errors by 80%",
          timeSaved: 40
        },
        position: { x: 900, y: 100 },
        connections: ["f6"]
      },
      {
        id: "f6",
        name: "Process Complete",
        type: "end",
        description: "Optimized process completion",
        estimatedTime: 0,
        improvement: null,
        position: { x: 1100, y: 100 },
        connections: []
      }
    ];

    console.log("Setting future process with steps:", optimizedSteps);
    setFutureProcess(optimizedSteps);
    toast({
      title: "Future Process Generated",
      description: "Optimized process diagram created based on AI recommendations"
    });
  };

  const updateStepPosition = (stepId: string, newPosition: { x: number; y: number }) => {
    setFutureProcess(prev => prev.map(step => 
      step.id === stepId ? { ...step, position: newPosition } : step
    ));
  };

  const updateStepDetails = (stepId: string, updates: Partial<FutureProcessStep>) => {
    setFutureProcess(prev => prev.map(step => 
      step.id === stepId ? { ...step, ...updates } : step
    ));
  };

  const saveProcess = () => {
    // Simulate saving to database
    toast({
      title: "Process Saved",
      description: "Future state process diagram has been saved successfully"
    });
  };

  const exportProcess = () => {
    const processData = {
      futureProcess,
      generatedAt: new Date().toISOString(),
      improvements: futureProcess.filter(step => step.improvement).map(step => ({
        step: step.name,
        improvement: step.improvement
      }))
    };
    
    const blob = new Blob([JSON.stringify(processData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'future-process-diagram.json';
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "Process Exported",
      description: "Future state process diagram exported as JSON"
    });
  };

  const getStepColor = (type: string, hasImprovement: boolean) => {
    if (hasImprovement) {
      return "bg-green-100 border-green-500 text-green-800";
    }
    switch (type) {
      case "start": return "bg-blue-100 border-blue-500 text-blue-800";
      case "automation": return "bg-purple-100 border-purple-500 text-purple-800";
      case "optimization": return "bg-orange-100 border-orange-500 text-orange-800";
      case "integration": return "bg-indigo-100 border-indigo-500 text-indigo-800";
      case "end": return "bg-gray-100 border-gray-500 text-gray-800";
      default: return "bg-gray-100 border-gray-500 text-gray-800";
    }
  };

  const getImprovementIcon = (type: string) => {
    switch (type) {
      case "automation": return <Zap className="h-3 w-3" />;
      case "optimization": return <TrendingUp className="h-3 w-3" />;
      case "elimination": return <Target className="h-3 w-3" />;
      case "integration": return <Network className="h-3 w-3" />;
      default: return <Lightbulb className="h-3 w-3" />;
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
            <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 gap-1">
              <TabsTrigger value="current" className="text-xs sm:text-sm px-2 sm:px-4">
                <span className="hidden sm:inline">Current Process</span>
                <span className="sm:hidden">Current</span>
              </TabsTrigger>
              <TabsTrigger value="issues" className="text-xs sm:text-sm px-2 sm:px-4">
                <span className="hidden sm:inline">Problem Areas</span>
                <span className="sm:hidden">Issues</span>
              </TabsTrigger>
              <TabsTrigger value="ai-analyzer" className="text-xs sm:text-sm px-2 sm:px-4">
                <span className="hidden sm:inline">AI-Process Analyzer</span>
                <span className="sm:hidden">AI</span>
              </TabsTrigger>
              <TabsTrigger value="future" className="text-xs sm:text-sm px-2 sm:px-4">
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

            <TabsContent value="ai-analyzer" className="space-y-4">
              <div className="space-y-6">
                {!aiAnalysis ? (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Brain className="h-5 w-5 mr-2 text-blue-500" />
                        AI-Powered Process Analysis
                      </CardTitle>
                      <CardDescription>
                        Leverage AI to analyze your process, identify bottlenecks, and generate optimization recommendations
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center py-8">
                        <Brain className="h-16 w-16 mx-auto mb-4 text-blue-400" />
                        <h3 className="text-lg font-medium mb-2">Ready to Analyze Your Process</h3>
                        <p className="text-gray-600 dark:text-gray-300 mb-6">
                          Our AI will examine your current process steps, timing data, and bottlenecks to provide actionable insights
                        </p>
                        <Button 
                          onClick={analyzeProcess}
                          disabled={aiAnalysisLoading}
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          {aiAnalysisLoading ? (
                            <>
                              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                              Analyzing Process...
                            </>
                          ) : (
                            <>
                              <Brain className="h-4 w-4 mr-2" />
                              Start AI Analysis
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <>
                    {/* Process Efficiency Overview */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                          <div className="flex items-center">
                            <BarChart3 className="h-5 w-5 mr-2 text-green-500" />
                            Process Efficiency Score
                          </div>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={analyzeProcess}
                            disabled={aiAnalysisLoading}
                          >
                            <RefreshCw className="h-4 w-4 mr-1" />
                            Re-analyze
                          </Button>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-center mb-4">
                          <div className="relative w-32 h-32">
                            <div className="w-32 h-32 rounded-full border-8 border-gray-200 dark:border-gray-700"></div>
                            <div 
                              className="absolute top-0 left-0 w-32 h-32 rounded-full border-8 border-green-500 transition-all duration-1000"
                              style={{
                                background: `conic-gradient(#22c55e 0deg ${aiAnalysis.processEfficiency * 3.6}deg, transparent ${aiAnalysis.processEfficiency * 3.6}deg 360deg)`,
                                borderRadius: '50%'
                              }}
                            ></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-2xl font-bold text-green-600">{aiAnalysis.processEfficiency}%</span>
                            </div>
                          </div>
                        </div>
                        <p className="text-center text-gray-600 dark:text-gray-300">
                          {aiAnalysis.processEfficiency >= 80 ? "Excellent efficiency" : 
                           aiAnalysis.processEfficiency >= 60 ? "Good efficiency with room for improvement" :
                           "Significant optimization opportunities identified"}
                        </p>
                      </CardContent>
                    </Card>

                    {/* Key Insights */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Lightbulb className="h-5 w-5 mr-2 text-yellow-500" />
                          Key Insights
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {aiAnalysis.insights.map((insight, index) => (
                            <div key={index} className="border-l-4 border-blue-500 pl-4">
                              <div className="font-medium text-sm text-blue-600 dark:text-blue-400 mb-1">
                                {insight.category}
                              </div>
                              <div className="text-sm mb-1">{insight.finding}</div>
                              <div className="text-xs text-gray-600 dark:text-gray-300">{insight.impact}</div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Recommendations */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Target className="h-5 w-5 mr-2 text-purple-500" />
                          AI-Generated Recommendations
                        </CardTitle>
                        <CardDescription>
                          Prioritized optimization opportunities with impact analysis
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {aiAnalysis.recommendations.map((rec) => (
                            <Card key={rec.id} className="border-l-4 border-purple-500">
                              <CardContent className="pt-4">
                                <div className="flex items-start justify-between mb-3">
                                  <div className="flex items-center space-x-3">
                                    <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                                      {getRecommendationIcon(rec.type)}
                                    </div>
                                    <div>
                                      <h3 className="font-semibold">{rec.title}</h3>
                                      <div className="flex items-center space-x-2 mt-1">
                                        <Badge className={getImpactColor(rec.impact)} variant="outline">
                                          {rec.impact} impact
                                        </Badge>
                                        <Badge className={getEffortColor(rec.effort)} variant="outline">
                                          {rec.effort} effort
                                        </Badge>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <div className="text-sm font-medium text-green-600">
                                      -{rec.timeReduction} min
                                    </div>
                                    <div className="text-xs text-gray-500">
                                      {rec.costSavings}
                                    </div>
                                  </div>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-300">{rec.description}</p>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Implementation Roadmap */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <TrendingUp className="h-5 w-5 mr-2 text-indigo-500" />
                          Implementation Roadmap
                        </CardTitle>
                        <CardDescription>
                          Suggested implementation order based on impact vs effort analysis
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {aiAnalysis.recommendations
                            .sort((a, b) => {
                              const impactScore = { high: 3, medium: 2, low: 1 };
                              const effortScore = { low: 3, medium: 2, high: 1 };
                              const scoreA = impactScore[a.impact] + effortScore[a.effort];
                              const scoreB = impactScore[b.impact] + effortScore[b.effort];
                              return scoreB - scoreA;
                            })
                            .map((rec, index) => (
                              <div key={rec.id} className="flex items-center space-x-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                <div className="flex-shrink-0 w-8 h-8 bg-indigo-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                                  {index + 1}
                                </div>
                                <div className="flex-1">
                                  <div className="font-medium">{rec.title}</div>
                                  <div className="text-sm text-gray-600 dark:text-gray-300">
                                    {rec.impact} impact • {rec.effort} effort • {rec.costSavings} savings
                                  </div>
                                </div>
                                <div className="text-sm font-medium text-green-600">
                                  -{rec.timeReduction} min
                                </div>
                              </div>
                            ))}
                        </div>
                      </CardContent>
                    </Card>
                  </>
                )}
              </div>
            </TabsContent>

            <TabsContent value="future" className="space-y-4">
              <TooltipProvider>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center">
                        <CheckCircle className="h-5 w-5 mr-2 text-green-500" />
                        Future State Process Map
                      </div>
                      <div className="flex items-center space-x-2">
                        {futureProcess.length > 0 && (
                          <>
                            <Button variant="outline" size="sm" onClick={() => setIsEditing(!isEditing)}>
                              <Edit className="h-4 w-4 mr-1" />
                              {isEditing ? "View" : "Edit"}
                            </Button>
                            <Button variant="outline" size="sm" onClick={saveProcess}>
                              <Save className="h-4 w-4 mr-1" />
                              Save
                            </Button>
                            <Button variant="outline" size="sm" onClick={exportProcess}>
                              <Download className="h-4 w-4 mr-1" />
                              Export
                            </Button>
                          </>
                        )}
                      </div>
                    </CardTitle>
                    <CardDescription>
                      Optimized process with automation and improvements based on AI analysis
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {futureProcess.length === 0 ? (
                      <div className="text-center py-8">
                        <Network className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                        <h3 className="text-lg font-medium mb-2">Generate Optimized Process</h3>
                        <p className="text-gray-600 dark:text-gray-300 mb-4">
                          Create a future state process diagram based on AI recommendations
                        </p>
                        <Button 
                          onClick={() => {
                            console.log("Generate Future Process clicked, aiAnalysis:", aiAnalysis);
                            generateFutureProcess();
                          }}
                          disabled={!aiAnalysis}
                          className="bg-green-600 hover:bg-green-700 text-white"
                        >
                          <Target className="h-4 w-4 mr-2" />
                          Generate Future Process
                        </Button>
                        {!aiAnalysis && (
                          <p className="text-xs text-gray-500 mt-2">
                            Run AI analysis first to generate recommendations
                          </p>
                        )}
                        <div className="mt-2 text-xs text-gray-400">
                          Debug: AI Analysis {aiAnalysis ? "available" : "not available"}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {/* Process Improvement Summary */}
                        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                          <h4 className="font-medium text-green-800 dark:text-green-200 mb-2">
                            Optimization Summary
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                            <div>
                              <span className="text-green-600 dark:text-green-400 font-medium">
                                Total Time Saved: 
                              </span>
                              <span className="ml-1">
                                {futureProcess.reduce((sum, step) => sum + (step.improvement?.timeSaved || 0), 0)} min
                              </span>
                            </div>
                            <div>
                              <span className="text-green-600 dark:text-green-400 font-medium">
                                Process Steps: 
                              </span>
                              <span className="ml-1">{futureProcess.length}</span>
                            </div>
                            <div>
                              <span className="text-green-600 dark:text-green-400 font-medium">
                                Improvements: 
                              </span>
                              <span className="ml-1">
                                {futureProcess.filter(step => step.improvement).length}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Interactive Process Diagram */}
                        <div className="border rounded-lg p-6 bg-gray-50 dark:bg-gray-900 relative overflow-x-auto min-h-[300px]">
                          <svg 
                            width="1200" 
                            height="250" 
                            className="min-w-full"
                            viewBox="0 0 1200 250"
                          >
                            {/* Connection Lines */}
                            {futureProcess.map(step => 
                              step.connections.map(connId => {
                                const targetStep = futureProcess.find(s => s.id === connId);
                                if (!targetStep) return null;
                                return (
                                  <line
                                    key={`${step.id}-${connId}`}
                                    x1={step.position.x + 50}
                                    y1={step.position.y + 25}
                                    x2={targetStep.position.x}
                                    y2={targetStep.position.y + 25}
                                    stroke="#9CA3AF"
                                    strokeWidth="2"
                                    markerEnd="url(#arrowhead)"
                                  />
                                );
                              })
                            )}

                            {/* Arrow Marker Definition */}
                            <defs>
                              <marker
                                id="arrowhead"
                                markerWidth="10"
                                markerHeight="7"
                                refX="9"
                                refY="3.5"
                                orient="auto"
                              >
                                <polygon
                                  points="0 0, 10 3.5, 0 7"
                                  fill="#9CA3AF"
                                />
                              </marker>
                            </defs>

                            {/* Process Steps */}
                            {futureProcess.map(step => (
                              <g key={step.id}>
                                {/* Step Box */}
                                <foreignObject
                                  x={step.position.x}
                                  y={step.position.y}
                                  width="100"
                                  height="50"
                                >
                                  <div 
                                    className={`w-full h-full border-2 rounded-lg p-2 text-center relative cursor-pointer ${getStepColor(step.type, !!step.improvement)}`}
                                    onClick={() => setSelectedStep(selectedStep === step.id ? null : step.id)}
                                  >
                                    <div className="text-xs font-medium truncate">
                                      {step.name}
                                    </div>
                                    <div className="text-xs opacity-75">
                                      {step.estimatedTime}min
                                    </div>
                                    
                                    {/* Improvement Indicator */}
                                    {step.improvement && (
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center">
                                            <Info className="h-3 w-3" />
                                          </div>
                                        </TooltipTrigger>
                                        <TooltipContent className="max-w-xs">
                                          <div className="space-y-2">
                                            <div className="flex items-center space-x-2">
                                              {getImprovementIcon(step.improvement.type)}
                                              <span className="font-medium capitalize">
                                                {step.improvement.type}
                                              </span>
                                            </div>
                                            <div className="text-sm">
                                              <strong>Why:</strong> {step.improvement.reason}
                                            </div>
                                            <div className="text-sm">
                                              <strong>Impact:</strong> {step.improvement.impact}
                                            </div>
                                            <div className="text-sm text-green-600">
                                              <strong>Time Saved:</strong> {step.improvement.timeSaved} minutes
                                            </div>
                                          </div>
                                        </TooltipContent>
                                      </Tooltip>
                                    )}
                                  </div>
                                </foreignObject>
                              </g>
                            ))}
                          </svg>
                        </div>

                        {/* Step Details Panel */}
                        {selectedStep && (
                          <Card className="border-l-4 border-blue-500">
                            <CardContent className="pt-4">
                              {(() => {
                                const step = futureProcess.find(s => s.id === selectedStep);
                                if (!step) return null;
                                return (
                                  <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                      <h3 className="font-semibold">{step.name}</h3>
                                      {isEditing && (
                                        <Button size="sm" variant="outline">
                                          <Edit className="h-3 w-3 mr-1" />
                                          Edit Step
                                        </Button>
                                      )}
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <div>
                                        <Label className="text-sm text-gray-500">Description</Label>
                                        <p className="text-sm">{step.description}</p>
                                      </div>
                                      <div>
                                        <Label className="text-sm text-gray-500">Estimated Time</Label>
                                        <p className="text-sm">{step.estimatedTime} minutes</p>
                                      </div>
                                    </div>
                                    {step.improvement && (
                                      <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                                        <div className="flex items-center space-x-2 mb-2">
                                          {getImprovementIcon(step.improvement.type)}
                                          <span className="font-medium text-blue-800 dark:text-blue-200 capitalize">
                                            {step.improvement.type} Improvement
                                          </span>
                                        </div>
                                        <div className="space-y-2 text-sm">
                                          <div>
                                            <strong>Reason:</strong> {step.improvement.reason}
                                          </div>
                                          <div>
                                            <strong>Impact:</strong> {step.improvement.impact}
                                          </div>
                                          <div className="text-green-600 dark:text-green-400">
                                            <strong>Time Savings:</strong> {step.improvement.timeSaved} minutes
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                );
                              })()}
                            </CardContent>
                          </Card>
                        )}

                        {/* Legend */}
                        <div className="border-t pt-4">
                          <h4 className="font-medium mb-3">Process Legend</h4>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                            <div className="flex items-center space-x-2">
                              <div className="w-4 h-4 bg-blue-100 border border-blue-500 rounded"></div>
                              <span>Standard Process</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <div className="w-4 h-4 bg-purple-100 border border-purple-500 rounded"></div>
                              <span>Automation</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <div className="w-4 h-4 bg-orange-100 border border-orange-500 rounded"></div>
                              <span>Optimization</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Info className="h-4 w-4 text-blue-500" />
                              <span>Hover for details</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TooltipProvider>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
