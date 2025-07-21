import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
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
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Activity,
  Target,
  Users,
  TrendingUp,
  Lightbulb,
  Heart,
  Clock,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Zap,
  BarChart3,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";

interface MomentumMetric {
  id: string;
  name: string;
  category: string;
  current: number;
  target: number;
  unit: string;
  status: 'excellent' | 'good' | 'warning' | 'critical';
  trend: 'up' | 'down' | 'stable';
  lastUpdated: string;
}

const COLORS = {
  excellent: '#10b981', // Green
  good: '#3b82f6',      // Blue
  warning: '#f59e0b',   // Yellow
  critical: '#ef4444',  // Red
};

export default function MomentumTracker() {
  const { user } = useAuth();
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);

  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects"],
    enabled: !!user,
    retry: false,
  });

  // Sample momentum data - in real implementation, this would come from API
  const momentumData: MomentumMetric[] = [
    // Initiative Progress
    {
      id: "initiatives_ontime",
      name: "Initiatives On-Time",
      category: "Initiative Progress",
      current: 78,
      target: 85,
      unit: "%",
      status: 'warning',
      trend: 'up',
      lastUpdated: "2025-07-21"
    },
    {
      id: "milestone_completion",
      name: "Milestone Completion",
      category: "Initiative Progress",
      current: 92,
      target: 95,
      unit: "%",
      status: 'good',
      trend: 'up',
      lastUpdated: "2025-07-21"
    },
    {
      id: "delivery_velocity",
      name: "Delivery Velocity",
      category: "Initiative Progress",
      current: 1.2,
      target: 1.5,
      unit: "initiatives/month",
      status: 'warning',
      trend: 'stable',
      lastUpdated: "2025-07-21"
    },
    
    // Adoption & Engagement
    {
      id: "user_adoption",
      name: "User Adoption Rate",
      category: "Adoption & Engagement",
      current: 67,
      target: 80,
      unit: "%",
      status: 'warning',
      trend: 'up',
      lastUpdated: "2025-07-21"
    },
    {
      id: "training_completion",
      name: "Training Completion",
      category: "Adoption & Engagement",
      current: 89,
      target: 90,
      unit: "%",
      status: 'good',
      trend: 'up',
      lastUpdated: "2025-07-21"
    },
    {
      id: "change_readiness",
      name: "Change Readiness Score",
      category: "Adoption & Engagement",
      current: 7.2,
      target: 8.0,
      unit: "/10",
      status: 'good',
      trend: 'up',
      lastUpdated: "2025-07-21"
    },

    // Impact & Outcomes
    {
      id: "cost_savings",
      name: "Cost Savings Achieved",
      category: "Impact & Outcomes",
      current: 1250000,
      target: 1500000,
      unit: "$",
      status: 'warning',
      trend: 'up',
      lastUpdated: "2025-07-21"
    },
    {
      id: "cycle_time_reduction",
      name: "Process Cycle Time Reduction",
      category: "Impact & Outcomes",
      current: 35,
      target: 40,
      unit: "%",
      status: 'good',
      trend: 'up',
      lastUpdated: "2025-07-21"
    },
    {
      id: "customer_experience",
      name: "Customer Experience Score",
      category: "Impact & Outcomes",
      current: 8.1,
      target: 8.5,
      unit: "/10",
      status: 'good',
      trend: 'up',
      lastUpdated: "2025-07-21"
    },

    // Innovation
    {
      id: "experiments_launched",
      name: "Experiments Launched",
      category: "Innovation",
      current: 12,
      target: 15,
      unit: "per quarter",
      status: 'warning',
      trend: 'stable',
      lastUpdated: "2025-07-21"
    },
    {
      id: "innovation_success_rate",
      name: "Innovation Success Rate",
      category: "Innovation",
      current: 24,
      target: 30,
      unit: "%",
      status: 'warning',
      trend: 'down',
      lastUpdated: "2025-07-21"
    },
    {
      id: "idea_to_implementation",
      name: "Idea-to-Implementation Speed",
      category: "Innovation",
      current: 45,
      target: 30,
      unit: "days",
      status: 'critical',
      trend: 'down',
      lastUpdated: "2025-07-21"
    },

    // Culture & Alignment
    {
      id: "digital_maturity",
      name: "Digital Maturity Index",
      category: "Culture & Alignment",
      current: 6.8,
      target: 8.0,
      unit: "/10",
      status: 'warning',
      trend: 'up',
      lastUpdated: "2025-07-21"
    },
    {
      id: "leadership_alignment",
      name: "Leadership Alignment",
      category: "Culture & Alignment",
      current: 85,
      target: 90,
      unit: "%",
      status: 'good',
      trend: 'stable',
      lastUpdated: "2025-07-21"
    },
    {
      id: "employee_participation",
      name: "Employee Participation",
      category: "Culture & Alignment",
      current: 72,
      target: 85,
      unit: "%",
      status: 'warning',
      trend: 'up',
      lastUpdated: "2025-07-21"
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'excellent':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'good':
        return <CheckCircle className="h-4 w-4 text-blue-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'critical':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-3 w-3 text-green-500" />;
      case 'down':
        return <TrendingUp className="h-3 w-3 text-red-500 transform rotate-180" />;
      case 'stable':
        return <Activity className="h-3 w-3 text-gray-500" />;
      default:
        return <Activity className="h-3 w-3 text-gray-400" />;
    }
  };

  const formatValue = (value: number, unit: string) => {
    if (unit === '$') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(value);
    }
    if (unit === 'days' && value >= 30) {
      return `${(value / 30).toFixed(1)} months`;
    }
    return `${value}${unit}`;
  };

  const calculateProgress = (current: number, target: number, unit: string) => {
    if (unit === 'days') {
      // For days (lower is better), invert the calculation
      return Math.max(0, Math.min(100, ((target - current + target) / target) * 100));
    }
    return Math.max(0, Math.min(100, (current / target) * 100));
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Initiative Progress':
        return <Target className="h-5 w-5 text-blue-600" />;
      case 'Adoption & Engagement':
        return <Users className="h-5 w-5 text-green-600" />;
      case 'Impact & Outcomes':
        return <TrendingUp className="h-5 w-5 text-purple-600" />;
      case 'Innovation':
        return <Lightbulb className="h-5 w-5 text-orange-600" />;
      case 'Culture & Alignment':
        return <Heart className="h-5 w-5 text-red-600" />;
      default:
        return <Activity className="h-5 w-5 text-gray-600" />;
    }
  };

  const categories = [...new Set(momentumData.map(item => item.category))];

  // Prepare data for radar chart
  const radarData = categories.map(category => {
    const categoryMetrics = momentumData.filter(item => item.category === category);
    const avgProgress = categoryMetrics.reduce((sum, metric) => 
      sum + calculateProgress(metric.current, metric.target, metric.unit), 0
    ) / categoryMetrics.length;
    
    return {
      category: category.replace(' & ', '\n& '),
      progress: Math.round(avgProgress),
      fullMark: 100
    };
  });

  // Status distribution for pie chart
  const statusDistribution = [
    { name: 'Excellent', value: momentumData.filter(m => m.status === 'excellent').length, color: COLORS.excellent },
    { name: 'Good', value: momentumData.filter(m => m.status === 'good').length, color: COLORS.good },
    { name: 'Warning', value: momentumData.filter(m => m.status === 'warning').length, color: COLORS.warning },
    { name: 'Critical', value: momentumData.filter(m => m.status === 'critical').length, color: COLORS.critical },
  ].filter(item => item.value > 0);

  if (projectsLoading) {
    return <div className="flex justify-center p-8">Loading projects...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="h-5 w-5 mr-2 text-purple-600" />
            Momentum Tracker Dashboard
          </CardTitle>
          <CardDescription>
            Monitor the progress of transformational initiatives across 5 key areas with real-time indicators
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="project-select" className="text-sm font-medium mb-2 block">
                Select Project for Analysis
              </label>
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
                disabled={!selectedProjectId}
                className="flex-1 bg-purple-600 hover:bg-purple-700"
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Overview Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Overall Health Status</CardTitle>
            <CardDescription>Distribution of metric statuses</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Category Performance</CardTitle>
            <CardDescription>Progress across transformation areas</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="category" className="text-xs" />
                <PolarRadiusAxis angle={90} domain={[0, 100]} />
                <Radar
                  name="Progress %"
                  dataKey="progress"
                  stroke="#8b5cf6"
                  fill="#8b5cf6"
                  fillOpacity={0.3}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Metrics by Category */}
      {categories.map((category) => {
        const categoryMetrics = momentumData.filter(item => item.category === category);
        
        return (
          <Card key={category}>
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                {getCategoryIcon(category)}
                <span className="ml-2">{category}</span>
              </CardTitle>
              <CardDescription>
                {categoryMetrics.length} metrics tracked with real-time indicators
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {categoryMetrics.map((metric) => {
                  const progress = calculateProgress(metric.current, metric.target, metric.unit);
                  
                  return (
                    <Card key={metric.id} className="border">
                      <CardContent className="pt-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(metric.status)}
                            <Badge 
                              variant="secondary" 
                              className={`text-xs ${
                                metric.status === 'excellent' ? 'bg-green-100 text-green-800' :
                                metric.status === 'good' ? 'bg-blue-100 text-blue-800' :
                                metric.status === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}
                            >
                              {metric.status.toUpperCase()}
                            </Badge>
                          </div>
                          {getTrendIcon(metric.trend)}
                        </div>
                        
                        <h4 className="font-medium text-sm mb-2">{metric.name}</h4>
                        
                        <div className="space-y-3">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Current:</span>
                            <span className="font-medium">{formatValue(metric.current, metric.unit)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Target:</span>
                            <span className="font-medium">{formatValue(metric.target, metric.unit)}</span>
                          </div>
                          
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span>Progress</span>
                              <span>{Math.round(progress)}%</span>
                            </div>
                            <Progress 
                              value={progress} 
                              className={`h-2 ${
                                metric.status === 'excellent' ? '[&>*]:bg-green-500' :
                                metric.status === 'good' ? '[&>*]:bg-blue-500' :
                                metric.status === 'warning' ? '[&>*]:bg-yellow-500' :
                                '[&>*]:bg-red-500'
                              }`}
                            />
                          </div>
                          
                          <div className="text-xs text-gray-500">
                            Updated: {new Date(metric.lastUpdated).toLocaleDateString()}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        );
      })}

      {/* Summary Table */}
      <Card>
        <CardHeader>
          <CardTitle>Comprehensive Metrics Summary</CardTitle>
          <CardDescription>All transformation metrics in tabular format</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-4">Status</th>
                  <th className="text-left py-2 px-4">Metric</th>
                  <th className="text-left py-2 px-4">Category</th>
                  <th className="text-left py-2 px-4">Current</th>
                  <th className="text-left py-2 px-4">Target</th>
                  <th className="text-left py-2 px-4">Progress</th>
                  <th className="text-left py-2 px-4">Trend</th>
                </tr>
              </thead>
              <tbody>
                {momentumData.map((metric) => {
                  const progress = calculateProgress(metric.current, metric.target, metric.unit);
                  
                  return (
                    <tr key={metric.id} className="border-b hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(metric.status)}
                          <Badge 
                            variant="secondary" 
                            className={`text-xs ${
                              metric.status === 'excellent' ? 'bg-green-100 text-green-800' :
                              metric.status === 'good' ? 'bg-blue-100 text-blue-800' :
                              metric.status === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}
                          >
                            {metric.status.charAt(0).toUpperCase() + metric.status.slice(1)}
                          </Badge>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium">{metric.name}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{metric.category}</td>
                      <td className="py-3 px-4 font-medium">{formatValue(metric.current, metric.unit)}</td>
                      <td className="py-3 px-4">{formatValue(metric.target, metric.unit)}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <div className="w-16">
                            <Progress value={progress} className="h-2" />
                          </div>
                          <span className="text-sm font-medium">{Math.round(progress)}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center">
                          {getTrendIcon(metric.trend)}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}