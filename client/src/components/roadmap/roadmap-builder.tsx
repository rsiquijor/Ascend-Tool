import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Plus, Edit, Trash2, Clock, DollarSign, Users, BarChart3, Upload, Target, Crosshair, FolderKanban, TrendingUp, ChevronDown, ChevronUp } from "lucide-react";
import type { MasterVision, VisionGoal } from "@shared/schema";
import * as XLSX from "xlsx";

interface RoadmapItem {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: "high" | "medium" | "low";
  startDate: string;
  endDate: string;
  status: "planned" | "in-progress" | "completed";
  assignee: string;
  estimatedCost: number;
}

interface RoadmapBuilderProps {
  projectId: number;
}

export default function RoadmapBuilder({ projectId }: RoadmapBuilderProps) {
  const { toast } = useToast();
  const [viewMode, setViewMode] = useState<"list" | "gantt">("list");
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Fetch master visions for the project
  const { data: masterVisions = [] } = useQuery<MasterVision[]>({
    queryKey: [`/api/projects/${projectId}/master-visions`],
  });

  // Fetch all goals for the first master vision (if exists)
  const { data: allGoals = [] } = useQuery<VisionGoal[]>({
    queryKey: [`/api/master-visions/${masterVisions[0]?.id}/goals`],
    enabled: masterVisions.length > 0,
  });

  const [roadmapItems, setRoadmapItems] = useState<RoadmapItem[]>([
    {
      id: "1",
      title: "Digital Skills Assessment",
      description: "Evaluate current digital capabilities across all departments",
      category: "People",
      priority: "high",
      startDate: "2024-02-01",
      endDate: "2024-02-28",
      status: "planned",
      assignee: "HR Team",
      estimatedCost: 15000
    },
    {
      id: "2",
      title: "Process Automation Platform",
      description: "Implement workflow automation for key business processes",
      category: "Technology",
      priority: "high",
      startDate: "2024-03-01",
      endDate: "2024-06-30",
      status: "planned",
      assignee: "IT Team",
      estimatedCost: 250000
    },
    {
      id: "3",
      title: "Change Management Training",
      description: "Prepare organization for digital transformation changes",
      category: "People",
      priority: "medium",
      startDate: "2024-04-01",
      endDate: "2024-05-31",
      status: "planned",
      assignee: "L&D Team",
      estimatedCost: 30000
    }
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<RoadmapItem | null>(null);
  const [showStrategicOverview, setShowStrategicOverview] = useState(true);

  // Categorize vision goals by type
  const goals = allGoals.filter(g => g.type === 'goal');
  const objectives = allGoals.filter(g => g.type === 'objective');
  const projects = allGoals.filter(g => g.type === 'project');
  const successMetrics = allGoals.filter(g => g.type === 'metric');

  const categories = ["People", "Process", "Technology", "Strategy", "Culture"];
  const priorities = ["high", "medium", "low"];
  const statuses = ["planned", "in-progress", "completed"];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-red-100 text-red-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "low": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "planned": return "bg-blue-100 text-blue-800";
      case "in-progress": return "bg-orange-100 text-orange-800";
      case "completed": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const handleAddItem = () => {
    const newItem: RoadmapItem = {
      id: Date.now().toString(),
      title: "",
      description: "",
      category: "",
      priority: "medium",
      startDate: "",
      endDate: "",
      status: "planned",
      assignee: "",
      estimatedCost: 0
    };
    setEditingItem(newItem);
    setShowAddForm(true);
  };

  const handleSaveItem = (item: RoadmapItem) => {
    if (roadmapItems.find(i => i.id === item.id)) {
      setRoadmapItems(items => items.map(i => i.id === item.id ? item : i));
    } else {
      setRoadmapItems(items => [...items, item]);
    }
    setShowAddForm(false);
    setEditingItem(null);
  };

  const handleDeleteItem = (id: string) => {
    setRoadmapItems(items => items.filter(i => i.id !== id));
  };

  const handleBuildRoadmap = () => {
    if (allGoals.length === 0) {
      toast({
        title: "No Goals Found",
        description: "Please create goals in the Strategize section first to build a roadmap.",
        variant: "destructive",
      });
      return;
    }

    // Create roadmap items from goals and objectives, sorted by priority
    const goalsByPriority = allGoals
      .filter(goal => goal.type === 'goal')
      .sort((a, b) => {
        const priorityOrder = { 'high': 0, 'medium': 1, 'low': 2 };
        return (priorityOrder[a.priority] || 1) - (priorityOrder[b.priority] || 1);
      });

    const objectivesByPriority = allGoals
      .filter(goal => goal.type === 'objective')
      .sort((a, b) => {
        const priorityOrder = { 'high': 0, 'medium': 1, 'low': 2 };
        return (priorityOrder[a.priority] || 1) - (priorityOrder[b.priority] || 1);
      });

    const newRoadmapItems: RoadmapItem[] = [];
    let currentDate = new Date();
    let itemCounter = 1;

    // Add goals as major initiatives
    goalsByPriority.forEach((goal, index) => {
      const startDate = new Date(currentDate);
      const endDate = new Date(currentDate);
      endDate.setMonth(endDate.getMonth() + (goal.priority === 'high' ? 6 : goal.priority === 'medium' ? 8 : 12));

      const estimatedCost = goal.priority === 'high' ? 150000 : goal.priority === 'medium' ? 100000 : 75000;

      newRoadmapItems.push({
        id: `goal-${goal.id}`,
        title: goal.title,
        description: goal.description || `Strategic goal: ${goal.title}`,
        category: "Strategy",
        priority: goal.priority as "high" | "medium" | "low",
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
        status: "planned",
        assignee: "Strategy Team",
        estimatedCost: estimatedCost
      });

      currentDate.setMonth(currentDate.getMonth() + 1); // Stagger start dates
    });

    // Add objectives as sub-initiatives
    objectivesByPriority.forEach((objective, index) => {
      const startDate = new Date(currentDate);
      const endDate = new Date(currentDate);
      endDate.setMonth(endDate.getMonth() + (objective.priority === 'high' ? 3 : objective.priority === 'medium' ? 4 : 6));

      const estimatedCost = objective.priority === 'high' ? 75000 : objective.priority === 'medium' ? 50000 : 35000;

      newRoadmapItems.push({
        id: `objective-${objective.id}`,
        title: objective.title,
        description: objective.description || `Implementation objective: ${objective.title}`,
        category: "Process",
        priority: objective.priority as "high" | "medium" | "low",
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
        status: "planned",
        assignee: "Implementation Team",
        estimatedCost: estimatedCost
      });

      currentDate.setMonth(currentDate.getMonth() + 0.5); // Shorter stagger for objectives
    });

    // Clear existing items and add new ones
    setRoadmapItems(newRoadmapItems);

    toast({
      title: "Roadmap Generated",
      description: `Successfully created roadmap with ${newRoadmapItems.length} initiatives organized by priority.`,
    });
  };

  const handleExcelUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        if (jsonData.length === 0) {
          toast({
            title: "Empty File",
            description: "The Excel file appears to be empty. Please add data and try again.",
            variant: "destructive",
          });
          return;
        }

        const importedItems: RoadmapItem[] = jsonData.map((row: any, index) => {
          const priority = (row.Priority || row.priority || 'medium').toLowerCase();
          const validPriority = ['high', 'medium', 'low'].includes(priority) ? priority : 'medium';
          
          const status = (row.Status || row.status || 'planned').toLowerCase().replace(' ', '-');
          const validStatus = ['planned', 'in-progress', 'completed'].includes(status) ? status : 'planned';

          return {
            id: `imported-${Date.now()}-${index}`,
            title: row.Title || row.title || row.Initiative || row.initiative || `Initiative ${index + 1}`,
            description: row.Description || row.description || '',
            category: row.Category || row.category || 'Strategy',
            priority: validPriority as "high" | "medium" | "low",
            startDate: formatExcelDate(row['Start Date'] || row.StartDate || row.startDate || row.Start || ''),
            endDate: formatExcelDate(row['End Date'] || row.EndDate || row.endDate || row.End || ''),
            status: validStatus as "planned" | "in-progress" | "completed",
            assignee: row.Assignee || row.assignee || row.Owner || row.owner || 'TBD',
            estimatedCost: parseFloat(String(row.Cost || row.cost || row['Estimated Cost'] || row.EstimatedCost || 0).replace(/[^0-9.-]/g, '')) || 0
          };
        });

        setRoadmapItems(importedItems);
        setViewMode("gantt"); // Automatically switch to GANTT view after import
        toast({
          title: "Roadmap Imported",
          description: `Successfully imported ${importedItems.length} initiatives from Excel. Showing in GANTT view.`,
        });
      } catch (error) {
        console.error('Excel import error:', error);
        toast({
          title: "Import Failed",
          description: "Failed to parse the Excel file. Please check the format and try again.",
          variant: "destructive",
        });
      }
    };
    reader.readAsArrayBuffer(file);
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatExcelDate = (dateValue: any): string => {
    if (!dateValue) return new Date().toISOString().split('T')[0];
    
    // If it's already a string date
    if (typeof dateValue === 'string') {
      const parsed = new Date(dateValue);
      if (!isNaN(parsed.getTime())) {
        return parsed.toISOString().split('T')[0];
      }
      return dateValue;
    }
    
    // Excel serial date number conversion
    if (typeof dateValue === 'number') {
      const excelEpoch = new Date(1899, 11, 30);
      const date = new Date(excelEpoch.getTime() + dateValue * 24 * 60 * 60 * 1000);
      return date.toISOString().split('T')[0];
    }
    
    return new Date().toISOString().split('T')[0];
  };

  const totalCost = roadmapItems.reduce((sum, item) => sum + item.estimatedCost, 0);

  // Helper function to get date range for GANTT chart
  const getDateRange = () => {
    if (roadmapItems.length === 0) return { start: new Date(), end: new Date() };
    
    const dates = roadmapItems.flatMap(item => [new Date(item.startDate), new Date(item.endDate)]);
    return {
      start: new Date(Math.min(...dates.map(d => d.getTime()))),
      end: new Date(Math.max(...dates.map(d => d.getTime())))
    };
  };

  // Helper function to calculate position in GANTT
  const calculatePosition = (startDate: string, endDate: string, rangeStart: Date, rangeEnd: Date) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const totalDays = (rangeEnd.getTime() - rangeStart.getTime()) / (1000 * 60 * 60 * 24);
    const startOffset = (start.getTime() - rangeStart.getTime()) / (1000 * 60 * 60 * 24);
    const duration = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
    
    return {
      left: (startOffset / totalDays) * 100,
      width: (duration / totalDays) * 100
    };
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardDescription>
                Plan and track your digital transformation initiatives
              </CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:space-x-2 sm:gap-0">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleExcelUpload}
                accept=".xlsx,.xls,.csv"
                className="hidden"
              />
              <Button 
                onClick={() => fileInputRef.current?.click()} 
                variant="outline" 
                className="border-orange-500 text-orange-600 hover:bg-orange-50 text-xs sm:text-sm py-2 px-3"
                size="sm"
              >
                <Upload className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Upload Excel</span>
                <span className="sm:hidden">Upload</span>
              </Button>
              <Button 
                onClick={handleBuildRoadmap} 
                variant="outline" 
                className="border-blue-500 text-blue-600 hover:bg-blue-50 text-xs sm:text-sm py-2 px-3"
                size="sm"
              >
                <Calendar className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Build Roadmap with AI</span>
                <span className="sm:hidden">AI Build</span>
              </Button>
              <Button 
                onClick={() => setViewMode(viewMode === "list" ? "gantt" : "list")}
                variant="outline" 
                className="border-purple-500 text-purple-600 hover:bg-purple-50 text-xs sm:text-sm py-2 px-3"
                size="sm"
              >
                <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">{viewMode === "list" ? "GANTT View" : "List View"}</span>
                <span className="sm:hidden">{viewMode === "list" ? "GANTT" : "List"}</span>
              </Button>
              <Button 
                onClick={handleAddItem} 
                className="bg-secondary text-white hover:bg-green-700 text-xs sm:text-sm py-2 px-3"
                size="sm"
              >
                <Plus className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Add Initiative</span>
                <span className="sm:hidden">Add</span>
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Strategic Overview Section */}
          <div className="mb-6">
            <button
              onClick={() => setShowStrategicOverview(!showStrategicOverview)}
              className="flex items-center justify-between w-full p-3 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg hover:from-purple-100 hover:to-indigo-100 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-purple-600" />
                <span className="font-semibold text-purple-800">Strategic Overview</span>
                <Badge variant="outline" className="ml-2 text-xs">
                  {goals.length + objectives.length + projects.length + successMetrics.length} items
                </Badge>
              </div>
              {showStrategicOverview ? (
                <ChevronUp className="h-5 w-5 text-purple-600" />
              ) : (
                <ChevronDown className="h-5 w-5 text-purple-600" />
              )}
            </button>
            
            {showStrategicOverview && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                {/* Goals */}
                <div className="rounded-lg border-2 border-blue-200 bg-gradient-to-b from-blue-50 to-white p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Target className="h-5 w-5 text-blue-600" />
                    <h4 className="font-semibold text-blue-800">Goals</h4>
                    <Badge className="bg-blue-100 text-blue-700 ml-auto">{goals.length}</Badge>
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {goals.length === 0 ? (
                      <p className="text-sm text-gray-500 italic">No goals defined</p>
                    ) : (
                      goals.map(goal => (
                        <div key={goal.id} className="p-2 bg-white rounded border border-blue-100 shadow-sm">
                          <p className="text-sm font-medium text-gray-800 truncate">{goal.title}</p>
                          {goal.priority && (
                            <Badge className={`text-xs mt-1 ${goal.priority === 'high' ? 'bg-red-100 text-red-700' : goal.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                              {goal.priority}
                            </Badge>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Objectives */}
                <div className="rounded-lg border-2 border-green-200 bg-gradient-to-b from-green-50 to-white p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Crosshair className="h-5 w-5 text-green-600" />
                    <h4 className="font-semibold text-green-800">Objectives</h4>
                    <Badge className="bg-green-100 text-green-700 ml-auto">{objectives.length}</Badge>
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {objectives.length === 0 ? (
                      <p className="text-sm text-gray-500 italic">No objectives defined</p>
                    ) : (
                      objectives.map(obj => (
                        <div key={obj.id} className="p-2 bg-white rounded border border-green-100 shadow-sm">
                          <p className="text-sm font-medium text-gray-800 truncate">{obj.title}</p>
                          {obj.priority && (
                            <Badge className={`text-xs mt-1 ${obj.priority === 'high' ? 'bg-red-100 text-red-700' : obj.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                              {obj.priority}
                            </Badge>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Projects */}
                <div className="rounded-lg border-2 border-indigo-200 bg-gradient-to-b from-indigo-50 to-white p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <FolderKanban className="h-5 w-5 text-indigo-600" />
                    <h4 className="font-semibold text-indigo-800">Projects</h4>
                    <Badge className="bg-indigo-100 text-indigo-700 ml-auto">{projects.length}</Badge>
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {projects.length === 0 ? (
                      <p className="text-sm text-gray-500 italic">No projects defined</p>
                    ) : (
                      projects.map(proj => (
                        <div key={proj.id} className="p-2 bg-white rounded border border-indigo-100 shadow-sm">
                          <p className="text-sm font-medium text-gray-800 truncate">{proj.title}</p>
                          {proj.priority && (
                            <Badge className={`text-xs mt-1 ${proj.priority === 'high' ? 'bg-red-100 text-red-700' : proj.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                              {proj.priority}
                            </Badge>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Success Metrics */}
                <div className="rounded-lg border-2 border-orange-200 bg-gradient-to-b from-orange-50 to-white p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <TrendingUp className="h-5 w-5 text-orange-600" />
                    <h4 className="font-semibold text-orange-800">Success Metrics</h4>
                    <Badge className="bg-orange-100 text-orange-700 ml-auto">{successMetrics.length}</Badge>
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {successMetrics.length === 0 ? (
                      <p className="text-sm text-gray-500 italic">No metrics defined</p>
                    ) : (
                      successMetrics.map(metric => (
                        <div key={metric.id} className="p-2 bg-white rounded border border-orange-100 shadow-sm">
                          <p className="text-sm font-medium text-gray-800 truncate">{metric.title}</p>
                          {metric.targetValue && (
                            <p className="text-xs text-gray-500 mt-1">Target: {metric.targetValue}</p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Statistics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{roadmapItems.length}</div>
              <div className="text-sm text-gray-600">Total Initiatives</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {roadmapItems.filter(i => i.status === "completed").length}
              </div>
              <div className="text-sm text-gray-600">Completed</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {roadmapItems.filter(i => i.status === "in-progress").length}
              </div>
              <div className="text-sm text-gray-600">In Progress</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                ${totalCost.toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Total Budget</div>
            </div>
          </div>

          {showAddForm && editingItem && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Add New Initiative</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveItem(editingItem);
                }} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="title">Initiative Title</Label>
                      <Input
                        id="title"
                        value={editingItem.title}
                        onChange={(e) => setEditingItem({...editingItem, title: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Select value={editingItem.category} onValueChange={(value) => setEditingItem({...editingItem, category: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={editingItem.description}
                      onChange={(e) => setEditingItem({...editingItem, description: e.target.value})}
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <Label htmlFor="priority">Priority</Label>
                      <Select value={editingItem.priority} onValueChange={(value: any) => setEditingItem({...editingItem, priority: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {priorities.map(priority => (
                            <SelectItem key={priority} value={priority}>
                              {priority.charAt(0).toUpperCase() + priority.slice(1)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="startDate">Start Date</Label>
                      <Input
                        id="startDate"
                        type="date"
                        value={editingItem.startDate}
                        onChange={(e) => setEditingItem({...editingItem, startDate: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="endDate">End Date</Label>
                      <Input
                        id="endDate"
                        type="date"
                        value={editingItem.endDate}
                        onChange={(e) => setEditingItem({...editingItem, endDate: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="cost">Estimated Cost</Label>
                      <Input
                        id="cost"
                        type="number"
                        value={editingItem.estimatedCost}
                        onChange={(e) => setEditingItem({...editingItem, estimatedCost: parseFloat(e.target.value) || 0})}
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="assignee">Assignee</Label>
                    <Input
                      id="assignee"
                      value={editingItem.assignee}
                      onChange={(e) => setEditingItem({...editingItem, assignee: e.target.value})}
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row justify-end gap-2 sm:space-x-2 sm:gap-0">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setShowAddForm(false)}
                      className="order-2 sm:order-1"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      className="bg-secondary text-white hover:bg-green-700 order-1 sm:order-2"
                    >
                      Save Initiative
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {viewMode === "list" ? (
            <div className="space-y-4">
              {roadmapItems.map((item) => (
                <Card key={item.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <h3 className="font-semibold text-lg">{item.title}</h3>
                        <Badge className={getPriorityColor(item.priority)}>
                          {item.priority}
                        </Badge>
                        <Badge className={getStatusColor(item.status)}>
                          {item.status}
                        </Badge>
                      </div>
                      <div className="flex space-x-1 sm:space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="p-1 sm:p-2"
                          onClick={() => {
                            setEditingItem(item);
                            setShowAddForm(true);
                          }}
                        >
                          <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                          <span className="sr-only">Edit</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="p-1 sm:p-2"
                          onClick={() => handleDeleteItem(item.id)}
                        >
                          <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                          <span className="sr-only">Delete</span>
                        </Button>
                      </div>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 mb-4">{item.description}</p>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span>{item.startDate} - {item.endDate}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <DollarSign className="h-4 w-4 text-gray-500" />
                        <span>${item.estimatedCost.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Users className="h-4 w-4 text-gray-500" />
                        <span>{item.assignee}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline">{item.category}</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                <h3 className="font-semibold mb-4">GANTT Chart View</h3>
                {roadmapItems.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <p>No initiatives to display.</p>
                    <p className="mt-2 text-sm">Click "Upload Excel" to import initiatives or "Build Roadmap" to generate from your goals.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <div className="min-w-[800px]">
                      {/* Timeline Header */}
                      <div className="flex border-b border-gray-200 dark:border-gray-700 mb-4">
                        <div className="w-48 font-semibold text-sm p-2">Initiative</div>
                        <div className="flex-1 relative">
                          <div className="flex justify-between text-xs text-gray-500 mb-2 px-2">
                            <span>{getDateRange().start.toLocaleDateString()}</span>
                            <span>{getDateRange().end.toLocaleDateString()}</span>
                          </div>
                          <div className="h-6 bg-gray-100 dark:bg-gray-700 rounded"></div>
                        </div>
                      </div>
                      
                      {/* GANTT Bars */}
                      <div className="space-y-3">
                        {roadmapItems.map((item) => {
                          const dateRange = getDateRange();
                          const position = calculatePosition(item.startDate, item.endDate, dateRange.start, dateRange.end);
                          
                          return (
                            <div key={item.id} className="flex items-center">
                              <div className="w-48 pr-4">
                                <div className="text-sm font-medium truncate">{item.title}</div>
                                <div className="flex space-x-1 mt-1">
                                  <Badge className={`text-xs ${getPriorityColor(item.priority)}`}>
                                    {item.priority}
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    {item.category}
                                  </Badge>
                                </div>
                              </div>
                              <div className="flex-1 relative h-8">
                                <div className="absolute inset-0 bg-gray-100 dark:bg-gray-700 rounded"></div>
                                <div
                                  className={`absolute h-full rounded flex items-center px-2 text-white text-xs font-medium ${
                                    item.priority === 'high' ? 'bg-red-500' :
                                    item.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                                  }`}
                                  style={{
                                    left: `${position.left}%`,
                                    width: `${Math.max(position.width, 2)}%`
                                  }}
                                >
                                  <span className="truncate">
                                    {item.title} - ${item.estimatedCost.toLocaleString()}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      
                      {/* Legend */}
                      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex space-x-6 text-sm">
                          <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 bg-red-500 rounded"></div>
                            <span>High Priority</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                            <span>Medium Priority</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 bg-green-500 rounded"></div>
                            <span>Low Priority</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
