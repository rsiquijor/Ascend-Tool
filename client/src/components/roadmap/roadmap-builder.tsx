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
import { Calendar, Plus, Edit, Trash2, Clock, DollarSign, Users, BarChart3, Upload, Target, Crosshair, FolderKanban, TrendingUp, ChevronDown, ChevronUp, Maximize2, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import type { MasterVision, VisionGoal } from "@shared/schema";
import * as XLSX from "xlsx";
import { CreateVisionGoalDialog } from "@/components/project/create-vision-goal-dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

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

interface GanttChartContentProps {
  roadmapItems: RoadmapItem[];
  getDateRange: () => { start: Date; end: Date };
  getMonthLabels: () => { label: string; position: number }[];
  calculatePosition: (startDate: string, endDate: string, rangeStart: Date, rangeEnd: Date) => { left: number; width: number };
  getPriorityColor: (priority: string) => string;
  onFullscreen: () => void;
  isFullscreen: boolean;
}

function GanttChartContent({ 
  roadmapItems, 
  getDateRange, 
  getMonthLabels,
  calculatePosition, 
  getPriorityColor,
  onFullscreen,
  isFullscreen 
}: GanttChartContentProps) {
  const monthLabels = getMonthLabels();
  
  return (
    <div className="space-y-4">
      <div className={`bg-gradient-to-br from-slate-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 ${isFullscreen ? 'p-6' : 'p-4'} rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm`}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <BarChart3 className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200">Project Timeline</h3>
              <p className="text-sm text-gray-500">{roadmapItems.length} initiatives | Total: ${roadmapItems.reduce((sum, item) => sum + item.estimatedCost, 0).toLocaleString()}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onFullscreen}
            className="flex items-center gap-2"
          >
            {isFullscreen ? <X className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            {isFullscreen ? 'Close' : 'Full Screen'}
          </Button>
        </div>
        
        {roadmapItems.length === 0 ? (
          <div className="text-center text-gray-500 py-12 bg-white dark:bg-gray-800 rounded-lg border-2 border-dashed border-gray-300">
            <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p className="font-medium">No initiatives to display</p>
            <p className="mt-2 text-sm">Click "Build Roadmap with AI" to generate from your goals</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <div className={`${isFullscreen ? 'min-w-[1200px]' : 'min-w-[900px]'}`}>
              {/* Timeline Header with Month Labels */}
              <div className="flex border-b-2 border-purple-200 dark:border-purple-800 mb-2 pb-2">
                <div className={`${isFullscreen ? 'w-72' : 'w-56'} font-bold text-sm text-gray-700 dark:text-gray-300 p-2 flex items-center gap-2`}>
                  <Clock className="h-4 w-4" />
                  Initiative Details
                </div>
                <div className="flex-1 relative">
                  {/* Month markers */}
                  <div className="relative h-8">
                    {monthLabels.map((month, idx) => (
                      <div 
                        key={idx}
                        className="absolute text-xs font-semibold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/50 px-2 py-1 rounded-full"
                        style={{ left: `${month.position}%`, transform: 'translateX(-50%)' }}
                      >
                        {month.label}
                      </div>
                    ))}
                  </div>
                  {/* Timeline grid lines */}
                  <div className="h-2 bg-gradient-to-r from-purple-100 via-purple-50 to-purple-100 dark:from-purple-900/30 dark:via-purple-800/20 dark:to-purple-900/30 rounded-full relative">
                    {monthLabels.map((month, idx) => (
                      <div 
                        key={idx}
                        className="absolute h-full w-px bg-purple-300 dark:bg-purple-700"
                        style={{ left: `${month.position}%` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
              
              {/* GANTT Bars */}
              <div className="space-y-2">
                {roadmapItems.map((item, index) => {
                  const dateRange = getDateRange();
                  const position = calculatePosition(item.startDate, item.endDate, dateRange.start, dateRange.end);
                  const durationDays = Math.ceil((new Date(item.endDate).getTime() - new Date(item.startDate).getTime()) / (1000 * 60 * 60 * 24));
                  
                  return (
                    <div 
                      key={item.id} 
                      className={`flex items-center ${index % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-850'} rounded-lg p-2 hover:shadow-md transition-shadow border border-gray-100 dark:border-gray-700`}
                    >
                      <div className={`${isFullscreen ? 'w-72' : 'w-56'} pr-4`}>
                        <div className="flex items-start gap-2">
                          <div className={`w-1 h-12 rounded-full flex-shrink-0 ${
                            item.priority === 'high' ? 'bg-red-500' :
                            item.priority === 'medium' ? 'bg-amber-500' : 'bg-emerald-500'
                          }`} />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">{item.title}</div>
                            <div className="flex flex-wrap gap-1 mt-1">
                              <Badge className={`text-xs ${getPriorityColor(item.priority)}`}>
                                {item.priority}
                              </Badge>
                              <Badge variant="outline" className="text-xs bg-white dark:bg-gray-800">
                                {item.category}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                              <span className="flex items-center gap-1">
                                <DollarSign className="h-3 w-3" />
                                ${item.estimatedCost.toLocaleString()}
                              </span>
                              <span>•</span>
                              <span>{durationDays} days</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex-1 relative h-10">
                        {/* Background track */}
                        <div className="absolute inset-0 bg-gray-100 dark:bg-gray-700/50 rounded-lg">
                          {/* Month grid lines on track */}
                          {monthLabels.map((month, idx) => (
                            <div 
                              key={idx}
                              className="absolute h-full w-px bg-gray-200 dark:bg-gray-600"
                              style={{ left: `${month.position}%` }}
                            />
                          ))}
                        </div>
                        {/* Progress bar */}
                        <div
                          className={`absolute h-full rounded-lg flex items-center px-3 text-white text-xs font-medium shadow-md transition-all hover:scale-[1.02] cursor-pointer ${
                            item.priority === 'high' ? 'bg-gradient-to-r from-red-500 to-red-600' :
                            item.priority === 'medium' ? 'bg-gradient-to-r from-amber-500 to-amber-600' : 
                            'bg-gradient-to-r from-emerald-500 to-emerald-600'
                          }`}
                          style={{
                            left: `${position.left}%`,
                            width: `${Math.max(position.width, 5)}%`
                          }}
                          title={`${item.title}\n${item.startDate} to ${item.endDate}\n$${item.estimatedCost.toLocaleString()}`}
                        >
                          <span className="truncate drop-shadow-sm">
                            {item.title}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* Legend */}
              <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex flex-wrap items-center gap-6 text-sm">
                  <span className="font-semibold text-gray-600 dark:text-gray-400">Priority:</span>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-gradient-to-r from-red-500 to-red-600 rounded shadow-sm"></div>
                    <span className="text-gray-700 dark:text-gray-300">High</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-gradient-to-r from-amber-500 to-amber-600 rounded shadow-sm"></div>
                    <span className="text-gray-700 dark:text-gray-300">Medium</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded shadow-sm"></div>
                    <span className="text-gray-700 dark:text-gray-300">Low</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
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
  const [editingVisionGoal, setEditingVisionGoal] = useState<VisionGoal | null>(null);
  const [ganttFullscreen, setGanttFullscreen] = useState(false);
  const queryClient = useQueryClient();

  // Generate month labels for timeline
  const getMonthLabels = () => {
    const { start, end } = getDateRange();
    const months: { label: string; position: number }[] = [];
    const totalDays = Math.max(1, (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    
    const current = new Date(start);
    current.setDate(1);
    
    while (current <= end) {
      const dayOffset = (current.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
      const position = Math.max(0, (dayOffset / totalDays) * 100);
      months.push({
        label: current.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        position
      });
      current.setMonth(current.getMonth() + 1);
    }
    return months;
  };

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
              <div className="space-y-4 mt-4">
                {goals.length === 0 ? (
                  <p className="text-sm text-gray-500 italic text-center py-4">No strategic items defined. Use "Auto-fill with AI" on the Strategize page to generate goals.</p>
                ) : (
                  goals.map(goal => {
                    const goalObjectives = objectives.filter(o => o.parentGoalId === goal.id);
                    
                    return (
                      <div key={goal.id} className="rounded-lg border-2 border-blue-300 bg-gradient-to-r from-blue-50 to-blue-100 overflow-hidden">
                        {/* Goal Header */}
                        <div className="p-3 bg-blue-600 text-white flex items-center gap-2">
                          <Target className="h-5 w-5" />
                          <span className="font-semibold flex-1">{goal.title}</span>
                          {goal.priority && (
                            <Badge className={`text-xs ${goal.priority === 'high' ? 'bg-red-500' : goal.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'}`}>
                              {goal.priority}
                            </Badge>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0 text-white hover:bg-blue-700"
                            onClick={() => setEditingVisionGoal(goal)}
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                        </div>
                        
                        {/* Objectives under this Goal */}
                        <div className="p-3">
                          {goalObjectives.length === 0 ? (
                            <p className="text-sm text-gray-500 italic ml-4">No objectives linked</p>
                          ) : (
                            <div className="space-y-3">
                              {goalObjectives.map(obj => {
                                const objProjects = projects.filter(p => p.parentGoalId === obj.id);
                                const objMetrics = successMetrics.filter(m => m.parentGoalId === obj.id);
                                
                                return (
                                  <div key={obj.id} className="ml-4 rounded-lg border-2 border-green-300 bg-gradient-to-r from-green-50 to-green-100 overflow-hidden">
                                    {/* Objective Header */}
                                    <div className="p-2 bg-green-600 text-white flex items-center gap-2">
                                      <Crosshair className="h-4 w-4" />
                                      <span className="font-medium text-sm flex-1">{obj.title}</span>
                                      {obj.priority && (
                                        <Badge className={`text-xs ${obj.priority === 'high' ? 'bg-red-500' : obj.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'}`}>
                                          {obj.priority}
                                        </Badge>
                                      )}
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-5 w-5 p-0 text-white hover:bg-green-700"
                                        onClick={() => setEditingVisionGoal(obj)}
                                      >
                                        <Edit className="h-3 w-3" />
                                      </Button>
                                    </div>
                                    
                                    {/* Projects and Metrics under this Objective */}
                                    <div className="p-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                                      {/* Projects */}
                                      {objProjects.length > 0 && (
                                        <div className="space-y-1">
                                          {objProjects.map(proj => (
                                            <div 
                                              key={proj.id} 
                                              className="ml-2 p-2 rounded bg-indigo-100 border border-indigo-200 flex items-center gap-2 cursor-pointer hover:bg-indigo-200 transition-colors"
                                              onClick={() => setEditingVisionGoal(proj)}
                                            >
                                              <FolderKanban className="h-3 w-3 text-indigo-600 flex-shrink-0" />
                                              <span className="text-xs font-medium text-indigo-800 truncate flex-1">{proj.title}</span>
                                              <Edit className="h-3 w-3 text-indigo-600 flex-shrink-0" />
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                      
                                      {/* Success Metrics */}
                                      {objMetrics.length > 0 && (
                                        <div className="space-y-1">
                                          {objMetrics.map(metric => (
                                            <div 
                                              key={metric.id} 
                                              className="ml-2 p-2 rounded bg-orange-100 border border-orange-200 flex items-center gap-2 cursor-pointer hover:bg-orange-200 transition-colors"
                                              onClick={() => setEditingVisionGoal(metric)}
                                            >
                                              <TrendingUp className="h-3 w-3 text-orange-600 flex-shrink-0" />
                                              <span className="text-xs font-medium text-orange-800 truncate flex-1">{metric.title}</span>
                                              {metric.targetValue && (
                                                <span className="text-xs text-orange-600">({metric.targetValue})</span>
                                              )}
                                              <Edit className="h-3 w-3 text-orange-600 flex-shrink-0" />
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                      
                                      {objProjects.length === 0 && objMetrics.length === 0 && (
                                        <p className="text-xs text-gray-500 italic ml-2 col-span-2">No projects or metrics linked</p>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
            
            {/* Edit Vision Goal Dialog */}
            {editingVisionGoal && masterVisions[0] && (
              <CreateVisionGoalDialog
                masterVisionId={masterVisions[0].id}
                editingGoal={editingVisionGoal}
                onClose={() => {
                  setEditingVisionGoal(null);
                  queryClient.invalidateQueries({ queryKey: [`/api/master-visions/${masterVisions[0]?.id}/goals`] });
                }}
              />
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

          {viewMode === "gantt" && (
            <>
              <GanttChartContent 
                roadmapItems={roadmapItems}
                getDateRange={getDateRange}
                getMonthLabels={getMonthLabels}
                calculatePosition={calculatePosition}
                getPriorityColor={getPriorityColor}
                onFullscreen={() => setGanttFullscreen(true)}
                isFullscreen={false}
              />
              
              {/* Fullscreen GANTT Dialog */}
              <Dialog open={ganttFullscreen} onOpenChange={setGanttFullscreen}>
                <DialogContent className="max-w-[95vw] w-[95vw] max-h-[95vh] h-[95vh] overflow-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-purple-600" />
                      GANTT Chart - Full View
                    </DialogTitle>
                    <DialogDescription>
                      Interactive timeline view of all initiatives
                    </DialogDescription>
                  </DialogHeader>
                  <GanttChartContent 
                    roadmapItems={roadmapItems}
                    getDateRange={getDateRange}
                    getMonthLabels={getMonthLabels}
                    calculatePosition={calculatePosition}
                    getPriorityColor={getPriorityColor}
                    onFullscreen={() => setGanttFullscreen(false)}
                    isFullscreen={true}
                  />
                </DialogContent>
              </Dialog>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
