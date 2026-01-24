import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Users, Settings, Monitor, BarChart3, Star, Save } from "lucide-react";
import AssessmentForm from "@/components/assessment/assessment-form";
import { AssessmentHeatmap } from "@/components/assessment/assessment-heatmap";
import { AIRecommendations } from "@/components/recommendations/ai-recommendations";

interface AssessmentScores {
  people: number;
  processes: number;
  technology: number;
  overall: number;
}

export default function Assess() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeSection, setActiveSection] = useState<"overview" | "assessment" | "results">("overview");
  const [assessmentResults, setAssessmentResults] = useState<AssessmentScores | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  
  // Get user's projects dynamically
  const { data: projects } = useQuery<any[]>({
    queryKey: ['/api/projects'],
  });
  
  const projectId = projects?.[0]?.id;

  const saveAssessmentMutation = useMutation({
    mutationFn: async (scores: AssessmentScores) => {
      // Create a project if none exists
      let targetProjectId = projectId;
      if (!targetProjectId) {
        const projectRes = await apiRequest("/api/projects", {
          method: "POST",
          body: JSON.stringify({ name: "My Project" }),
        });
        const newProject = await projectRes.json() as { id: number };
        targetProjectId = newProject.id;
      }
      
      return apiRequest(`/api/assessments`, {
        method: "POST",
        body: JSON.stringify({
          projectId: targetProjectId,
          peopleScore: scores.people,
          processScore: scores.processes,
          technologyScore: scores.technology,
          overallScore: scores.overall
        })
      });
    },
    onSuccess: () => {
      setIsSaved(true);
      queryClient.invalidateQueries({ queryKey: ['/api/projects'] });
      if (projectId) {
        queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'assessments'] });
      }
      toast({
        title: "Assessment Saved",
        description: "Your Digital Maturity Index has been saved and will appear on your dashboard.",
      });
    },
    onError: (error) => {
      toast({
        title: "Save Failed",
        description: "Could not save your assessment. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleAssessmentComplete = (results: AssessmentScores) => {
    setAssessmentResults(results);
    setActiveSection("results");
    setIsSaved(false);
  };
  
  const handleSaveAssessment = () => {
    if (assessmentResults) {
      saveAssessmentMutation.mutate(assessmentResults);
    }
  };

  // Convert percentage score to star rating (1-5 stars)
  const getStarRating = (score: number) => {
    return Math.round((score / 100) * 5);
  };

  // Render star rating component
  const StarRating = ({ score }: { score: number }) => {
    const starCount = getStarRating(score);
    const stars = [];
    
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`h-6 w-6 ${
            i < starCount 
              ? "text-yellow-400 fill-yellow-400" 
              : "text-gray-300 dark:text-gray-600"
          }`}
        />
      );
    }
    
    return (
      <div className="flex items-center space-x-1">
        {stars}
        <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
          ({starCount}/5 stars)
        </span>
      </div>
    );
  };

  const sections = [
    {
      id: "people",
      title: "People",
      icon: Users,
      description: "Digital skills, training, and cultural readiness",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      id: "processes",
      title: "Processes",
      icon: Settings,
      description: "Workflow automation and optimization",
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      id: "technology",
      title: "Technology",
      icon: Monitor,
      description: "Infrastructure, systems, and digital tools",
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center justify-center w-12 h-12 bg-primary text-white rounded-lg">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Assess Phase</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Evaluate your organization's current digital maturity level
          </p>
        </div>
      </div>
      {/* Progress Indicator */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Phase Progress</h2>
            <span className="text-sm text-gray-500">Step 1 of 6</span>
          </div>
          <Progress value={16.67} className="mb-2" />
          <div className="flex justify-between text-xs text-gray-500">
            <span className="font-semibold text-primary">Assess</span>
            <span>Strategize</span>
            <span>Cascade</span>
            <span>Execute</span>
            <span>Navigate</span>
            <span>Deliver</span>
          </div>
        </CardContent>
      </Card>
      {/* Navigation */}
      <div className="flex space-x-4">
        <Button
          variant={activeSection === "overview" ? "default" : "outline"}
          onClick={() => setActiveSection("overview")}
        >
          Overview
        </Button>
        <Button
          variant={activeSection === "assessment" ? "default" : "outline"}
          onClick={() => setActiveSection("assessment")}
        >
          Assessment
        </Button>
        <Button
          variant={activeSection === "results" ? "default" : "outline"}
          onClick={() => setActiveSection("results")}
        >
          Results
        </Button>
      </div>
      {/* Overview Section */}
      {activeSection === "overview" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                Digital Maturity Assessment
              </CardTitle>
              <CardDescription>
                Evaluate your organization's digital readiness across three key dimensions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {sections.map((section) => {
                  const Icon = section.icon;
                  return (
                    <div key={section.id} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                      <div className={`rounded-full p-3 w-12 h-12 ${section.bgColor} mb-4`}>
                        <Icon className={`h-6 w-6 ${section.color}`} />
                      </div>
                      <h3 className="font-semibold text-lg mb-2">{section.title}</h3>
                      <p className="text-gray-600 dark:text-gray-300 text-sm">
                        {section.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Assessment Process</CardTitle>
              <CardDescription>
                How the digital maturity assessment works
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-primary text-white rounded-full text-sm font-semibold">
                    1
                  </div>
                  <div>
                    <h4 className="font-semibold">Complete Questionnaire</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Answer questions about your current digital capabilities across People, Processes, and Technology
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-primary text-white rounded-full text-sm font-semibold">
                    2
                  </div>
                  <div>
                    <h4 className="font-semibold">Weighted Scoring</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Responses are scored using weighted algorithms to calculate maturity levels
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-primary text-white rounded-full text-sm font-semibold">
                    3
                  </div>
                  <div>
                    <h4 className="font-semibold">DMI Synthesis</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Receive your Digital Maturity Index with detailed recommendations
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-center space-x-4">
            <Button 
              size="lg" 
              className="bg-primary text-white hover:bg-blue-700"
              onClick={() => setActiveSection("assessment")}
            >
              Start Assessment
            </Button>
          </div>
        </div>
      )}
      {/* Assessment Section */}
      {activeSection === "assessment" && (
        <AssessmentForm onComplete={handleAssessmentComplete} />
      )}
      {/* Results Section */}
      {activeSection === "results" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Assessment Results</h2>
              <p className="text-gray-600 dark:text-gray-300">
                Your Digital Maturity Index (DMI) analysis and recommendations
              </p>
            </div>
            <div className="flex gap-2">
              
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => {
                  // Test with low maturity scores - shows comprehensive recommendations
                  const testResults = {
                    people: 45,    // Low - will trigger people-focused recommendations
                    processes: 65, // Medium - will trigger some process recommendations
                    technology: 35, // Low - will trigger technology recommendations
                    overall: 48    // Low overall - will trigger strategic recommendations
                  };
                  handleAssessmentComplete(testResults);
                }}
              >Low Maturity Sample</Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => {
                  // Test with high maturity scores - shows advanced recommendations
                  const testResults = {
                    people: 85,    // High - fewer people recommendations
                    processes: 78, // High - fewer process recommendations
                    technology: 82, // High - fewer technology recommendations
                    overall: 82    // High overall - innovation-focused recommendations
                  };
                  handleAssessmentComplete(testResults);
                }}
              >High Maturity Sample</Button>
            </div>
          </div>
          
          {assessmentResults ? (
            <div className="space-y-6">
              {/* Weighted Average Score Box */}
              <div className={`${(assessmentResults.people + assessmentResults.processes + assessmentResults.technology) / 3 <= 5
                ? 'bg-red-100 dark:bg-red-900/30 border-red-300 dark:border-red-700' 
                : 'bg-yellow-100 dark:bg-yellow-900/30 border-yellow-300 dark:border-yellow-700'
              } border rounded-lg p-4 mb-6`}>
                <div className="text-center">
                  <p className={`text-sm font-medium mb-2 ${(assessmentResults.people + assessmentResults.processes + assessmentResults.technology) / 3 <= 5
                    ? 'text-red-800 dark:text-red-200' 
                    : 'text-yellow-800 dark:text-yellow-200'
                  }`}>
                    Weighted Average Score
                  </p>
                  <p className={`text-3xl font-bold ${(assessmentResults.people + assessmentResults.processes + assessmentResults.technology) / 3 <= 5
                    ? 'text-red-900 dark:text-red-100' 
                    : 'text-yellow-900 dark:text-yellow-100'
                  }`}>
                    {((assessmentResults.people + assessmentResults.processes + assessmentResults.technology) / 3).toFixed(2)}
                  </p>
                </div>
              </div>
              
              {/* Domain Scores with Sliding Bars */}
              <Card>
                <CardContent className="pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Domain Scores</h3>
                  <div className="space-y-4">
                    {/* People Score */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">People</span>
                        <span className="text-sm font-bold text-gray-900 dark:text-white">{assessmentResults.people}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                        <div 
                          className="bg-blue-500 h-3 rounded-full transition-all duration-300 ease-in-out"
                          style={{ width: `${assessmentResults.people}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    {/* Processes Score */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Processes</span>
                        <span className="text-sm font-bold text-gray-900 dark:text-white">{assessmentResults.processes}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                        <div 
                          className="bg-green-500 h-3 rounded-full transition-all duration-300 ease-in-out"
                          style={{ width: `${assessmentResults.processes}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    {/* Technology Score */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Technology</span>
                        <span className="text-sm font-bold text-gray-900 dark:text-white">{assessmentResults.technology}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                        <div 
                          className="bg-purple-500 h-3 rounded-full transition-all duration-300 ease-in-out"
                          style={{ width: `${assessmentResults.technology}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* DMI Score Header */}
              <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                      Digital Maturity Index (DMI) Score
                    </h3>
                    <div className="flex justify-center items-center space-x-4 mb-4">
                      <div className="text-4xl font-bold text-primary">
                        {assessmentResults.overall}%
                      </div>
                      <StarRating score={assessmentResults.overall} />
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                      Your overall digital maturity based on the average of People ({assessmentResults.people}%), 
                      Processes ({assessmentResults.processes}%), and Technology ({assessmentResults.technology}%) assessments
                    </p>
                  </div>
                </CardContent>
              </Card>
              
              {/* Heatmap Visualization */}
              <AssessmentHeatmap scores={assessmentResults} />
              
              {/* AI-Powered Recommendations */}
              <AIRecommendations scores={assessmentResults} />
              
              {/* Save Assessment Button */}
              <Card className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-200 dark:border-green-700">
                <CardContent className="py-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-green-800 dark:text-green-200">
                        {isSaved ? "Assessment Saved!" : "Save Your Assessment"}
                      </h3>
                      <p className="text-sm text-green-600 dark:text-green-400">
                        {isSaved 
                          ? "Your DMI score is now visible on your dashboard." 
                          : "Save your results to track progress over time and display on the home dashboard."}
                      </p>
                    </div>
                    <Button 
                      onClick={handleSaveAssessment}
                      disabled={saveAssessmentMutation.isPending || isSaved}
                      className={isSaved 
                        ? "bg-green-600 hover:bg-green-600 cursor-default" 
                        : "bg-green-600 hover:bg-green-700"}
                    >
                      {saveAssessmentMutation.isPending ? (
                        <>Saving...</>
                      ) : isSaved ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 mr-2" />
                          Saved
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4 mr-2" />
                          Save Assessment
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="py-8">
                <div className="text-center">
                  <div className="text-gray-500 dark:text-gray-400 mb-4">
                    <BarChart3 className="h-12 w-12 mx-auto mb-2" />
                    <p>No assessment data available</p>
                  </div>
                  <Button onClick={() => setActiveSection("assessment")}>Take Assessment</Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
