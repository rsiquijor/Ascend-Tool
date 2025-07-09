import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Users, 
  Settings, 
  Laptop, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle2,
  Target
} from "lucide-react";

interface AssessmentScores {
  people: number;
  processes: number;
  technology: number;
  overall: number;
}

interface AssessmentHeatmapProps {
  scores: AssessmentScores;
}

interface MaturityLevel {
  level: string;
  range: [number, number];
  color: string;
  bgColor: string;
  description: string;
  icon: React.ElementType;
  recommendations: string[];
}

const maturityLevels: MaturityLevel[] = [
  {
    level: "Initial",
    range: [0, 20],
    color: "text-red-600",
    bgColor: "bg-red-50 border-red-200",
    description: "Ad-hoc processes, manual operations",
    icon: AlertTriangle,
    recommendations: [
      "Establish basic digital processes",
      "Focus on foundational technology",
      "Build digital awareness"
    ]
  },
  {
    level: "Developing", 
    range: [21, 40],
    color: "text-orange-600",
    bgColor: "bg-orange-50 border-orange-200",
    description: "Some digital processes, inconsistent adoption",
    icon: Settings,
    recommendations: [
      "Standardize key processes",
      "Improve technology integration",
      "Develop digital skills"
    ]
  },
  {
    level: "Defined",
    range: [41, 60],
    color: "text-yellow-600", 
    bgColor: "bg-yellow-50 border-yellow-200",
    description: "Documented processes, moderate technology use",
    icon: Target,
    recommendations: [
      "Optimize existing processes",
      "Enhance data capabilities",
      "Scale successful initiatives"
    ]
  },
  {
    level: "Managed",
    range: [61, 80],
    color: "text-blue-600",
    bgColor: "bg-blue-50 border-blue-200", 
    description: "Measured processes, integrated technology",
    icon: TrendingUp,
    recommendations: [
      "Implement advanced analytics",
      "Foster innovation culture",
      "Automate routine tasks"
    ]
  },
  {
    level: "Optimizing",
    range: [81, 100],
    color: "text-green-600",
    bgColor: "bg-green-50 border-green-200",
    description: "Continuous improvement, cutting-edge technology",
    icon: CheckCircle2,
    recommendations: [
      "Lead industry innovation",
      "Explore emerging technologies",
      "Share best practices"
    ]
  }
];

const dimensions = [
  {
    key: "people" as keyof AssessmentScores,
    name: "People & Culture",
    icon: Users,
    description: "Digital skills, change readiness, culture",
    color: "text-blue-600"
  },
  {
    key: "processes" as keyof AssessmentScores, 
    name: "Processes & Operations",
    icon: Settings,
    description: "Workflow efficiency, automation, standardization",
    color: "text-green-600"
  },
  {
    key: "technology" as keyof AssessmentScores,
    name: "Technology & Infrastructure", 
    icon: Laptop,
    description: "Digital tools, data capabilities, security",
    color: "text-purple-600"
  }
];

function getMaturityLevel(score: number): MaturityLevel {
  return maturityLevels.find(level => 
    score >= level.range[0] && score <= level.range[1]
  ) || maturityLevels[0];
}

function getScoreColor(score: number): string {
  if (score >= 81) return "bg-green-500";
  if (score >= 61) return "bg-blue-500"; 
  if (score >= 41) return "bg-yellow-500";
  if (score >= 21) return "bg-orange-500";
  return "bg-red-500";
}

function getIntensity(score: number): number {
  return Math.max(0.3, score / 100); // Minimum 30% opacity
}

export function AssessmentHeatmap({ scores }: AssessmentHeatmapProps) {
  const overallMaturity = useMemo(() => getMaturityLevel(scores.overall), [scores.overall]);
  
  const dimensionResults = useMemo(() => {
    return dimensions.map(dimension => ({
      ...dimension,
      score: scores[dimension.key],
      maturity: getMaturityLevel(scores[dimension.key])
    }));
  }, [scores]);

  const strengthsAndGaps = useMemo(() => {
    const sortedDimensions = [...dimensionResults].sort((a, b) => b.score - a.score);
    return {
      strengths: sortedDimensions.slice(0, 1),
      gaps: sortedDimensions.slice(-1)
    };
  }, [dimensionResults]);

  return (
    <div className="space-y-6">
      {/* Overall Maturity Level */}
      <Card className={`border-2 ${overallMaturity.bgColor}`}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <overallMaturity.icon className={`h-6 w-6 mr-2 ${overallMaturity.color}`} />
              <div>
                <CardTitle className={overallMaturity.color}>
                  Digital Maturity Level: {overallMaturity.level}
                </CardTitle>
                <CardDescription className="mt-1">
                  Overall Score: {scores.overall}/100
                </CardDescription>
              </div>
            </div>
            <Badge variant="secondary" className="text-lg px-3 py-1">
              {scores.overall}%
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
            {overallMaturity.description}
          </p>
          <Progress value={scores.overall} className="h-3 mb-4" />
          
          <div>
            <h4 className="font-medium mb-2">Recommended Next Steps:</h4>
            <ul className="space-y-1">
              {overallMaturity.recommendations.map((rec, index) => (
                <li key={index} className="text-sm flex items-center">
                  <div className="w-2 h-2 bg-current rounded-full mr-2 opacity-60" />
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Heatmap Grid */}
      <Card>
        <CardHeader>
          <CardTitle>Digital Maturity Heatmap</CardTitle>
          <CardDescription>
            Visual representation of your maturity across key dimensions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {dimensionResults.map((dimension) => {
              const Icon = dimension.icon;
              const intensity = getIntensity(dimension.score);
              
              return (
                <div 
                  key={dimension.key}
                  className="relative p-4 rounded-lg border-2 transition-all hover:shadow-md"
                  style={{
                    backgroundColor: `${getScoreColor(dimension.score).replace('bg-', 'rgba(')}${
                      getScoreColor(dimension.score) === 'bg-green-500' ? '34, 197, 94' :
                      getScoreColor(dimension.score) === 'bg-blue-500' ? '59, 130, 246' :
                      getScoreColor(dimension.score) === 'bg-yellow-500' ? '234, 179, 8' :
                      getScoreColor(dimension.score) === 'bg-orange-500' ? '249, 115, 22' :
                      '239, 68, 68'
                    }, ${intensity * 0.15})`,
                    borderColor: `${getScoreColor(dimension.score).replace('bg-', 'rgba(')}${
                      getScoreColor(dimension.score) === 'bg-green-500' ? '34, 197, 94' :
                      getScoreColor(dimension.score) === 'bg-blue-500' ? '59, 130, 246' :
                      getScoreColor(dimension.score) === 'bg-yellow-500' ? '234, 179, 8' :
                      getScoreColor(dimension.score) === 'bg-orange-500' ? '249, 115, 22' :
                      '239, 68, 68'
                    }, ${intensity * 0.4})`
                  }}
                >
                  <div className="flex items-center mb-3">
                    <Icon className={`h-5 w-5 mr-2 ${dimension.color}`} />
                    <h3 className="font-semibold text-sm">{dimension.name}</h3>
                  </div>
                  
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl font-bold">{dimension.score}</span>
                    <Badge 
                      variant="secondary"
                      className={`${dimension.maturity.color} bg-white/80`}
                    >
                      {dimension.maturity.level}
                    </Badge>
                  </div>
                  
                  <Progress value={dimension.score} className="h-2 mb-2" />
                  
                  <p className="text-xs text-gray-600 dark:text-gray-300">
                    {dimension.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Maturity Scale Legend */}
          <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <h4 className="font-medium mb-3">Maturity Scale</h4>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              {maturityLevels.map((level) => (
                <div key={level.level} className="flex items-center text-xs">
                  <div 
                    className="w-3 h-3 rounded mr-2 border"
                    style={{
                      backgroundColor: level.level === "Initial" ? 'rgba(239, 68, 68, 0.15)' :
                                      level.level === "Developing" ? 'rgba(249, 115, 22, 0.15)' :
                                      level.level === "Defined" ? 'rgba(234, 179, 8, 0.15)' :
                                      level.level === "Managed" ? 'rgba(59, 130, 246, 0.15)' :
                                      'rgba(34, 197, 94, 0.15)',
                      borderColor: level.level === "Initial" ? 'rgba(239, 68, 68, 0.4)' :
                                   level.level === "Developing" ? 'rgba(249, 115, 22, 0.4)' :
                                   level.level === "Defined" ? 'rgba(234, 179, 8, 0.4)' :
                                   level.level === "Managed" ? 'rgba(59, 130, 246, 0.4)' :
                                   'rgba(34, 197, 94, 0.4)'
                    }}
                  />
                  <span className={level.color}>{level.level}</span>
                  <span className="ml-1 text-gray-500">({level.range[0]}-{level.range[1]})</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Strengths and Improvement Areas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center text-green-700">
              <CheckCircle2 className="h-5 w-5 mr-2" />
              Key Strengths
            </CardTitle>
          </CardHeader>
          <CardContent>
            {strengthsAndGaps.strengths.map((strength) => {
              const Icon = strength.icon;
              return (
                <div key={strength.key} className="flex items-center justify-between p-3 bg-white rounded border">
                  <div className="flex items-center">
                    <Icon className={`h-4 w-4 mr-2 ${strength.color}`} />
                    <span className="font-medium">{strength.name}</span>
                  </div>
                  <Badge className="bg-green-100 text-green-800">
                    {strength.score}%
                  </Badge>
                </div>
              );
            })}
            <p className="text-sm text-green-700 mt-3">
              Continue to leverage and build upon these strong capabilities
            </p>
          </CardContent>
        </Card>

        {/* Improvement Areas */}
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center text-orange-700">
              <Target className="h-5 w-5 mr-2" />
              Improvement Opportunities
            </CardTitle>
          </CardHeader>
          <CardContent>
            {strengthsAndGaps.gaps.map((gap) => {
              const Icon = gap.icon;
              return (
                <div key={gap.key} className="flex items-center justify-between p-3 bg-white rounded border">
                  <div className="flex items-center">
                    <Icon className={`h-4 w-4 mr-2 ${gap.color}`} />
                    <span className="font-medium">{gap.name}</span>
                  </div>
                  <Badge className="bg-orange-100 text-orange-800">
                    {gap.score}%
                  </Badge>
                </div>
              );
            })}
            <p className="text-sm text-orange-700 mt-3">
              Focus improvement efforts on these areas for maximum impact
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}