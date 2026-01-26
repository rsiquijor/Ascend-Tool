import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Lightbulb, DollarSign, TrendingUp, Settings, Plus, Star, CheckCircle, Sparkles, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface SolutionOption {
  id: string;
  name: string;
  description: string;
  tco: number;
  roi: number;
  integrationLevel: "low" | "medium" | "high";
  scalability: "limited" | "good" | "excellent";
  features: string[];
  pros: string[];
  cons: string[];
  recommendation: "recommended" | "alternative" | "not-recommended";
}

interface SolutionDesignProps {
  projectId?: number;
}

export default function SolutionDesign({ projectId }: SolutionDesignProps) {
  const [activeTab, setActiveTab] = useState("options");
  const [showAddForm, setShowAddForm] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const [solutionOptions, setSolutionOptions] = useState<SolutionOption[]>([
    {
      id: "1",
      name: "Cloud-Based Automation Platform",
      description: "Comprehensive cloud solution with AI-powered automation capabilities",
      tco: 450000,
      roi: 240,
      integrationLevel: "high",
      scalability: "excellent",
      features: [
        "AI-powered workflow automation",
        "Real-time analytics dashboard",
        "Multi-cloud deployment",
        "API-first architecture",
        "Enterprise security"
      ],
      pros: [
        "Rapid deployment",
        "Built-in scalability",
        "Lower maintenance costs",
        "Continuous updates"
      ],
      cons: [
        "Monthly subscription costs",
        "Internet dependency",
        "Limited customization"
      ],
      recommendation: "recommended"
    },
    {
      id: "2",
      name: "On-Premise Solution",
      description: "Traditional on-premise deployment with full control and customization",
      tco: 680000,
      roi: 165,
      integrationLevel: "medium",
      scalability: "limited",
      features: [
        "Full data control",
        "Custom integrations",
        "Dedicated hardware",
        "On-site support",
        "Compliance ready"
      ],
      pros: [
        "Complete control",
        "No recurring fees",
        "High customization",
        "Data sovereignty"
      ],
      cons: [
        "High upfront costs",
        "Maintenance overhead",
        "Slower updates",
        "Limited scalability"
      ],
      recommendation: "alternative"
    },
    {
      id: "3",
      name: "Hybrid Approach",
      description: "Mix of cloud and on-premise components for balanced approach",
      tco: 520000,
      roi: 190,
      integrationLevel: "high",
      scalability: "good",
      features: [
        "Flexible deployment",
        "Cloud-edge integration",
        "Gradual migration",
        "Best of both worlds",
        "Disaster recovery"
      ],
      pros: [
        "Balanced approach",
        "Gradual transition",
        "Risk mitigation",
        "Flexible scaling"
      ],
      cons: [
        "Complex management",
        "Higher integration costs",
        "Skill requirements",
        "Vendor coordination"
      ],
      recommendation: "alternative"
    }
  ]);

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case "recommended": return "bg-green-100 text-green-800";
      case "alternative": return "bg-yellow-100 text-yellow-800";
      case "not-recommended": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getIntegrationColor = (level: string) => {
    switch (level) {
      case "high": return "text-green-600";
      case "medium": return "text-yellow-600";
      case "low": return "text-red-600";
      default: return "text-gray-600";
    }
  };

  const getScalabilityColor = (scalability: string) => {
    switch (scalability) {
      case "excellent": return "text-green-600";
      case "good": return "text-yellow-600";
      case "limited": return "text-red-600";
      default: return "text-gray-600";
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleGenerateSolutions = async () => {
    if (!projectId) {
      toast({
        title: "No Project Selected",
        description: "Please select a project first to generate solutions.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    try {
      const response = await apiRequest(`/api/projects/${projectId}/solutions/generate`, {
        method: 'POST',
      }) as unknown as { solutions: SolutionOption[] };
      
      if (response.solutions && response.solutions.length > 0) {
        const newSolutions: SolutionOption[] = response.solutions.map((sol: any, idx: number) => ({
          id: `gen-${Date.now()}-${idx}`,
          ...sol
        }));
        setSolutionOptions(prev => [...newSolutions, ...prev]);
        toast({
          title: "Solutions Generated",
          description: `Successfully generated ${newSolutions.length} solution options using AI.`,
        });
      }
    } catch (error) {
      console.error("Error generating solutions:", error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate solutions. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center">
                <Lightbulb className="h-5 w-5 mr-2" />
                Solution Design Options
              </CardTitle>
              <CardDescription>
                Compare vetted solutions across functions, TCO, integration, and scalability
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={handleGenerateSolutions} 
                disabled={isGenerating}
                className="bg-purple-600 text-white hover:bg-purple-700"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Auto-generate Solutions
                  </>
                )}
              </Button>
              <Button onClick={() => setShowAddForm(true)} className="bg-accent text-white hover:bg-orange-600">
                <Plus className="h-4 w-4 mr-2" />
                Add Solution
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="options">Solution Options</TabsTrigger>
              <TabsTrigger value="comparison">Comparison</TabsTrigger>
              <TabsTrigger value="evaluation">Evaluation</TabsTrigger>
            </TabsList>

            <TabsContent value="options" className="space-y-6">
              <div className="grid grid-cols-1 gap-6">
                {solutionOptions.map((solution) => (
                  <Card key={solution.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-semibold text-lg">{solution.name}</h3>
                          <Badge className={getRecommendationColor(solution.recommendation)}>
                            {solution.recommendation === "recommended" && <Star className="h-3 w-3 mr-1" />}
                            {solution.recommendation.charAt(0).toUpperCase() + solution.recommendation.slice(1)}
                          </Badge>
                        </div>
                      </div>
                      
                      <p className="text-gray-600 dark:text-gray-300 mb-4">{solution.description}</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                        <div className="text-center p-3 bg-blue-50 rounded-lg">
                          <DollarSign className="h-5 w-5 mx-auto mb-1 text-blue-600" />
                          <div className="text-sm text-gray-600">TCO (3 years)</div>
                          <div className="font-semibold text-lg">{formatCurrency(solution.tco)}</div>
                        </div>
                        <div className="text-center p-3 bg-green-50 rounded-lg">
                          <TrendingUp className="h-5 w-5 mx-auto mb-1 text-green-600" />
                          <div className="text-sm text-gray-600">ROI</div>
                          <div className="font-semibold text-lg text-green-600">{solution.roi}%</div>
                        </div>
                        <div className="text-center p-3 bg-purple-50 rounded-lg">
                          <Settings className="h-5 w-5 mx-auto mb-1 text-purple-600" />
                          <div className="text-sm text-gray-600">Integration</div>
                          <div className={`font-semibold ${getIntegrationColor(solution.integrationLevel)}`}>
                            {solution.integrationLevel.charAt(0).toUpperCase() + solution.integrationLevel.slice(1)}
                          </div>
                        </div>
                        <div className="text-center p-3 bg-orange-50 rounded-lg">
                          <CheckCircle className="h-5 w-5 mx-auto mb-1 text-orange-600" />
                          <div className="text-sm text-gray-600">Scalability</div>
                          <div className={`font-semibold ${getScalabilityColor(solution.scalability)}`}>
                            {solution.scalability.charAt(0).toUpperCase() + solution.scalability.slice(1)}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <h4 className="font-semibold mb-2">Key Features</h4>
                          <ul className="text-sm space-y-1">
                            {solution.features.map((feature, index) => (
                              <li key={index} className="flex items-center">
                                <CheckCircle className="h-3 w-3 mr-2 text-green-500" />
                                {feature}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-semibold mb-2 text-green-600">Pros</h4>
                          <ul className="text-sm space-y-1">
                            {solution.pros.map((pro, index) => (
                              <li key={index} className="flex items-start">
                                <span className="text-green-500 mr-2">+</span>
                                {pro}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-semibold mb-2 text-red-600">Cons</h4>
                          <ul className="text-sm space-y-1">
                            {solution.cons.map((con, index) => (
                              <li key={index} className="flex items-start">
                                <span className="text-red-500 mr-2">-</span>
                                {con}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="comparison" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Side-by-Side Comparison</CardTitle>
                  <CardDescription>
                    Compare all solutions across key criteria
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-gray-300">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="border border-gray-300 p-3 text-left">Criteria</th>
                          {solutionOptions.map((solution) => (
                            <th key={solution.id} className="border border-gray-300 p-3 text-center">
                              {solution.name}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="border border-gray-300 p-3 font-semibold">TCO (3 years)</td>
                          {solutionOptions.map((solution) => (
                            <td key={solution.id} className="border border-gray-300 p-3 text-center">
                              {formatCurrency(solution.tco)}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="border border-gray-300 p-3 font-semibold">ROI</td>
                          {solutionOptions.map((solution) => (
                            <td key={solution.id} className="border border-gray-300 p-3 text-center">
                              {solution.roi}%
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="border border-gray-300 p-3 font-semibold">Integration</td>
                          {solutionOptions.map((solution) => (
                            <td key={solution.id} className="border border-gray-300 p-3 text-center">
                              <span className={getIntegrationColor(solution.integrationLevel)}>
                                {solution.integrationLevel.charAt(0).toUpperCase() + solution.integrationLevel.slice(1)}
                              </span>
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="border border-gray-300 p-3 font-semibold">Scalability</td>
                          {solutionOptions.map((solution) => (
                            <td key={solution.id} className="border border-gray-300 p-3 text-center">
                              <span className={getScalabilityColor(solution.scalability)}>
                                {solution.scalability.charAt(0).toUpperCase() + solution.scalability.slice(1)}
                              </span>
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="border border-gray-300 p-3 font-semibold">Recommendation</td>
                          {solutionOptions.map((solution) => (
                            <td key={solution.id} className="border border-gray-300 p-3 text-center">
                              <Badge className={getRecommendationColor(solution.recommendation)}>
                                {solution.recommendation === "recommended" && <Star className="h-3 w-3 mr-1" />}
                                {solution.recommendation.charAt(0).toUpperCase() + solution.recommendation.slice(1)}
                              </Badge>
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="evaluation" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Solution Evaluation Framework</CardTitle>
                  <CardDescription>
                    Systematic approach to evaluating solution options
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="font-semibold text-lg mb-3">Evaluation Criteria</h3>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <span>Total Cost of Ownership</span>
                            <span className="font-semibold">25%</span>
                          </div>
                          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <span>Return on Investment</span>
                            <span className="font-semibold">25%</span>
                          </div>
                          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <span>Integration Capabilities</span>
                            <span className="font-semibold">20%</span>
                          </div>
                          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <span>Scalability</span>
                            <span className="font-semibold">15%</span>
                          </div>
                          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <span>Risk Assessment</span>
                            <span className="font-semibold">15%</span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg mb-3">Scoring Matrix</h3>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 bg-green-500 rounded"></div>
                            <span>Excellent (5 points)</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 bg-green-400 rounded"></div>
                            <span>Good (4 points)</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                            <span>Average (3 points)</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 bg-orange-500 rounded"></div>
                            <span>Below Average (2 points)</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 bg-red-500 rounded"></div>
                            <span>Poor (1 point)</span>
                          </div>
                        </div>
                      </div>
                    </div>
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
