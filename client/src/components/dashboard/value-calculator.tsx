import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Calculator,
  Settings,
  DollarSign,
  TrendingUp,
  Users,
  Target,
  BarChart3,
  Zap,
  PieChart,
  LineChart,
  Activity,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart as RechartsLineChart,
  Line,
  Area,
  AreaChart,
} from "recharts";

export default function ValueCalculator() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [showMetricsDialog, setShowMetricsDialog] = useState(false);
  const [showGraphs, setShowGraphs] = useState(false);
  const [businessMetrics, setBusinessMetrics] = useState({
    // Investment Costs
    initialInvestment: 150000,
    operationalCostMonthly: 8000,
    maintenanceCostAnnual: 15000,
    trainingCost: 25000,
    
    // Expected Benefits
    expectedRevenueLift: 300000,
    costSavingsAnnual: 120000,
    efficiencyGainPercent: 30,
    processTimeReductionPercent: 40,
    
    // Customer & Performance
    npsBaselineScore: 15,
    npsTargetScore: 60,
    implementationTimeMonths: 18,
    riskLevel: 0.25,
    
    // Market Impact
    customerRetentionImprovement: 15,
    marketShareGrowthPercent: 5,
    employeeProductivityGain: 25,
  });

  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects"],
    enabled: !!user,
    retry: false,
  });

  const selectedProject = Array.isArray(projects) 
    ? projects.find((p: any) => p.id === selectedProjectId)
    : null;

  // Calculate comprehensive value metrics
  const calculateValueMetrics = () => {
    const totalCosts3Year = businessMetrics.initialInvestment + 
                           (businessMetrics.operationalCostMonthly * 36) + 
                           (businessMetrics.maintenanceCostAnnual * 3) + 
                           businessMetrics.trainingCost;

    const totalBenefits3Year = (businessMetrics.expectedRevenueLift + businessMetrics.costSavingsAnnual) * 3;
    
    const netValue = totalBenefits3Year - totalCosts3Year;
    const roi = totalCosts3Year > 0 ? ((netValue / totalCosts3Year) * 100) : 0;
    const paybackMonths = businessMetrics.expectedRevenueLift + businessMetrics.costSavingsAnnual > 0 
      ? Math.round((totalCosts3Year / ((businessMetrics.expectedRevenueLift + businessMetrics.costSavingsAnnual) / 12)))
      : 0;

    return {
      totalCosts3Year,
      totalBenefits3Year,
      netValue,
      roi,
      paybackMonths,
      customerImpactScore: ((businessMetrics.npsTargetScore - businessMetrics.npsBaselineScore) / 100) * businessMetrics.customerRetentionImprovement,
      operationalImpactScore: (businessMetrics.efficiencyGainPercent + businessMetrics.processTimeReductionPercent) / 2,
      strategicImpactScore: (businessMetrics.marketShareGrowthPercent + businessMetrics.employeeProductivityGain) / 2,
    };
  };

  const valueMetrics = selectedProjectId ? calculateValueMetrics() : null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (projectsLoading) {
    return <div className="flex justify-center p-8">Loading projects...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Project Selection Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calculator className="h-5 w-5 mr-2 text-purple-600" />
            Value Calculator & Business Impact Analysis
          </CardTitle>
          <CardDescription>
            Configure your transformation metrics and calculate comprehensive business value
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="project-select">Select Project for Analysis</Label>
              <Select value={selectedProjectId?.toString() || ""} onValueChange={(value) => setSelectedProjectId(Number(value))}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose your transformation project" />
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
            <div className="flex items-end space-x-2">
              <Button 
                onClick={() => setShowMetricsDialog(true)}
                disabled={!selectedProjectId}
                variant="outline"
                className="flex-1 bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200"
              >
                <Settings className="h-4 w-4 mr-2" />
                Configure Metrics
              </Button>
              <Button 
                onClick={() => setShowGraphs(!showGraphs)}
                disabled={!selectedProjectId}
                className="flex-1 bg-purple-600 hover:bg-purple-700"
              >
                {showGraphs ? <Activity className="h-4 w-4 mr-2" /> : <BarChart3 className="h-4 w-4 mr-2" />}
                {showGraphs ? "Hide Charts" : "View Charts"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Value Metrics Dashboard */}
      {selectedProjectId && valueMetrics && (
        <>
          {/* Key Value Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <div className="h-10 w-10 bg-green-500 rounded-lg flex items-center justify-center text-white">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-700">{valueMetrics.roi.toFixed(1)}%</div>
                    <div className="text-sm text-green-600">3-Year ROI</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <div className="h-10 w-10 bg-blue-500 rounded-lg flex items-center justify-center text-white">
                    <DollarSign className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-700">{formatCurrency(valueMetrics.netValue)}</div>
                    <div className="text-sm text-blue-600">Net Value</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-purple-200 bg-purple-50 dark:bg-purple-950 dark:border-purple-800">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <div className="h-10 w-10 bg-purple-500 rounded-lg flex items-center justify-center text-white">
                    <Target className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-700">{valueMetrics.paybackMonths}</div>
                    <div className="text-sm text-purple-600">Payback (Months)</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950 dark:border-orange-800">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <div className="h-10 w-10 bg-orange-500 rounded-lg flex items-center justify-center text-white">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-orange-700">{businessMetrics.npsTargetScore}</div>
                    <div className="text-sm text-orange-600">Target NPS</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Financial Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <PieChart className="h-5 w-5 mr-2 text-red-600" />
                  Investment Breakdown
                </CardTitle>
                <CardDescription>Total cost analysis over 3 years</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-red-50 dark:bg-red-950 rounded-lg">
                  <span className="text-sm font-medium">Initial Investment</span>
                  <span className="font-bold text-red-700">{formatCurrency(businessMetrics.initialInvestment)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <span className="text-sm font-medium">Operational (3 years)</span>
                  <span className="font-bold">{formatCurrency(businessMetrics.operationalCostMonthly * 36)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <span className="text-sm font-medium">Maintenance (3 years)</span>
                  <span className="font-bold">{formatCurrency(businessMetrics.maintenanceCostAnnual * 3)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <span className="text-sm font-medium">Training & Setup</span>
                  <span className="font-bold">{formatCurrency(businessMetrics.trainingCost)}</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Total Investment</span>
                    <span className="text-red-600">{formatCurrency(valueMetrics.totalCosts3Year)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <TrendingUp className="h-5 w-5 mr-2 text-green-600" />
                  Expected Returns
                </CardTitle>
                <CardDescription>Projected benefits over 3 years</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                  <span className="text-sm font-medium">Revenue Lift (3 years)</span>
                  <span className="font-bold text-green-700">{formatCurrency(businessMetrics.expectedRevenueLift * 3)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                  <span className="text-sm font-medium">Cost Savings (3 years)</span>
                  <span className="font-bold text-green-700">{formatCurrency(businessMetrics.costSavingsAnnual * 3)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                  <span className="text-sm font-medium">Efficiency Gain</span>
                  <span className="font-bold text-blue-700">{businessMetrics.efficiencyGainPercent}%</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-purple-50 dark:bg-purple-950 rounded-lg">
                  <span className="text-sm font-medium">Process Time Reduction</span>
                  <span className="font-bold text-purple-700">{businessMetrics.processTimeReductionPercent}%</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Total Benefits</span>
                    <span className="text-green-600">{formatCurrency(valueMetrics.totalBenefits3Year)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Impact Analysis */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2 text-purple-600" />
                Business Impact Analysis
              </CardTitle>
              <CardDescription>Comprehensive impact across key business dimensions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-orange-600 mb-2">
                    {valueMetrics.customerImpactScore.toFixed(1)}
                  </div>
                  <div className="text-sm font-medium text-orange-700 mb-1">Customer Impact Score</div>
                  <div className="text-xs text-gray-600">
                    NPS improvement from {businessMetrics.npsBaselineScore} to {businessMetrics.npsTargetScore}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-2">
                    {valueMetrics.operationalImpactScore.toFixed(1)}%
                  </div>
                  <div className="text-sm font-medium text-blue-700 mb-1">Operational Excellence</div>
                  <div className="text-xs text-gray-600">
                    Combined efficiency and process improvements
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">
                    {valueMetrics.strategicImpactScore.toFixed(1)}%
                  </div>
                  <div className="text-sm font-medium text-green-700 mb-1">Strategic Growth</div>
                  <div className="text-xs text-gray-600">
                    Market share and productivity gains
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Comprehensive Chart Visualizations */}
          {showGraphs && (
            <>
              {/* Financial Overview Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-lg">
                      <PieChart className="h-5 w-5 mr-2 text-purple-600" />
                      Investment vs Returns Breakdown
                    </CardTitle>
                    <CardDescription>Visual comparison of costs and benefits</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <RechartsPieChart>
                        <Pie
                          data={[
                            {
                              name: "Total Investment",
                              value: valueMetrics.totalCosts3Year,
                              fill: "#ef4444"
                            },
                            {
                              name: "Expected Returns",
                              value: valueMetrics.totalBenefits3Year,
                              fill: "#10b981"
                            }
                          ]}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({name, value}) => `${name}: ${formatCurrency(value)}`}
                          outerRadius={100}
                          dataKey="value"
                        >
                        </Pie>
                        <Tooltip formatter={(value) => formatCurrency(value as number)} />
                        <Legend />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-lg">
                      <BarChart3 className="h-5 w-5 mr-2 text-blue-600" />
                      Cost Structure Analysis
                    </CardTitle>
                    <CardDescription>Detailed breakdown of investment components</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart
                        data={[
                          {
                            name: "Initial",
                            amount: businessMetrics.initialInvestment,
                            fill: "#dc2626"
                          },
                          {
                            name: "Operational (3yr)",
                            amount: businessMetrics.operationalCostMonthly * 36,
                            fill: "#ea580c"
                          },
                          {
                            name: "Maintenance (3yr)",
                            amount: businessMetrics.maintenanceCostAnnual * 3,
                            fill: "#d97706"
                          },
                          {
                            name: "Training",
                            amount: businessMetrics.trainingCost,
                            fill: "#ca8a04"
                          }
                        ]}
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis tickFormatter={(value) => `$${(value/1000).toFixed(0)}K`} />
                        <Tooltip formatter={(value) => formatCurrency(value as number)} />
                        <Bar dataKey="amount" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Performance Trends */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <LineChart className="h-5 w-5 mr-2 text-green-600" />
                    ROI Projection Over Time
                  </CardTitle>
                  <CardDescription>Expected return on investment trajectory over 3 years</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <AreaChart
                      data={[
                        { month: "Month 0", investment: valueMetrics.totalCosts3Year, returns: 0, cumulative: -valueMetrics.totalCosts3Year },
                        { month: "Month 6", investment: valueMetrics.totalCosts3Year, returns: (businessMetrics.expectedRevenueLift + businessMetrics.costSavingsAnnual) * 0.5, cumulative: -valueMetrics.totalCosts3Year + (businessMetrics.expectedRevenueLift + businessMetrics.costSavingsAnnual) * 0.5 },
                        { month: "Month 12", investment: valueMetrics.totalCosts3Year, returns: (businessMetrics.expectedRevenueLift + businessMetrics.costSavingsAnnual) * 1, cumulative: -valueMetrics.totalCosts3Year + (businessMetrics.expectedRevenueLift + businessMetrics.costSavingsAnnual) * 1 },
                        { month: "Month 18", investment: valueMetrics.totalCosts3Year, returns: (businessMetrics.expectedRevenueLift + businessMetrics.costSavingsAnnual) * 1.5, cumulative: -valueMetrics.totalCosts3Year + (businessMetrics.expectedRevenueLift + businessMetrics.costSavingsAnnual) * 1.5 },
                        { month: "Month 24", investment: valueMetrics.totalCosts3Year, returns: (businessMetrics.expectedRevenueLift + businessMetrics.costSavingsAnnual) * 2, cumulative: -valueMetrics.totalCosts3Year + (businessMetrics.expectedRevenueLift + businessMetrics.costSavingsAnnual) * 2 },
                        { month: "Month 30", investment: valueMetrics.totalCosts3Year, returns: (businessMetrics.expectedRevenueLift + businessMetrics.costSavingsAnnual) * 2.5, cumulative: -valueMetrics.totalCosts3Year + (businessMetrics.expectedRevenueLift + businessMetrics.costSavingsAnnual) * 2.5 },
                        { month: "Month 36", investment: valueMetrics.totalCosts3Year, returns: (businessMetrics.expectedRevenueLift + businessMetrics.costSavingsAnnual) * 3, cumulative: valueMetrics.netValue }
                      ]}
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={(value) => `$${(value/1000).toFixed(0)}K`} />
                      <Tooltip 
                        formatter={(value) => formatCurrency(value as number)}
                        labelFormatter={(label) => `Timeline: ${label}`}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="cumulative"
                        stroke="#10b981"
                        fill="#10b981"
                        fillOpacity={0.6}
                        name="Cumulative Net Value"
                      />
                      <Line
                        type="monotone"
                        dataKey="investment"
                        stroke="#ef4444"
                        strokeWidth={2}
                        dot={{ fill: "#ef4444" }}
                        name="Total Investment"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Performance Metrics Comparison */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-lg">
                      <TrendingUp className="h-5 w-5 mr-2 text-orange-600" />
                      Performance Improvements
                    </CardTitle>
                    <CardDescription>Key performance indicators and improvements</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart
                        data={[
                          {
                            metric: "Efficiency",
                            baseline: 100,
                            target: 100 + businessMetrics.efficiencyGainPercent,
                            improvement: businessMetrics.efficiencyGainPercent
                          },
                          {
                            metric: "Process Time",
                            baseline: 100,
                            target: 100 - businessMetrics.processTimeReductionPercent,
                            improvement: businessMetrics.processTimeReductionPercent
                          },
                          {
                            metric: "Productivity",
                            baseline: 100,
                            target: 100 + businessMetrics.employeeProductivityGain,
                            improvement: businessMetrics.employeeProductivityGain
                          },
                          {
                            metric: "Market Share",
                            baseline: 100,
                            target: 100 + businessMetrics.marketShareGrowthPercent,
                            improvement: businessMetrics.marketShareGrowthPercent
                          }
                        ]}
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="metric" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="baseline" fill="#94a3b8" name="Baseline" />
                        <Bar dataKey="target" fill="#3b82f6" name="Target" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-lg">
                      <Users className="h-5 w-5 mr-2 text-purple-600" />
                      Customer Satisfaction Trajectory
                    </CardTitle>
                    <CardDescription>NPS improvement over implementation timeline</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <RechartsLineChart
                        data={[
                          { month: "Start", nps: businessMetrics.npsBaselineScore },
                          { month: "3 Months", nps: businessMetrics.npsBaselineScore + (businessMetrics.npsTargetScore - businessMetrics.npsBaselineScore) * 0.2 },
                          { month: "6 Months", nps: businessMetrics.npsBaselineScore + (businessMetrics.npsTargetScore - businessMetrics.npsBaselineScore) * 0.4 },
                          { month: "12 Months", nps: businessMetrics.npsBaselineScore + (businessMetrics.npsTargetScore - businessMetrics.npsBaselineScore) * 0.7 },
                          { month: "18 Months", nps: businessMetrics.npsBaselineScore + (businessMetrics.npsTargetScore - businessMetrics.npsBaselineScore) * 0.9 },
                          { month: "24+ Months", nps: businessMetrics.npsTargetScore }
                        ]}
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis domain={[-100, 100]} />
                        <Tooltip 
                          formatter={(value) => [`${value}`, "NPS Score"]}
                          labelFormatter={(label) => `Timeline: ${label}`}
                        />
                        <Line
                          type="monotone"
                          dataKey="nps"
                          stroke="#8b5cf6"
                          strokeWidth={3}
                          dot={{ fill: "#8b5cf6", strokeWidth: 2, r: 6 }}
                        />
                      </RechartsLineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </>
      )}

      {/* Empty State */}
      {!selectedProjectId && (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <Calculator className="h-16 w-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">Select a Project to Begin</h3>
              <p className="text-sm text-gray-400 mb-6">
                Choose a transformation project above to configure metrics and calculate business value
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Business Metrics Configuration Dialog */}
      <Dialog open={showMetricsDialog} onOpenChange={setShowMetricsDialog}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <Settings className="h-5 w-5 mr-2" />
              Configure Business Metrics - {selectedProject?.name}
            </DialogTitle>
            <DialogDescription>
              Input comprehensive financial and performance metrics for accurate value calculation
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Investment Costs */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <DollarSign className="h-4 w-4 mr-2 text-red-600" />
                  Investment Costs
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="initialInvestment">Initial Investment (USD)</Label>
                  <Input
                    id="initialInvestment"
                    type="number"
                    value={businessMetrics.initialInvestment}
                    onChange={(e) => setBusinessMetrics(prev => ({
                      ...prev,
                      initialInvestment: parseFloat(e.target.value) || 0
                    }))}
                  />
                </div>
                <div>
                  <Label htmlFor="operationalCostMonthly">Monthly Operational Cost</Label>
                  <Input
                    id="operationalCostMonthly"
                    type="number"
                    value={businessMetrics.operationalCostMonthly}
                    onChange={(e) => setBusinessMetrics(prev => ({
                      ...prev,
                      operationalCostMonthly: parseFloat(e.target.value) || 0
                    }))}
                  />
                </div>
                <div>
                  <Label htmlFor="maintenanceCostAnnual">Annual Maintenance</Label>
                  <Input
                    id="maintenanceCostAnnual"
                    type="number"
                    value={businessMetrics.maintenanceCostAnnual}
                    onChange={(e) => setBusinessMetrics(prev => ({
                      ...prev,
                      maintenanceCostAnnual: parseFloat(e.target.value) || 0
                    }))}
                  />
                </div>
                <div>
                  <Label htmlFor="trainingCost">Training & Setup Cost</Label>
                  <Input
                    id="trainingCost"
                    type="number"
                    value={businessMetrics.trainingCost}
                    onChange={(e) => setBusinessMetrics(prev => ({
                      ...prev,
                      trainingCost: parseFloat(e.target.value) || 0
                    }))}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Expected Benefits */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <TrendingUp className="h-4 w-4 mr-2 text-green-600" />
                  Expected Benefits
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="expectedRevenueLift">Annual Revenue Lift</Label>
                  <Input
                    id="expectedRevenueLift"
                    type="number"
                    value={businessMetrics.expectedRevenueLift}
                    onChange={(e) => setBusinessMetrics(prev => ({
                      ...prev,
                      expectedRevenueLift: parseFloat(e.target.value) || 0
                    }))}
                  />
                </div>
                <div>
                  <Label htmlFor="costSavingsAnnual">Annual Cost Savings</Label>
                  <Input
                    id="costSavingsAnnual"
                    type="number"
                    value={businessMetrics.costSavingsAnnual}
                    onChange={(e) => setBusinessMetrics(prev => ({
                      ...prev,
                      costSavingsAnnual: parseFloat(e.target.value) || 0
                    }))}
                  />
                </div>
                <div>
                  <Label htmlFor="efficiencyGainPercent">Efficiency Gain (%)</Label>
                  <Input
                    id="efficiencyGainPercent"
                    type="number"
                    value={businessMetrics.efficiencyGainPercent}
                    onChange={(e) => setBusinessMetrics(prev => ({
                      ...prev,
                      efficiencyGainPercent: parseFloat(e.target.value) || 0
                    }))}
                    min="0"
                    max="100"
                  />
                </div>
                <div>
                  <Label htmlFor="processTimeReductionPercent">Process Time Reduction (%)</Label>
                  <Input
                    id="processTimeReductionPercent"
                    type="number"
                    value={businessMetrics.processTimeReductionPercent}
                    onChange={(e) => setBusinessMetrics(prev => ({
                      ...prev,
                      processTimeReductionPercent: parseFloat(e.target.value) || 0
                    }))}
                    min="0"
                    max="100"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Customer Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <Users className="h-4 w-4 mr-2 text-purple-600" />
                  Customer & Market Impact
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="npsBaselineScore">NPS Baseline Score</Label>
                  <Input
                    id="npsBaselineScore"
                    type="number"
                    value={businessMetrics.npsBaselineScore}
                    onChange={(e) => setBusinessMetrics(prev => ({
                      ...prev,
                      npsBaselineScore: parseFloat(e.target.value) || 0
                    }))}
                    min="-100"
                    max="100"
                  />
                </div>
                <div>
                  <Label htmlFor="npsTargetScore">NPS Target Score</Label>
                  <Input
                    id="npsTargetScore"
                    type="number"
                    value={businessMetrics.npsTargetScore}
                    onChange={(e) => setBusinessMetrics(prev => ({
                      ...prev,
                      npsTargetScore: parseFloat(e.target.value) || 0
                    }))}
                    min="-100"
                    max="100"
                  />
                </div>
                <div>
                  <Label htmlFor="customerRetentionImprovement">Customer Retention Improvement (%)</Label>
                  <Input
                    id="customerRetentionImprovement"
                    type="number"
                    value={businessMetrics.customerRetentionImprovement}
                    onChange={(e) => setBusinessMetrics(prev => ({
                      ...prev,
                      customerRetentionImprovement: parseFloat(e.target.value) || 0
                    }))}
                  />
                </div>
                <div>
                  <Label htmlFor="marketShareGrowthPercent">Market Share Growth (%)</Label>
                  <Input
                    id="marketShareGrowthPercent"
                    type="number"
                    value={businessMetrics.marketShareGrowthPercent}
                    onChange={(e) => setBusinessMetrics(prev => ({
                      ...prev,
                      marketShareGrowthPercent: parseFloat(e.target.value) || 0
                    }))}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Implementation Details */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <Target className="h-4 w-4 mr-2 text-blue-600" />
                  Implementation Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="implementationTimeMonths">Implementation Time (Months)</Label>
                  <Input
                    id="implementationTimeMonths"
                    type="number"
                    value={businessMetrics.implementationTimeMonths}
                    onChange={(e) => setBusinessMetrics(prev => ({
                      ...prev,
                      implementationTimeMonths: parseFloat(e.target.value) || 12
                    }))}
                    min="1"
                  />
                </div>
                <div>
                  <Label htmlFor="employeeProductivityGain">Employee Productivity Gain (%)</Label>
                  <Input
                    id="employeeProductivityGain"
                    type="number"
                    value={businessMetrics.employeeProductivityGain}
                    onChange={(e) => setBusinessMetrics(prev => ({
                      ...prev,
                      employeeProductivityGain: parseFloat(e.target.value) || 0
                    }))}
                  />
                </div>
                <div>
                  <Label htmlFor="riskLevel">Risk Assessment (0.1 = Low, 0.5 = High)</Label>
                  <Input
                    id="riskLevel"
                    type="number"
                    step="0.1"
                    value={businessMetrics.riskLevel}
                    onChange={(e) => setBusinessMetrics(prev => ({
                      ...prev,
                      riskLevel: parseFloat(e.target.value) || 0.2
                    }))}
                    min="0.1"
                    max="1.0"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowMetricsDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                setShowMetricsDialog(false);
                toast({
                  title: "Metrics Updated",
                  description: "Business metrics have been configured successfully!",
                });
              }}
              className="bg-purple-600 hover:bg-purple-700"
            >
              Save Configuration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}