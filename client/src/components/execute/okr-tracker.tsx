import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { Target, Plus, Edit, Trash2, Save, X } from "lucide-react";
import type { Project, OKR, InsertOKR } from "@shared/schema";

interface OKRFormData {
  department: string;
  objective: string;
  keyResults: string[];
  progress: number;
  quarter: string;
  year: number;
}

export default function OKRTracker() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingOKR, setEditingOKR] = useState<OKR | null>(null);

  const [formData, setFormData] = useState<OKRFormData>({
    department: "",
    objective: "",
    keyResults: ["", "", ""],
    progress: 0,
    quarter: "",
    year: new Date().getFullYear(),
  });

  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects"],
    retry: false,
  });

  const { data: okrs, isLoading: okrsLoading } = useQuery({
    queryKey: ["/api/projects", selectedProjectId, "okrs"],
    enabled: !!selectedProjectId,
    retry: false,
  });

  const createOKRMutation = useMutation({
    mutationFn: async (data: InsertOKR) => {
      await apiRequest("POST", "/api/okrs", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", selectedProjectId, "okrs"] });
      setShowAddForm(false);
      resetForm();
      toast({
        title: "Success",
        description: "OKR created successfully",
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
        description: "Failed to create OKR",
        variant: "destructive",
      });
    },
  });

  const updateOKRMutation = useMutation({
    mutationFn: async (data: { id: number; updates: Partial<InsertOKR> }) => {
      await apiRequest("PUT", `/api/okrs/${data.id}`, data.updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", selectedProjectId, "okrs"] });
      setEditingOKR(null);
      resetForm();
      toast({
        title: "Success",
        description: "OKR updated successfully",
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
        description: "Failed to update OKR",
        variant: "destructive",
      });
    },
  });

  const deleteOKRMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/okrs/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", selectedProjectId, "okrs"] });
      toast({
        title: "Success",
        description: "OKR deleted successfully",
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
        description: "Failed to delete OKR",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      department: "",
      objective: "",
      keyResults: ["", "", ""],
      progress: 0,
      quarter: "",
      year: new Date().getFullYear(),
    });
  };

  const handleAddOKR = () => {
    resetForm();
    setShowAddForm(true);
  };

  const handleEditOKR = (okr: OKR) => {
    const keyResults = okr.keyResults as string[] || ["", "", ""];
    setFormData({
      department: okr.department || "",
      objective: okr.objective || "",
      keyResults: keyResults.length >= 3 ? keyResults.slice(0, 3) : [...keyResults, ...Array(3 - keyResults.length).fill("")],
      progress: okr.progress || 0,
      quarter: okr.quarter || "",
      year: okr.year || new Date().getFullYear(),
    });
    setEditingOKR(okr);
    setShowAddForm(true);
  };

  const handleSaveOKR = () => {
    if (!selectedProjectId) return;

    const okrData: InsertOKR = {
      projectId: selectedProjectId,
      department: formData.department,
      objective: formData.objective,
      keyResults: formData.keyResults.filter(kr => kr.trim() !== ""),
      progress: formData.progress,
      quarter: formData.quarter,
      year: formData.year,
      ownerId: user?.id || "",
    };

    if (editingOKR) {
      updateOKRMutation.mutate({ id: editingOKR.id, updates: okrData });
    } else {
      createOKRMutation.mutate(okrData);
    }
  };

  const handleCancel = () => {
    setShowAddForm(false);
    setEditingOKR(null);
    resetForm();
  };

  const handleDeleteOKR = (id: number) => {
    if (confirm("Are you sure you want to delete this OKR?")) {
      deleteOKRMutation.mutate(id);
    }
  };

  const getDepartmentColor = (department: string) => {
    const colors = {
      "IT": "bg-blue-100 text-blue-800",
      "Operations": "bg-green-100 text-green-800",
      "Finance": "bg-orange-100 text-orange-800",
      "HR": "bg-purple-100 text-purple-800",
      "Marketing": "bg-pink-100 text-pink-800",
      "Sales": "bg-red-100 text-red-800",
    };
    return colors[department as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return "bg-green-500";
    if (progress >= 60) return "bg-yellow-500";
    if (progress >= 40) return "bg-orange-500";
    return "bg-red-500";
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
                <Target className="h-5 w-5 mr-2" />
                Cross-Departmental OKRs
              </CardTitle>
              <CardDescription>
                Track objectives and key results across different departments
              </CardDescription>
            </div>
            {selectedProjectId && (
              <Button onClick={handleAddOKR} className="bg-primary text-white hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Add OKR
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

            {/* Add/Edit OKR Form */}
            {showAddForm && (
              <Card>
                <CardHeader>
                  <CardTitle>{editingOKR ? "Edit OKR" : "Add New OKR"}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="department">Department</Label>
                        <Select value={formData.department} onValueChange={(value) => setFormData(prev => ({ ...prev, department: value }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select department" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="IT">IT Department</SelectItem>
                            <SelectItem value="Operations">Operations</SelectItem>
                            <SelectItem value="Finance">Finance</SelectItem>
                            <SelectItem value="HR">Human Resources</SelectItem>
                            <SelectItem value="Marketing">Marketing</SelectItem>
                            <SelectItem value="Sales">Sales</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="progress">Progress (%)</Label>
                        <Input
                          id="progress"
                          type="number"
                          min="0"
                          max="100"
                          value={formData.progress}
                          onChange={(e) => setFormData(prev => ({ ...prev, progress: parseInt(e.target.value) || 0 }))}
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="objective">Objective</Label>
                      <Textarea
                        id="objective"
                        value={formData.objective}
                        onChange={(e) => setFormData(prev => ({ ...prev, objective: e.target.value }))}
                        placeholder="Define the main objective..."
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label>Key Results</Label>
                      <div className="space-y-2">
                        {formData.keyResults.map((kr, index) => (
                          <Input
                            key={index}
                            value={kr}
                            onChange={(e) => {
                              const newKeyResults = [...formData.keyResults];
                              newKeyResults[index] = e.target.value;
                              setFormData(prev => ({ ...prev, keyResults: newKeyResults }));
                            }}
                            placeholder={`Key Result ${index + 1}...`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="quarter">Quarter</Label>
                        <Select value={formData.quarter} onValueChange={(value) => setFormData(prev => ({ ...prev, quarter: value }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select quarter" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Q1">Q1</SelectItem>
                            <SelectItem value="Q2">Q2</SelectItem>
                            <SelectItem value="Q3">Q3</SelectItem>
                            <SelectItem value="Q4">Q4</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="year">Year</Label>
                        <Input
                          id="year"
                          type="number"
                          value={formData.year}
                          onChange={(e) => setFormData(prev => ({ ...prev, year: parseInt(e.target.value) || new Date().getFullYear() }))}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={handleCancel}>
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                      <Button 
                        onClick={handleSaveOKR}
                        disabled={createOKRMutation.isPending || updateOKRMutation.isPending}
                        className="bg-primary text-white hover:bg-blue-700"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        {editingOKR ? "Update OKR" : "Create OKR"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* OKRs List */}
            {selectedProjectId && (
              <div>
                {okrsLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                  </div>
                ) : okrs && okrs.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {okrs.map((okr: OKR) => (
                      <Card key={okr.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between mb-4">
                            <Badge className={getDepartmentColor(okr.department || "")}>
                              {okr.department}
                            </Badge>
                            <div className="flex space-x-1">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEditOKR(okr)}
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDeleteOKR(okr.id)}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                          <div className="space-y-3">
                            <div>
                              <div className="font-medium text-sm mb-2">{okr.objective}</div>
                              <div className="text-xs text-gray-500 mb-2">Key Results:</div>
                              <ul className="space-y-1 text-xs text-gray-600">
                                {(okr.keyResults as string[] || []).map((kr, index) => (
                                  <li key={index} className="flex items-start">
                                    <span className="mr-1">•</span>
                                    <span>{kr}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-gray-500">Progress</span>
                                <span className="text-xs font-medium">{okr.progress || 0}%</span>
                              </div>
                              <Progress value={okr.progress || 0} className="h-2" />
                            </div>
                            {okr.quarter && okr.year && (
                              <div className="text-xs text-gray-500">
                                {okr.quarter} {okr.year}
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Target className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-500 mb-4">No OKRs found for this project</p>
                    <Button onClick={handleAddOKR} className="bg-primary text-white hover:bg-blue-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Create First OKR
                    </Button>
                  </div>
                )}
              </div>
            )}

            {!selectedProjectId && projects && projects.length > 0 && (
              <div className="text-center py-8">
                <Target className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-500 mb-4">Select a project to manage OKRs</p>
              </div>
            )}

            {!projects || projects.length === 0 ? (
              <div className="text-center py-8">
                <Target className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-500 mb-4">No projects found</p>
                <p className="text-sm text-gray-400">
                  Create a project first to manage OKRs
                </p>
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
