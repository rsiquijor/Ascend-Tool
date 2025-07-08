import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { TrendingUp, DollarSign, Target, Plus, Edit, Trash2, Save, X, BarChart3 } from "lucide-react";
import type { Project, ValueMetric, InsertValueMetric } from "@shared/schema";

interface MetricFormData {
  metricName: string;
  category: string;
  baselineValue: number;
  currentValue: number;
  targetValue: number;
  unit: string;
  measurementDate: string;
  notes: string;
}

export default function ValueDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingMetric, setEditingMetric] = useState<ValueMetric | null>(null);

  const [formData, setFormData] = useState<MetricFormData>({
    metricName: "",
    category: "",
    baselineValue: 0,
    currentValue: 0,
    targetValue: 0,
    unit: "",
    measurementDate: "",
    notes: "",
  });

  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects"],
    retry: false,
  });

  const { data: valueMetrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["/api/projects", selectedProjectId, "value-metrics"],
    enabled: !!selectedProjectId,
    retry: false,
  });

  const createMetricMutation = useMutation({
    mutationFn: async (data: InsertValueMetric) => {
      await apiRequest("POST", "/api/value-metrics", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", selectedProjectId, "value-metrics"] });
      setShowAddForm(false);
      resetForm();
      toast({
        title: "Success",
        description: "Value metric created successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create value metric",
        variant: "destructive",
      });
    },
  });

  const updateMetricMutation = useMutation({
    mutationFn: async (data: { id: number; updates: Partial<InsertValueMetric> }) => {
      await apiRequest("PUT", `/api/value-metrics/${data.id}`, data.updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", selectedProjectId, "value-metrics"] });
      setEditingMetric(null);
      resetForm();
      toast({
        title: "Success",
        description: "Value metric updated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update value metric",
        variant: "destructive",
      });
    },
  });

  const deleteMetricMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/value-metrics/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", selectedProjectId, "value-metrics"] });
      toast({
        title: "Success",
        description: "Value metric deleted successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete value metric",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      metricName: "",
      category: "",
      baselineValue: 0,
      currentValue: 0,
      targetValue: 0,
      unit: "",
      measurementDate: "",
      notes: "",
    });
  };

  const handleAddMetric = () => {
    resetForm();
    setShowAddForm(true);
  };

  const handleEditMetric = (metric: ValueMetric) => {
    setFormData({
      metricName: metric.metricName || "",
      category: metric.category || "",
      baselineValue: parseFloat(metric.baselineValue?.toString() || "0"),
      currentValue: parseFloat(metric.currentValue?.toString() || "0"),
      targetValue: parseFloat(metric.targetValue?.toString() || "0"),
      unit: metric.unit || "",
      measurementDate: metric.measurementDate ? new Date(metric.measurementDate).toISOString().split('T')[0] : "",
      notes: metric.notes || "",
    });
    setEditingMetric(metric);
    setShowAddForm(true);
  };

  const handleSaveMetric = () => {
    if (!selectedProjectId) return;

    const metricData: InsertValueMetric = {
      projectId: selectedProjectId,
      metricName: formData.metricName,
      category: formData.category,
      baselineValue: formData.baselineValue,
      currentValue: formData.currentValue,
      targetValue: formData.targetValue,
      unit: formData.unit,
      measurementDate: formData.measurementDate ? new Date(formData.measurementDate) : null,
      notes: formData.notes,
      createdBy: user?.id || "",
    };

    if (editingMetric) {
      updateMetricMutation.mutate({ id: editingMetric.id, updates: metricData });
    } else {
      createMetricMutation.mutate(metricData);
    }
  };

  const handleCancel = () => {
    setShowAddForm(false);
    setEditingMetric(null);
    resetForm();
  };

  const handleDeleteMetric = (id: number) => {
    if (confirm("Are you sure you want to delete this value metric?")) {
      deleteMetricMutation.mutate(id);
    }
  };

  const formatValue = (value: number | null | undefined, unit: string | null | undefined) => {
    if (value === null || value === undefined) return "N/A";
    const formattedValue = typeof value === 'number' ? value.toLocaleString() : value;
    return unit ? `${formattedValue} ${unit}` : formattedValue.toString();
  };

  const calculateProgress = (baseline: number | null, current: number | null, target: number | null) => {
    if (!baseline || !current || !target) return 0;
    if (target === baseline) return 100;
    
    const progress = ((current - baseline) / (target - baseline)) * 100;
    return Math.max(0, Math.min(100, progress));
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return "bg-green-500";
    if (progress >= 60) return "bg-yellow-500";
    if (progress >= 40) return "bg-orange-500";
    return "bg-red-500";
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      "Financial": "bg-green-100 text-green-800",
      "Operational": "bg-blue-100 text-blue-800",
      "Customer": "bg-purple-100 text-purple-800",
      "Process": "bg-orange-100 text-orange-800",
      "Technology": "bg-red-100 text-red-800",
    };
    return colors[category as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  if (projectsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                Value Calculator & Metrics
              </CardTitle>
              <CardDescription>
                Track and measure digital transformation value delivery
              </CardDescription>
            </div>
            {selectedProjectId && (
              <Button onClick={handleAddMetric} className="bg-success text-white hover:bg-green-700">
                <Plus className="h-4 w-4 mr-2" />
                Add Metric
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Project Selection */}
            <div>
              <Label htmlFor="project-select">Select Project</Label>
              <select
                id="project-select"
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                value={selectedProjectId || ""}
                onChange={(e) => setSelectedProjectId(e.target.value ? parseInt(e.target.value) : null)}
              >
                <option value="">Choose a project...</option>
                {projects?.map((project: Project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Add/Edit Metric Form */}
            {showAddForm && (
              <Card>
                <CardHeader>
                  <CardTitle>{editingMetric ? "Edit Value Metric" : "Add New Value Metric"}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="metric-name">Metric Name</Label>
                        <Input
                          id="metric-name"
                          value={formData.metricName}
                          onChange={(e) => setFormData(prev => ({ ...prev, metricName: e.target.value }))}
                          placeholder="e.g., Process Efficiency"
                        />
                      </div>
                      <div>
                        <Label htmlFor="category">Category</Label>
                        <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Financial">Financial</SelectItem>
                            <SelectItem value="Operational">Operational</SelectItem>
                            <SelectItem value="Customer">Customer</SelectItem>
                            <SelectItem value="Process">Process</SelectItem>
                            <SelectItem value="Technology">Technology</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <Label htmlFor="baseline-value">Baseline Value</Label>
                        <Input
                          id="baseline-value"
                          type="number"
                          value={formData.baselineValue}
                          onChange={(e) => setFormData(prev => ({ ...prev, baselineValue: parseFloat(e.target.value) || 0 }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="current-value">Current Value</Label>
                        <Input
                          id="current-value"
                          type="number"
                          value={formData.currentValue}
                          onChange={(e) => setFormData(prev => ({ ...prev, currentValue: parseFloat(e.target.value) || 0 }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="target-value">Target Value</Label>
                        <Input
                          id="target-value"
                          type="number"
                          value={formData.targetValue}
                          onChange={(e) => setFormData(prev => ({ ...prev, targetValue: parseFloat(e.target.value) || 0 }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="unit">Unit</Label>
                        <Input
                          id="unit"
                          value={formData.unit}
                          onChange={(e) => setFormData(prev => ({ ...prev, unit: e.target.value }))}
                          placeholder="e.g., %, hours, $"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="measurement-date">Measurement Date</Label>
                        <Input
                          id="measurement-date"
                          type="date"
                          value={formData.measurementDate}
                          onChange={(e) => setFormData(prev => ({ ...prev, measurementDate: e.target.value }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="notes">Notes</Label>
                        <Input
                          id="notes"
                          value={formData.notes}
                          onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                          placeholder="Additional notes..."
                        />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={handleCancel}>
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                      <Button 
                        onClick={handleSaveMetric}
                        disabled={createMetricMutation.isPending || updateMetricMutation.isPending}
                        className="bg-success text-white hover:bg-green-700"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        {editingMetric ? "Update Metric" : "Create Metric"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Value Metrics Display */}
            {selectedProjectId && (
              <div>
                {metricsLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                  </div>
                ) : valueMetrics && valueMetrics.length > 0 ? (
                  <div className="space-y-6">
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <Card>
                        <CardContent className="pt-6">
                          <div className="flex items-center space-x-2">
                            <Target className="h-8 w-8 text-blue-600" />
                            <div>
                              <div className="text-2xl font-bold">{valueMetrics.length}</div>
                              <div className="text-sm text-gray-600">Total Metrics</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card>
                        <CardContent className="pt-6">
                          <div className="flex items-center space-x-2">
                            <TrendingUp className="h-8 w-8 text-green-600" />
                            <div>
                              <div className="text-2xl font-bold">
                                {valueMetrics.filter((m: ValueMetric) => {
                                  const progress = calculateProgress(m.baselineValue, m.currentValue, m.targetValue);
                                  return progress >= 80;
                                }).length}
                              </div>
                              <div className="text-sm text-gray-600">On Track</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card>
                        <CardContent className="pt-6">
                          <div className="flex items-center space-x-2">
                            <div className="h-8 w-8 bg-orange-500 rounded flex items-center justify-center text-white font-bold">%</div>
                            <div>
                              <div className="text-2xl font-bold">
                                {Math.round(valueMetrics.reduce((sum: number, m: ValueMetric) => {
                                  const progress = calculateProgress(m.baselineValue, m.currentValue, m.targetValue);
                                  return sum + progress;
                                }, 0) / valueMetrics.length)}%
                              </div>
                              <div className="text-sm text-gray-600">Avg Progress</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Metrics List */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {valueMetrics.map((metric: ValueMetric) => {
                        const progress = calculateProgress(metric.baselineValue, metric.currentValue, metric.targetValue);
                        
                        return (
                          <Card key={metric.id} className="hover:shadow-md transition-shadow">
                            <CardContent className="pt-6">
                              <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center space-x-3">
                                  <h3 className="font-semibold">{metric.metricName}</h3>
                                  <Badge className={getCategoryColor(metric.category || "")}>
                                    {metric.category}
                                  </Badge>
                                </div>
                                <div className="flex space-x-1">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleEditMetric(metric)}
                                  >
                                    <Edit className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleDeleteMetric(metric.id)}
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                              
                              <div className="space-y-4">
                                <div className="grid grid-cols-3 gap-4 text-sm">
                                  <div className="text-center">
                                    <div className="text-gray-500">Baseline</div>
                                    <div className="font-semibold">
                                      {formatValue(metric.baselineValue, metric.unit)}
                                    </div>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-gray-500">Current</div>
                                    <div className="font-semibold text-blue-600">
                                      {formatValue(metric.currentValue, metric.unit)}
                                    </div>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-gray-500">Target</div>
                                    <div className="font-semibold text-green-600">
                                      {formatValue(metric.targetValue, metric.unit)}
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-500">Progress</span>
                                    <span className="text-sm font-medium">{Math.round(progress)}%</span>
                                  </div>
                                  <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div 
                                      className={`${getProgressColor(progress)} h-2 rounded-full transition-all`}
                                      style={{ width: `${Math.min(100, progress)}%` }}
                                    ></div>
                                  </div>
                                </div>
                                
                                {metric.notes && (
                                  <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
                                    {metric.notes}
                                  </div>
                                )}
                                
                                {metric.measurementDate && (
                                  <div className="text-xs text-gray-500">
                                    Last measured: {new Date(metric.measurementDate).toLocaleDateString()}
                                  </div>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-500 mb-4">No value metrics found for this project</p>
                    <Button onClick={handleAddMetric} className="bg-success text-white hover:bg-green-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Create First Metric
                    </Button>
                  </div>
                )}
              </div>
            )}

            {!selectedProjectId && projects && projects.length > 0 && (
              <div className="text-center py-8">
                <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-500 mb-4">Select a project to view value metrics</p>
              </div>
            )}

            {!projects || projects.length === 0 ? (
              <div className="text-center py-8">
                <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-500 mb-4">No projects found</p>
                <p className="text-sm text-gray-400">
                  Create a project first to track value metrics
                </p>
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
