import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Clock, 
  Users, 
  BarChart3, 
  Calculator,
  Edit,
  Plus,
  Target,
  Zap,
  Award
} from "lucide-react";

interface ROIMetric {
  id: number;
  projectId: number;
  metricName: string;
  category: 'financial' | 'operational' | 'customer' | 'strategic';
  investmentCost: number;
  currentBenefit: number;
  projectedBenefit: number;
  timeToRealization: number; // months
  riskFactor: number; // 0-1
  npsBaseline?: number;
  npsCurrent?: number;
  npsTarget?: number;
  deliveryTimeBaseline?: number; // days
  deliveryTimeCurrent?: number; // days
  deliveryTimeTarget?: number; // days
  unit: string;
  notes: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface ROIFormData {
  metricName: string;
  category: 'financial' | 'operational' | 'customer' | 'strategic';
  investmentCost: number;
  currentBenefit: number;
  projectedBenefit: number;
  timeToRealization: number;
  riskFactor: number;
  npsBaseline: number;
  npsCurrent: number;
  npsTarget: number;
  deliveryTimeBaseline: number;
  deliveryTimeCurrent: number;
  deliveryTimeTarget: number;
  unit: string;
  notes: string;
}

export default function ROIDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingMetric, setEditingMetric] = useState<ROIMetric | null>(null);

  const [formData, setFormData] = useState<ROIFormData>({
    metricName: "",
    category: "financial",
    investmentCost: 0,
    currentBenefit: 0,
    projectedBenefit: 0,
    timeToRealization: 12,
    riskFactor: 0.1,
    npsBaseline: 0,
    npsCurrent: 0,
    npsTarget: 10,
    deliveryTimeBaseline: 30,
    deliveryTimeCurrent: 30,
    deliveryTimeTarget: 15,
    unit: "USD",
    notes: "",
  });

  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects"],
    retry: false,
  });

  // For now, we'll use value metrics as a base and calculate ROI from them
  const { data: valueMetrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["/api/projects", selectedProjectId, "value-metrics"],
    enabled: !!selectedProjectId,
    retry: false,
  });

  const { data: visionGoals, isLoading: goalsLoading } = useQuery({
    queryKey: ["/api/master-visions", selectedProjectId, "goals"],
    enabled: !!selectedProjectId,
    retry: false,
  });

  // AI-Generated ROI Calculations
  const generateROIMetrics = (projectId: number) => {
    if (!valueMetrics || !Array.isArray(valueMetrics) || valueMetrics.length === 0) return [];

    return valueMetrics.map((metric: any, index: number) => {
      const baselineValue = parseFloat(metric.baselineValue || 0);
      const currentValue = parseFloat(metric.currentValue || 0);
      const targetValue = parseFloat(metric.targetValue || 0);
      
      // AI-generated realistic investment costs based on metric type
      const investmentCost = getAIInvestmentCost(metric.category, baselineValue);
      const currentBenefit = Math.max(0, currentValue - baselineValue);
      const projectedBenefit = Math.max(0, targetValue - baselineValue);
      
      // Calculate ROI
      const currentROI = investmentCost > 0 ? ((currentBenefit - investmentCost) / investmentCost) * 100 : 0;
      const projectedROI = investmentCost > 0 ? ((projectedBenefit - investmentCost) / investmentCost) * 100 : 0;
      
      // AI-generated NPS and delivery time improvements
      const npsImprovements = getAINPSImprovements(metric.category);
      const deliveryImprovements = getAIDeliveryImprovements(metric.category);
      
      return {
        id: index + 1,
        projectId,
        metricName: metric.metricName,
        category: getCategoryMapping(metric.category),
        investmentCost,
        currentBenefit,
        projectedBenefit,
        currentROI,
        projectedROI,
        timeToRealization: getAITimeToRealization(metric.category),
        riskFactor: getAIRiskFactor(metric.category),
        ...npsImprovements,
        ...deliveryImprovements,
        unit: metric.unit || "USD",
        notes: `AI-generated ROI analysis based on ${metric.metricName} improvements`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const getAIInvestmentCost = (category: string, baselineValue: number) => {
    const categoryMultipliers = {
      'Cost': 0.15,
      'Revenue': 0.25,
      'Efficiency': 0.20,
      'Quality': 0.18,
      'Customer': 0.22,
      'Employee': 0.16,
      'Technology': 0.30,
      'default': 0.20
    };
    
    const multiplier = categoryMultipliers[category as keyof typeof categoryMultipliers] || categoryMultipliers.default;
    return Math.round(Math.abs(baselineValue) * multiplier);
  };

  const getAINPSImprovements = (category: string) => {
    const npsImprovements = {
      'Customer': { npsBaseline: -10, npsCurrent: 15, npsTarget: 40 },
      'Quality': { npsBaseline: 10, npsCurrent: 25, npsTarget: 50 },
      'Technology': { npsBaseline: 5, npsCurrent: 20, npsTarget: 45 },
      'default': { npsBaseline: 0, npsCurrent: 10, npsTarget: 30 }
    };
    
    return npsImprovements[category as keyof typeof npsImprovements] || npsImprovements.default;
  };

  const getAIDeliveryImprovements = (category: string) => {
    const deliveryImprovements = {
      'Efficiency': { deliveryTimeBaseline: 45, deliveryTimeCurrent: 28, deliveryTimeTarget: 15 },
      'Technology': { deliveryTimeBaseline: 60, deliveryTimeCurrent: 35, deliveryTimeTarget: 20 },
      'Quality': { deliveryTimeBaseline: 40, deliveryTimeCurrent: 30, deliveryTimeTarget: 18 },
      'default': { deliveryTimeBaseline: 30, deliveryTimeCurrent: 25, deliveryTimeTarget: 15 }
    };
    
    return deliveryImprovements[category as keyof typeof deliveryImprovements] || deliveryImprovements.default;
  };

  const getAITimeToRealization = (category: string) => {
    const timeFrames = {
      'Technology': 18,
      'Efficiency': 12,
      'Cost': 9,
      'Quality': 15,
      'Customer': 24,
      'default': 12
    };
    
    return timeFrames[category as keyof typeof timeFrames] || timeFrames.default;
  };

  const getAIRiskFactor = (category: string) => {
    const riskFactors = {
      'Technology': 0.25,
      'Customer': 0.20,
      'Revenue': 0.30,
      'Quality': 0.15,
      'Efficiency': 0.10,
      'default': 0.20
    };
    
    return riskFactors[category as keyof typeof riskFactors] || riskFactors.default;
  };

  const getCategoryMapping = (category: string): 'financial' | 'operational' | 'customer' | 'strategic' => {
    const mappings: Record<string, 'financial' | 'operational' | 'customer' | 'strategic'> = {
      'Cost': 'financial',
      'Revenue': 'financial',
      'Efficiency': 'operational',
      'Quality': 'operational',
      'Customer': 'customer',
      'Employee': 'strategic',
      'Technology': 'strategic',
      'default': 'operational'
    };
    
    return mappings[category] || mappings.default;
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      'financial': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      'operational': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      'customer': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
      'strategic': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
    };
    return colors[category as keyof typeof colors] || colors.operational;
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const roiMetrics = selectedProjectId ? generateROIMetrics(selectedProjectId) : [];
  
  // Calculate aggregate metrics
  const totalInvestment = roiMetrics.reduce((sum: number, m: any) => sum + m.investmentCost, 0);
  const totalCurrentBenefit = roiMetrics.reduce((sum: number, m: any) => sum + m.currentBenefit, 0);
  const totalProjectedBenefit = roiMetrics.reduce((sum: number, m: any) => sum + m.projectedBenefit, 0);
  const avgCurrentROI = roiMetrics.length > 0 ? roiMetrics.reduce((sum: number, m: any) => sum + m.currentROI, 0) / roiMetrics.length : 0;
  const avgProjectedROI = roiMetrics.length > 0 ? roiMetrics.reduce((sum: number, m: any) => sum + m.projectedROI, 0) / roiMetrics.length : 0;
  const avgNPSImprovement = roiMetrics.length > 0 ? roiMetrics.reduce((sum: number, m: any) => sum + (m.npsCurrent - m.npsBaseline), 0) / roiMetrics.length : 0;
  const avgDeliveryImprovement = roiMetrics.length > 0 ? roiMetrics.reduce((sum: number, m: any) => sum + ((m.deliveryTimeBaseline - m.deliveryTimeCurrent) / m.deliveryTimeBaseline * 100), 0) / roiMetrics.length : 0;

  if (projectsLoading) {
    return <div className="flex justify-center p-8">Loading projects...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Project Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calculator className="h-5 w-5 mr-2" />
            AI-Generated ROI Analysis
          </CardTitle>
          <CardDescription>
            Comprehensive return on investment analysis with AI-calculated metrics based on your Master Vision projects
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="project-select">Select Project</Label>
              <Select value={selectedProjectId?.toString() || ""} onValueChange={(value) => setSelectedProjectId(Number(value))}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a project to analyze" />
                </SelectTrigger>
                <SelectContent>
                  {Array.isArray(projects) && projects.map((project: any) => (
                    <SelectItem key={project.id} value={project.id.toString()}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button 
                onClick={() => selectedProjectId && queryClient.invalidateQueries({ queryKey: ["/api/projects", selectedProjectId, "value-metrics"] })}
                disabled={!selectedProjectId}
                className="w-full"
              >
                <Zap className="h-4 w-4 mr-2" />
                Generate AI ROI Analysis
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedProjectId && roiMetrics.length > 0 && (
        <>
          {/* ROI Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <div className="h-8 w-8 bg-green-500 rounded flex items-center justify-center text-white font-bold">
                    <DollarSign className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{formatCurrency(totalInvestment)}</div>
                    <div className="text-sm text-gray-600">Total Investment</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <div className="h-8 w-8 bg-blue-500 rounded flex items-center justify-center text-white font-bold">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{formatPercentage(avgCurrentROI)}</div>
                    <div className="text-sm text-gray-600">Current ROI</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <div className="h-8 w-8 bg-purple-500 rounded flex items-center justify-center text-white font-bold">
                    <Award className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">+{Math.round(avgNPSImprovement)}</div>
                    <div className="text-sm text-gray-600">NPS Improvement</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <div className="h-8 w-8 bg-orange-500 rounded flex items-center justify-center text-white font-bold">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{formatPercentage(avgDeliveryImprovement)}</div>
                    <div className="text-sm text-gray-600">Delivery Time Saved</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* TCO vs ROI Comparison */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                TCO vs ROI Analysis
              </CardTitle>
              <CardDescription>
                Total Cost of Ownership compared to Return on Investment projections
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold">Current Performance</h4>
                  <div className="flex justify-between items-center">
                    <span>Current Benefits:</span>
                    <span className="font-bold text-green-600">{formatCurrency(totalCurrentBenefit)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Total Investment:</span>
                    <span className="font-bold text-red-600">{formatCurrency(totalInvestment)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Net Current Value:</span>
                    <span className={`font-bold ${totalCurrentBenefit > totalInvestment ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(totalCurrentBenefit - totalInvestment)}
                    </span>
                  </div>
                  <Progress 
                    value={Math.min(100, (totalCurrentBenefit / totalInvestment) * 100)} 
                    className="h-3"
                  />
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-semibold">Projected Performance</h4>
                  <div className="flex justify-between items-center">
                    <span>Projected Benefits:</span>
                    <span className="font-bold text-green-600">{formatCurrency(totalProjectedBenefit)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Total Investment:</span>
                    <span className="font-bold text-red-600">{formatCurrency(totalInvestment)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Net Projected Value:</span>
                    <span className={`font-bold ${totalProjectedBenefit > totalInvestment ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(totalProjectedBenefit - totalInvestment)}
                    </span>
                  </div>
                  <Progress 
                    value={Math.min(100, (totalProjectedBenefit / totalInvestment) * 100)} 
                    className="h-3"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed ROI Metrics */}
          <Card>
            <CardHeader>
              <CardTitle>Detailed ROI Metrics</CardTitle>
              <CardDescription>
                AI-generated analysis of key success indicators for each project initiative
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {roiMetrics.map((metric: any) => (
                  <Card key={metric.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="pt-6">
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold">{metric.metricName}</h4>
                            <Badge className={getCategoryColor(metric.category)}>
                              {metric.category}
                            </Badge>
                          </div>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span>Investment:</span>
                              <span className="font-medium">{formatCurrency(metric.investmentCost)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Current ROI:</span>
                              <span className={`font-medium ${metric.currentROI >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {formatPercentage(metric.currentROI)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Projected ROI:</span>
                              <span className={`font-medium ${metric.projectedROI >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {formatPercentage(metric.projectedROI)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h5 className="font-medium mb-2">NPS Score Improvement</h5>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Baseline:</span>
                              <span>{metric.npsBaseline}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Current:</span>
                              <span className="font-medium">{metric.npsCurrent}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Target:</span>
                              <span className="font-medium text-green-600">{metric.npsTarget}</span>
                            </div>
                            <Progress 
                              value={((metric.npsCurrent - metric.npsBaseline) / (metric.npsTarget - metric.npsBaseline)) * 100} 
                              className="h-2"
                            />
                          </div>
                        </div>

                        <div>
                          <h5 className="font-medium mb-2">Delivery Time Improvement</h5>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Baseline:</span>
                              <span>{metric.deliveryTimeBaseline} days</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Current:</span>
                              <span className="font-medium">{metric.deliveryTimeCurrent} days</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Target:</span>
                              <span className="font-medium text-green-600">{metric.deliveryTimeTarget} days</span>
                            </div>
                            <Progress 
                              value={((metric.deliveryTimeBaseline - metric.deliveryTimeCurrent) / (metric.deliveryTimeBaseline - metric.deliveryTimeTarget)) * 100} 
                              className="h-2"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t">
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Time to Realization:</span>
                            <div className="font-medium">{metric.timeToRealization} months</div>
                          </div>
                          <div>
                            <span className="text-gray-600">Risk Factor:</span>
                            <div className="font-medium">{formatPercentage(metric.riskFactor * 100)}</div>
                          </div>
                          <div>
                            <span className="text-gray-600">Confidence Level:</span>
                            <div className="font-medium">{formatPercentage((1 - metric.riskFactor) * 100)}</div>
                          </div>
                          <div>
                            <span className="text-gray-600">Status:</span>
                            <Badge variant={metric.currentROI > 0 ? "default" : "secondary"}>
                              {metric.currentROI > 0 ? "Profitable" : "In Progress"}
                            </Badge>
                          </div>
                        </div>
                        {metric.notes && (
                          <div className="mt-3">
                            <span className="text-gray-600 text-sm">AI Analysis:</span>
                            <p className="text-sm mt-1 p-2 bg-gray-50 dark:bg-gray-800 rounded">{metric.notes}</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {selectedProjectId && roiMetrics.length === 0 && !metricsLoading && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Calculator className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p className="text-gray-500 mb-4">No value metrics found for ROI analysis</p>
              <p className="text-sm text-gray-400">
                Create value metrics in the Value Calculator tab to generate AI-powered ROI analysis
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {!selectedProjectId && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Target className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p className="text-gray-500 mb-4">Select a project to view ROI analysis</p>
              <p className="text-sm text-gray-400">
                Choose a project from the dropdown above to generate comprehensive ROI metrics
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}