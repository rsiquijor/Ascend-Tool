import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Target, Eye, Trophy, ChevronDown } from "lucide-react";
import type { MasterVision, VisionGoal } from "@shared/schema";

interface HierarchyDiagramProps {
  projectId: number;
  onAddGoal?: () => void;
  onAddObjective?: (goalId: number) => void;
  onAddMetric?: (objectiveId: number) => void;
}

export function HierarchyDiagram({ 
  projectId, 
  onAddGoal, 
  onAddObjective, 
  onAddMetric 
}: HierarchyDiagramProps) {
  const { data: masterVisions = [] } = useQuery<MasterVision[]>({
    queryKey: ["/api/projects", projectId, "master-visions"],
  });

  const { data: visionGoals = [] } = useQuery<VisionGoal[]>({
    queryKey: masterVisions.length > 0 ? ["/api/master-visions", masterVisions[0]?.id, "goals"] : [],
    enabled: masterVisions.length > 0,
  });

  // Group goals by type and hierarchy
  const goals = visionGoals.filter(item => item.type === 'goal');
  const objectives = visionGoals.filter(item => item.type === 'objective');
  const metrics = visionGoals.filter(item => item.type === 'metric');

  // Show orphaned objectives (not linked to any goal)
  const orphanedObjectives = objectives.filter(obj => {
    // If parentGoalId is null, it's definitely orphaned
    if (obj.parentGoalId === null) return true;
    // If we can't find the parent goal, it's orphaned (parent was deleted)
    return !goals.find(g => g.id === obj.parentGoalId);
  });
  
  const getChildrenForGoal = (goalId: number) => {
    return objectives.filter(obj => obj.parentGoalId === goalId);
  };

  const getMetricsForObjective = (objectiveId: number) => {
    return metrics.filter(metric => metric.parentGoalId === objectiveId);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'goal': return <Target className="h-4 w-4" />;
      case 'objective': return <Eye className="h-4 w-4" />;
      case 'metric': return <Trophy className="h-4 w-4" />;
      default: return <Target className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'goal': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'objective': return 'bg-green-100 text-green-800 border-green-200';
      case 'metric': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (masterVisions.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-500 mb-4">
          <Target className="h-12 w-12 mx-auto mb-2" />
          <p>Create a Master Vision to see the hierarchy</p>
        </div>
      </div>
    );
  }

  const masterVision = masterVisions[0];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-purple-800 mb-2">ASCEND Hierarchy</h3>
        <p className="text-sm text-gray-600">Master Vision → Goals → Objectives → Projects  → Success Metrics </p>
      </div>
      {/* Master Vision */}
      <div className="flex justify-center px-2">
        <Card className="w-full max-w-md border-2 border-purple-200 bg-purple-50">
          <CardContent className="p-3 sm:p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              <Eye className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-purple-600" />
              <Badge className="bg-purple-600 text-white text-xs sm:text-sm">Master Vision</Badge>
            </div>
            <h4 className="font-semibold text-purple-900 mb-1 text-sm sm:text-base">{masterVision.title}</h4>
            <p className="text-xs sm:text-sm text-purple-700 italic">"{masterVision.visionStatement}"</p>
          </CardContent>
        </Card>
      </div>
      {/* Connector Line */}
      {goals.length > 0 && (
        <div className="flex justify-center">
          <ChevronDown className="h-6 w-6 text-gray-400" />
        </div>
      )}
      {/* Goals Level */}
      <div className="space-y-4">
        {goals.length > 0 ? (
          <div className="grid gap-4">
            {goals.map((goal) => {
              const childObjectives = getChildrenForGoal(goal.id);
              
              return (
                <div key={goal.id} className="space-y-3">
                  {/* Goal */}
                  <div className="flex justify-center px-2">
                    <Card className={`w-full max-w-lg border-2 ${getTypeColor('goal')} border-blue-200 bg-blue-50`}>
                      <CardContent className="p-3 sm:p-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                          <div className="flex items-center">
                            {getTypeIcon('goal')}
                            <Badge className="bg-blue-600 text-white ml-2 text-xs sm:text-sm">Goal</Badge>
                            <span className="ml-2 text-xs text-blue-600 font-medium">
                              {childObjectives.length} {childObjectives.length === 1 ? 'Objective' : 'Objectives'}
                            </span>
                          </div>
                          {onAddObjective && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onAddObjective(goal.id)}
                              className="text-xs w-full sm:w-auto"
                            >
                              <Plus className="h-3 w-3 mr-1" />
                              Add Objective
                            </Button>
                          )}
                        </div>
                        <h4 className="font-semibold text-blue-900 mb-1 text-sm sm:text-base">{goal.title}</h4>
                        <p className="text-xs sm:text-sm text-blue-700">{goal.description}</p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Objectives for this Goal */}
                  {childObjectives.length > 0 && (
                    <>
                      <div className="flex justify-center">
                        <ChevronDown className="h-5 w-5 text-gray-400" />
                      </div>
                      <div className="flex justify-center px-2">
                        <div className="w-full max-w-4xl space-y-3">
                          {childObjectives.map((objective) => {
                            const childMetrics = getMetricsForObjective(objective.id);
                            
                            return (
                              <div key={objective.id} className="space-y-2">
                                {/* Objective */}
                                <Card className={`border ${getTypeColor('objective')} border-green-200 bg-green-50`}>
                                  <CardContent className="p-3">
                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                                      <div className="flex items-center">
                                        {getTypeIcon('objective')}
                                        <Badge className="bg-green-600 text-white ml-2 text-xs">Objective</Badge>
                                        <span className="ml-2 text-xs text-green-600 font-medium">
                                          {childMetrics.length} {childMetrics.length === 1 ? 'Metric' : 'Metrics'}
                                        </span>
                                      </div>
                                      {onAddMetric && (
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          onClick={() => onAddMetric(objective.id)}
                                          className="text-xs w-full sm:w-auto"
                                        >
                                          <Plus className="h-3 w-3 mr-1" />
                                          Add Metric
                                        </Button>
                                      )}
                                    </div>
                                    <h5 className="font-medium text-green-900 text-xs sm:text-sm mb-1">{objective.title}</h5>
                                    <p className="text-xs text-green-700">{objective.description}</p>
                                  </CardContent>
                                </Card>

                                {/* Success Metrics for this Objective */}
                                {childMetrics.length > 0 && (
                                  <>
                                    <div className="flex justify-center">
                                      <ChevronDown className="h-4 w-4 text-gray-400" />
                                    </div>
                                    <div className="ml-4 sm:ml-8 space-y-2">
                                      {childMetrics.map((metric) => (
                                        <Card key={metric.id} className={`border ${getTypeColor('metric')} border-purple-200 bg-purple-50`}>
                                          <CardContent className="p-2 sm:p-3">
                                            <div className="flex items-center mb-1">
                                              {getTypeIcon('metric')}
                                              <Badge className="bg-purple-600 text-white ml-2 text-xs">Success Metric</Badge>
                                            </div>
                                            <h6 className="font-medium text-purple-900 text-xs mb-1">{metric.title}</h6>
                                            <p className="text-xs text-purple-700">{metric.description}</p>
                                          </CardContent>
                                        </Card>
                                      ))}
                                    </div>
                                  </>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-6">
            <div className="text-gray-500 mb-4">
              <Target className="h-8 w-8 mx-auto mb-2" />
              <p className="text-sm">No goals defined yet</p>
            </div>
            {onAddGoal && (
              <Button onClick={onAddGoal} className="bg-blue-600 hover:bg-blue-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Add First Goal
              </Button>
            )}
          </div>
        )}

        {/* Show orphaned objectives that aren't linked to goals */}
        {orphanedObjectives.length > 0 && (
          <div className="mt-8 border-t pt-6">
            <div className="text-center mb-4">
              <h4 className="text-sm font-medium text-orange-600">Unlinked Items</h4>
              <p className="text-xs text-gray-500">These items need to be properly connected to the hierarchy</p>
            </div>
            
            {orphanedObjectives.map((objective) => {
              const childMetrics = getMetricsForObjective(objective.id);
              
              return (
                <div key={objective.id} className="space-y-3 mb-4">
                  {/* Orphaned Objective */}
                  <div className="flex justify-center px-2">
                    <Card className="w-full max-w-lg border-2 border-orange-200 bg-orange-50 p-3">
                      <div className="flex items-center mb-2">
                        {getTypeIcon('objective')}
                        <Badge className="bg-orange-600 text-white ml-2 text-xs">Unlinked Objective</Badge>
                        <span className="ml-2 text-xs text-orange-600 font-medium">
                          {childMetrics.length} {childMetrics.length === 1 ? 'Metric' : 'Metrics'}
                        </span>
                      </div>
                      <h5 className="font-medium text-orange-900 text-sm mb-1">{objective.title}</h5>
                      <p className="text-xs text-orange-700">{objective.description}</p>
                    </Card>
                  </div>

                  {/* Success Metrics for orphaned objective */}
                  {childMetrics.length > 0 && (
                    <>
                      <div className="flex justify-center">
                        <ChevronDown className="h-4 w-4 text-gray-400" />
                      </div>
                      <div className="ml-4 sm:ml-8 space-y-2">
                        {childMetrics.map((metric) => (
                          <Card key={metric.id} className="border border-purple-200 bg-purple-50">
                            <CardContent className="p-2 sm:p-3">
                              <div className="flex items-center mb-1">
                                {getTypeIcon('metric')}
                                <Badge className="bg-purple-600 text-white ml-2 text-xs">Success Metric</Badge>
                              </div>
                              <h6 className="font-medium text-purple-900 text-xs mb-1">{metric.title}</h6>
                              <p className="text-xs text-purple-700">{metric.description}</p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}