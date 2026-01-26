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
import { Calendar, Plus, Edit, Trash2, Clock, DollarSign, Users, BarChart3, Upload, Target, Crosshair, FolderKanban, TrendingUp, ChevronDown, ChevronUp, ChevronRight, Maximize2, X, Star } from "lucide-react";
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
  goals: VisionGoal[];
  objectives: VisionGoal[];
  projects: VisionGoal[];
  successMetrics: VisionGoal[];
  onFullscreen: () => void;
  isFullscreen: boolean;
}

function GanttChartContent({ 
  goals = [],
  objectives = [],
  projects = [],
  successMetrics = [],
  onFullscreen,
  isFullscreen 
}: GanttChartContentProps) {
  const [expandedGoals, setExpandedGoals] = useState<Set<number>>(new Set(goals.map(g => g.id)));
  const [expandedObjectives, setExpandedObjectives] = useState<Set<number>>(new Set(objectives.map(o => o.id)));
  
  const safeGoals = goals || [];
  const safeObjectives = objectives || [];
  const safeProjects = projects || [];
  const safeMetrics = successMetrics || [];
  const totalItems = safeGoals.length + safeObjectives.length + safeProjects.length + safeMetrics.length;
  
  const toggleGoal = (id: number) => {
    const newExpanded = new Set(expandedGoals);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedGoals(newExpanded);
  };
  
  const toggleObjective = (id: number) => {
    const newExpanded = new Set(expandedObjectives);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedObjectives(newExpanded);
  };
  
  const getQuarterLabels = () => {
    const quarters = [];
    const now = new Date();
    for (let i = 0; i < 8; i++) {
      const quarterDate = new Date(now.getFullYear(), now.getMonth() + (i * 3), 1);
      const q = Math.floor(quarterDate.getMonth() / 3) + 1;
      quarters.push({
        label: `Q${q} ${quarterDate.getFullYear()}`,
        position: (i / 7) * 100
      });
    }
    return quarters;
  };
  
  const quarterLabels = getQuarterLabels();
  
  const getTimelinePosition = (item: VisionGoal, index: number, type: string, totalInCategory: number = 1) => {
    const baseOffset = item.priority === 'high' ? 5 : item.priority === 'medium' ? 20 : 35;
    const spacing = 100 / Math.max(totalInCategory + 1, 4);
    const left = Math.min(baseOffset + (index * spacing * 0.3), 65);
    const width = type === 'goal' ? 30 : type === 'objective' ? 25 : type === 'project' ? 20 : 5;
    return { left, width: Math.min(width, 95 - left) };
  };
  
  const getChildObjectives = (goalId: number) => safeObjectives.filter(o => o.parentGoalId === goalId);
  const getChildProjects = (objectiveId: number) => safeProjects.filter(p => p.parentGoalId === objectiveId);
  const getChildMetrics = (projectId: number) => safeMetrics.filter(m => m.parentGoalId === projectId);
  const getObjectiveMetrics = (objectiveId: number) => safeMetrics.filter(m => m.parentGoalId === objectiveId);
  
  return (
    <div className="space-y-4">
      <div className={`bg-gradient-to-br from-slate-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 ${isFullscreen ? 'p-6' : 'p-4'} rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm`}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <BarChart3 className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200">Strategic Roadmap</h3>
              <p className="text-sm text-gray-500">
                {safeGoals.length} Goals • {safeObjectives.length} Objectives • {safeProjects.length} Projects • {safeMetrics.length} Metrics
              </p>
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
        
        {totalItems === 0 ? (
          <div className="text-center text-gray-500 py-12 bg-white dark:bg-gray-800 rounded-lg border-2 border-dashed border-gray-300">
            <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p className="font-medium">No strategic items to display</p>
            <p className="mt-2 text-sm">Use "Auto-fill with AI" on the Strategize page to generate your roadmap</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <div className={`${isFullscreen ? 'min-w-[1200px]' : 'min-w-[900px]'}`}>
              {/* Timeline Header */}
              <div className="flex border-b-2 border-purple-200 dark:border-purple-800 mb-4 pb-2">
                <div className={`${isFullscreen ? 'w-96' : 'w-72'} font-bold text-sm text-gray-700 dark:text-gray-300 p-2 flex items-center gap-2`}>
                  <Clock className="h-4 w-4" />
                  Hierarchy View
                </div>
                <div className="flex-1 relative">
                  <div className="relative h-8 flex items-center">
                    {quarterLabels.map((q, idx) => (
                      <div 
                        key={idx}
                        className="absolute text-xs font-semibold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/50 px-2 py-1 rounded-full whitespace-nowrap"
                        style={{ left: `${q.position}%`, transform: 'translateX(-50%)' }}
                      >
                        {q.label}
                      </div>
                    ))}
                  </div>
                  <div className="h-2 bg-gradient-to-r from-purple-100 via-purple-50 to-purple-100 dark:from-purple-900/30 dark:via-purple-800/20 dark:to-purple-900/30 rounded-full relative mt-1">
                    {quarterLabels.map((q, idx) => (
                      <div 
                        key={idx}
                        className="absolute h-full w-px bg-purple-300 dark:bg-purple-700"
                        style={{ left: `${q.position}%` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Hierarchical Goals Display */}
              <div className="space-y-2">
                {safeGoals.map((goal, goalIndex) => {
                  const childObjectives = getChildObjectives(goal.id);
                  const isGoalExpanded = expandedGoals.has(goal.id);
                  const goalPosition = getTimelinePosition(goal, goalIndex, 'goal', safeGoals.length);
                  
                  return (
                    <div key={goal.id} className="space-y-1.5">
                      {/* Goal Row */}
                      <div className="flex items-center bg-gradient-to-r from-blue-50 to-sky-50 dark:from-blue-900/20 dark:to-sky-900/20 hover:from-blue-100 hover:to-sky-100 rounded-xl p-3 border border-blue-200 dark:border-blue-800 transition-all shadow-sm hover:shadow-md">
                        <div className={`${isFullscreen ? 'w-96' : 'w-72'} pr-4`}>
                          <div className="flex items-center gap-3">
                            <button 
                              onClick={() => toggleGoal(goal.id)}
                              className="p-1.5 hover:bg-blue-200 dark:hover:bg-blue-800 rounded-lg transition-colors"
                            >
                              {childObjectives.length > 0 ? (
                                isGoalExpanded ? <ChevronDown className="h-4 w-4 text-blue-600" /> : <ChevronRight className="h-4 w-4 text-blue-600" />
                              ) : <div className="w-4 h-4" />}
                            </button>
                            <div className="p-1.5 bg-blue-100 dark:bg-blue-900 rounded-lg">
                              <Target className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-bold text-gray-800 dark:text-gray-200 truncate">{goal.title}</div>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline" className={`text-xs py-0 ${(goal.priority || 'medium') === 'high' ? 'border-red-300 text-red-600' : (goal.priority || 'medium') === 'medium' ? 'border-yellow-300 text-yellow-600' : 'border-green-300 text-green-600'}`}>
                                  {goal.priority || 'medium'}
                                </Badge>
                                <span className="text-xs text-gray-500">{childObjectives.length} objectives</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex-1 relative h-10">
                          {/* Background track */}
                          <div className="absolute inset-y-3 inset-x-0 bg-blue-100/50 dark:bg-blue-900/30 rounded-full" />
                          {/* Goal bar */}
                          <div
                            className="absolute top-1 h-8 rounded-lg flex items-center px-3 text-white text-xs font-semibold shadow-lg bg-gradient-to-r from-blue-500 via-blue-600 to-sky-500"
                            style={{ left: `${goalPosition.left}%`, width: `${goalPosition.width}%` }}
                          >
                            <Target className="h-3.5 w-3.5 mr-1.5 flex-shrink-0" />
                            <span className="truncate">{goal.title}</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Objectives under Goal */}
                      {isGoalExpanded && childObjectives.map((obj, objIndex) => {
                        const childProjects = getChildProjects(obj.id);
                        const objectiveMetrics = getObjectiveMetrics(obj.id);
                        const isObjectiveExpanded = expandedObjectives.has(obj.id);
                        const objPosition = getTimelinePosition(obj, objIndex, 'objective', childObjectives.length);
                        
                        return (
                          <div key={obj.id} className="space-y-1.5 ml-8">
                            {/* Objective Row */}
                            <div className="flex items-center bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 hover:from-emerald-100 hover:to-green-100 rounded-xl p-2.5 border border-green-200 dark:border-green-800 transition-all shadow-sm hover:shadow-md">
                              <div className={`${isFullscreen ? 'w-[360px]' : 'w-[264px]'} pr-4`}>
                                <div className="flex items-center gap-2">
                                  <div className="w-0.5 h-6 bg-gradient-to-b from-blue-400 to-green-400 rounded-full -ml-4 mr-1" />
                                  <button 
                                    onClick={() => toggleObjective(obj.id)}
                                    className="p-1 hover:bg-green-200 dark:hover:bg-green-800 rounded-lg transition-colors"
                                  >
                                    {(childProjects.length > 0 || objectiveMetrics.length > 0) ? (
                                      isObjectiveExpanded ? <ChevronDown className="h-4 w-4 text-green-600" /> : <ChevronRight className="h-4 w-4 text-green-600" />
                                    ) : <div className="w-4 h-4" />}
                                  </button>
                                  <div className="p-1 bg-green-100 dark:bg-green-900 rounded-lg">
                                    <Crosshair className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">{obj.title}</div>
                                    <div className="flex items-center gap-2 mt-0.5">
                                      <Badge variant="outline" className={`text-xs py-0 ${(obj.priority || 'medium') === 'high' ? 'border-red-300 text-red-600' : (obj.priority || 'medium') === 'medium' ? 'border-yellow-300 text-yellow-600' : 'border-green-300 text-green-600'}`}>
                                        {obj.priority || 'medium'}
                                      </Badge>
                                      <span className="text-xs text-gray-500">{childProjects.length} projects</span>
                                      {objectiveMetrics.length > 0 && (
                                        <span className="text-xs text-amber-600 flex items-center gap-0.5">
                                          <Star className="h-3 w-3 fill-amber-400" />
                                          {objectiveMetrics.length}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="flex-1 relative h-8">
                                {/* Background track */}
                                <div className="absolute inset-y-2 inset-x-0 bg-green-100/50 dark:bg-green-900/30 rounded-full" />
                                {/* Objective bar */}
                                <div
                                  className="absolute top-0.5 h-7 rounded-lg flex items-center px-2 text-white text-xs font-medium shadow-md bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500"
                                  style={{ left: `${objPosition.left}%`, width: `${objPosition.width}%` }}
                                >
                                  <Crosshair className="h-3 w-3 mr-1 flex-shrink-0" />
                                  <span className="truncate">{obj.title}</span>
                                </div>
                              </div>
                            </div>
                            
                            {/* Projects with Milestones on same row */}
                            {isObjectiveExpanded && (
                              <div className="space-y-1 ml-6">
                                {childProjects.map((proj, projIndex) => {
                                  const projPosition = getTimelinePosition(proj, projIndex, 'project', childProjects.length);
                                  const projectMetrics = getChildMetrics(proj.id);
                                  
                                  return (
                                    <div key={proj.id} className="flex items-center bg-white dark:bg-gray-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg p-2.5 border border-gray-200 dark:border-gray-700 transition-all shadow-sm hover:shadow-md">
                                      <div className={`${isFullscreen ? 'w-[336px]' : 'w-[240px]'} pr-4`}>
                                        <div className="flex items-center gap-2">
                                          <div className="w-0.5 h-5 bg-gradient-to-b from-green-400 to-indigo-400 rounded-full -ml-3 mr-1" />
                                          <FolderKanban className="h-4 w-4 text-indigo-600 flex-shrink-0" />
                                          <div className="flex-1 min-w-0">
                                            <div className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{proj.title}</div>
                                            <div className="flex items-center gap-2 mt-0.5">
                                              {(proj.priority || 'medium') && (
                                                <Badge variant="outline" className={`text-xs py-0 ${(proj.priority || 'medium') === 'high' ? 'border-red-300 text-red-600' : (proj.priority || 'medium') === 'medium' ? 'border-yellow-300 text-yellow-600' : 'border-green-300 text-green-600'}`}>
                                                  {proj.priority || 'medium'}
                                                </Badge>
                                              )}
                                              {projectMetrics.length > 0 && (
                                                <span className="text-xs text-amber-600 flex items-center gap-0.5">
                                                  <Star className="h-3 w-3 fill-amber-400" />
                                                  {projectMetrics.length}
                                                </span>
                                              )}
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                      <div className="flex-1 relative h-8">
                                        {/* Background track */}
                                        <div className="absolute inset-y-2 inset-x-0 bg-gray-100 dark:bg-gray-700 rounded-full" />
                                        
                                        {/* Project bar with milestone connection */}
                                        <div
                                          className="absolute top-1 h-6 rounded-l-md flex items-center px-2 text-white text-xs font-medium shadow-md bg-gradient-to-r from-indigo-500 to-purple-500"
                                          style={{ 
                                            left: `${projPosition.left}%`, 
                                            width: `${projPosition.width}%`,
                                            borderTopRightRadius: projectMetrics.length > 0 ? '0' : '0.375rem',
                                            borderBottomRightRadius: projectMetrics.length > 0 ? '0' : '0.375rem'
                                          }}
                                        >
                                          <span className="truncate">{proj.title}</span>
                                        </div>
                                        
                                        {/* Milestone stars container at end of project - shows what project delivers */}
                                        {projectMetrics.length > 0 && (
                                          <div 
                                            className="absolute top-1 h-6 flex items-center bg-gradient-to-r from-purple-500 to-amber-400 rounded-r-md px-1"
                                            style={{ 
                                              left: `${projPosition.left + projPosition.width}%`,
                                              minWidth: `${Math.max(projectMetrics.length * 5, 8)}%`
                                            }}
                                          >
                                            <div className="flex items-center gap-0.5">
                                              {projectMetrics.map((metric, mIdx) => (
                                                <div
                                                  key={metric.id}
                                                  className="group cursor-pointer relative"
                                                  title={`Delivers: ${metric.title}${metric.targetValue ? ` (Target: ${metric.targetValue})` : ''}`}
                                                >
                                                  <Star className="h-4 w-4 text-white fill-amber-300 drop-shadow-sm group-hover:scale-125 transition-transform" />
                                                </div>
                                              ))}
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                                
                                {/* Orphan metrics under objective (not linked to projects) */}
                                {getObjectiveMetrics(obj.id).filter(m => !childProjects.some(p => getChildMetrics(p.id).includes(m))).length > 0 && (
                                  <div className="flex items-center bg-amber-50/50 dark:bg-amber-900/10 rounded-lg p-2.5 border border-amber-200 dark:border-amber-800 transition-all">
                                    <div className={`${isFullscreen ? 'w-[336px]' : 'w-[240px]'} pr-4`}>
                                      <div className="flex items-center gap-2">
                                        <div className="w-0.5 h-5 bg-gradient-to-b from-green-400 to-amber-400 rounded-full -ml-3 mr-1" />
                                        <Star className="h-4 w-4 text-amber-500 fill-amber-400 flex-shrink-0" />
                                        <div className="text-sm font-medium text-amber-700 dark:text-amber-300">Success Milestones</div>
                                      </div>
                                    </div>
                                    <div className="flex-1 relative h-8">
                                      <div className="absolute inset-y-2 inset-x-0 bg-amber-100/50 dark:bg-amber-900/20 rounded-full" />
                                      {getObjectiveMetrics(obj.id).map((metric, mIdx) => (
                                        <div
                                          key={metric.id}
                                          className="absolute top-0 h-8 flex items-center justify-center group cursor-pointer"
                                          style={{ left: `${10 + (mIdx * 12)}%` }}
                                          title={`${metric.title}${metric.targetValue ? ` (Target: ${metric.targetValue})` : ''}`}
                                        >
                                          <div className="relative">
                                            <Star className="h-6 w-6 text-amber-500 fill-amber-400 drop-shadow-lg group-hover:scale-125 transition-transform" />
                                            <div className="absolute inset-0 animate-pulse opacity-40">
                                              <Star className="h-6 w-6 text-amber-300 fill-amber-200" />
                                            </div>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
              
              {/* Legend */}
              <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex flex-wrap items-center gap-6 text-sm">
                  <span className="font-bold text-gray-700 dark:text-gray-300">Legend:</span>
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-3 bg-gradient-to-r from-blue-500 via-blue-600 to-sky-500 rounded-md shadow-sm"></div>
                    <span className="text-gray-600 dark:text-gray-400">Goals</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-3 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 rounded-md shadow-sm"></div>
                    <span className="text-gray-600 dark:text-gray-400">Objectives</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-3 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-md shadow-sm"></div>
                    <span className="text-gray-600 dark:text-gray-400">Projects</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="h-5 w-5 text-amber-500 fill-amber-400" />
                    <span className="text-gray-600 dark:text-gray-400">Success Milestones</span>
                  </div>
                  <div className="ml-auto flex items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-red-400"></div> High
                    </span>
                    <span className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-yellow-400"></div> Medium
                    </span>
                    <span className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-green-400"></div> Low
                    </span>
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
    const priorityOrder: Record<string, number> = { 'high': 0, 'medium': 1, 'low': 2 };
    const goalsByPriority = allGoals
      .filter(goal => goal.type === 'goal')
      .sort((a, b) => {
        return (priorityOrder[a.priority || 'medium'] || 1) - (priorityOrder[b.priority || 'medium'] || 1);
      });

    const objectivesByPriority = allGoals
      .filter(goal => goal.type === 'objective')
      .sort((a, b) => {
        return (priorityOrder[a.priority || 'medium'] || 1) - (priorityOrder[b.priority || 'medium'] || 1);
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
                onClick={() => setGanttFullscreen(true)}
                variant="outline" 
                className="border-purple-500 text-purple-600 hover:bg-purple-50 text-xs sm:text-sm py-2 px-3"
                size="sm"
              >
                <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">GANTT View</span>
                <span className="sm:hidden">GANTT</span>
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

          {/* Fullscreen GANTT Dialog */}
          <Dialog open={ganttFullscreen} onOpenChange={setGanttFullscreen}>
            <DialogContent className="max-w-[95vw] w-[95vw] max-h-[95vh] h-[95vh] overflow-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-purple-600" />
                  Strategic Roadmap
                </DialogTitle>
                <DialogDescription>
                  Timeline view of goals, objectives, projects, and success metrics
                </DialogDescription>
              </DialogHeader>
              <GanttChartContent 
                goals={goals}
                objectives={objectives}
                projects={projects}
                successMetrics={successMetrics}
                onFullscreen={() => setGanttFullscreen(false)}
                isFullscreen={true}
              />
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
}
