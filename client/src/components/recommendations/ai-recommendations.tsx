import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Brain, 
  TrendingUp, 
  Target, 
  Clock, 
  Users, 
  Settings, 
  Monitor, 
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Star
} from "lucide-react";

interface AssessmentScores {
  people: number;
  processes: number;
  technology: number;
  overall: number;
}

interface Recommendation {
  id: string;
  title: string;
  description: string;
  category: 'people' | 'processes' | 'technology' | 'strategic';
  priority: 'high' | 'medium' | 'low';
  impact: 'high' | 'medium' | 'low';
  timeframe: 'immediate' | 'short-term' | 'medium-term' | 'long-term';
  effort: 'low' | 'medium' | 'high';
  benefits: string[];
  actions: string[];
  prerequisites?: string[];
}

interface AIRecommendationsProps {
  scores: AssessmentScores;
}

export function AIRecommendations({ scores }: AIRecommendationsProps) {
  
  // AI-powered recommendation engine based on scores
  const generateRecommendations = (scores: AssessmentScores): Recommendation[] => {
    const recommendations: Recommendation[] = [];
    
    // People-focused recommendations
    if (scores.people < 70) {
      recommendations.push({
        id: 'people-training',
        title: 'Digital Skills Development Program',
        description: 'Implement comprehensive digital literacy training to enhance workforce capabilities and reduce resistance to digital transformation.',
        category: 'people',
        priority: scores.people < 50 ? 'high' : 'medium',
        impact: 'high',
        timeframe: 'medium-term',
        effort: 'medium',
        benefits: [
          'Improved digital confidence across teams',
          'Reduced training costs in future implementations',
          'Higher adoption rates for new technologies',
          'Enhanced productivity and efficiency'
        ],
        actions: [
          'Conduct skills gap analysis across departments',
          'Design role-specific digital training curricula',
          'Establish internal digital champions network',
          'Implement mentoring and peer learning programs'
        ],
        prerequisites: ['Leadership buy-in', 'Training budget allocation']
      });
    }
    
    if (scores.people < 60) {
      recommendations.push({
        id: 'change-management',
        title: 'Cultural Change Management Initiative',
        description: 'Build a digital-first culture that embraces innovation and continuous learning.',
        category: 'people',
        priority: 'high',
        impact: 'high',
        timeframe: 'long-term',
        effort: 'high',
        benefits: [
          'Reduced resistance to digital initiatives',
          'Improved employee engagement',
          'Faster adoption of new technologies',
          'Enhanced innovation mindset'
        ],
        actions: [
          'Define digital culture vision and values',
          'Implement change communication strategy',
          'Create digital transformation success stories',
          'Establish innovation time and resources'
        ]
      });
    }
    
    // Process-focused recommendations
    if (scores.processes < 70) {
      recommendations.push({
        id: 'process-automation',
        title: 'Process Automation Initiative',
        description: 'Identify and automate repetitive manual processes to improve efficiency and reduce errors.',
        category: 'processes',
        priority: scores.processes < 50 ? 'high' : 'medium',
        impact: 'high',
        timeframe: 'short-term',
        effort: 'medium',
        benefits: [
          'Reduced manual effort and errors',
          'Improved process consistency',
          'Faster processing times',
          'Cost savings from efficiency gains'
        ],
        actions: [
          'Map current business processes',
          'Identify automation opportunities',
          'Implement workflow automation tools',
          'Monitor and optimize automated processes'
        ]
      });
    }
    
    if (scores.processes < 65) {
      recommendations.push({
        id: 'data-integration',
        title: 'Data Integration and Analytics Platform',
        description: 'Establish centralized data management to enable data-driven decision making.',
        category: 'processes',
        priority: 'medium',
        impact: 'high',
        timeframe: 'medium-term',
        effort: 'high',
        benefits: [
          'Unified view of business data',
          'Improved decision-making capabilities',
          'Enhanced reporting and analytics',
          'Better customer insights'
        ],
        actions: [
          'Audit existing data sources',
          'Design data integration architecture',
          'Implement data governance framework',
          'Deploy analytics and reporting tools'
        ]
      });
    }
    
    // Technology-focused recommendations
    if (scores.technology < 70) {
      recommendations.push({
        id: 'cloud-migration',
        title: 'Cloud Infrastructure Migration',
        description: 'Migrate to cloud-based infrastructure for improved scalability, security, and cost efficiency.',
        category: 'technology',
        priority: scores.technology < 50 ? 'high' : 'medium',
        impact: 'high',
        timeframe: 'medium-term',
        effort: 'high',
        benefits: [
          'Improved system scalability',
          'Enhanced security and compliance',
          'Reduced infrastructure costs',
          'Better disaster recovery capabilities'
        ],
        actions: [
          'Assess current infrastructure readiness',
          'Develop cloud migration strategy',
          'Pilot migration with non-critical systems',
          'Execute phased migration plan'
        ],
        prerequisites: ['Cloud strategy definition', 'Security assessment']
      });
    }
    
    if (scores.technology < 60) {
      recommendations.push({
        id: 'api-modernization',
        title: 'API and Integration Modernization',
        description: 'Modernize system integrations with API-first architecture for better connectivity and flexibility.',
        category: 'technology',
        priority: 'medium',
        impact: 'medium',
        timeframe: 'short-term',
        effort: 'medium',
        benefits: [
          'Improved system interoperability',
          'Faster development cycles',
          'Enhanced third-party integrations',
          'Better mobile and web experiences'
        ],
        actions: [
          'Audit existing integrations',
          'Design API architecture standards',
          'Implement API management platform',
          'Migrate legacy integrations'
        ]
      });
    }
    
    // Strategic recommendations based on overall score
    if (scores.overall < 60) {
      recommendations.push({
        id: 'digital-strategy',
        title: 'Comprehensive Digital Strategy Development',
        description: 'Develop a holistic digital transformation strategy aligned with business objectives.',
        category: 'strategic',
        priority: 'high',
        impact: 'high',
        timeframe: 'immediate',
        effort: 'medium',
        benefits: [
          'Clear digital transformation roadmap',
          'Aligned organizational goals',
          'Optimized resource allocation',
          'Measurable success metrics'
        ],
        actions: [
          'Conduct digital maturity baseline assessment',
          'Define digital vision and objectives',
          'Develop transformation roadmap',
          'Establish governance and success metrics'
        ]
      });
    }
    
    if (scores.overall >= 70 && scores.overall < 85) {
      recommendations.push({
        id: 'innovation-labs',
        title: 'Innovation Lab and Emerging Technologies',
        description: 'Establish innovation initiatives to explore emerging technologies and future opportunities.',
        category: 'strategic',
        priority: 'medium',
        impact: 'medium',
        timeframe: 'long-term',
        effort: 'medium',
        benefits: [
          'Competitive advantage through innovation',
          'Early adoption of emerging technologies',
          'Enhanced problem-solving capabilities',
          'Future-ready organization'
        ],
        actions: [
          'Establish innovation lab or center',
          'Explore AI and machine learning applications',
          'Investigate IoT and edge computing opportunities',
          'Pilot emerging technology solutions'
        ]
      });
    }
    
    return recommendations.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  };
  
  const recommendations = generateRecommendations(scores);
  
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };
  
  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-green-600 dark:text-green-400';
      case 'medium': return 'text-yellow-600 dark:text-yellow-400';
      case 'low': return 'text-gray-600 dark:text-gray-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };
  
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'people': return Users;
      case 'processes': return Settings;
      case 'technology': return Monitor;
      case 'strategic': return Target;
      default: return Lightbulb;
    }
  };
  
  const getTimeframeText = (timeframe: string) => {
    switch (timeframe) {
      case 'immediate': return '0-1 months';
      case 'short-term': return '1-6 months';
      case 'medium-term': return '6-18 months';
      case 'long-term': return '18+ months';
      default: return timeframe;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
        <CardHeader>
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-12 h-12 bg-purple-600 text-white rounded-lg">
              <Brain className="h-6 w-6" />
            </div>
            <div>
              <CardTitle className="text-2xl">AI-Powered Recommendations</CardTitle>
              <CardDescription>
                Personalized digital evolution strategies based on your assessment results
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {recommendations.length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Strategic Recommendations
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {recommendations.filter(r => r.priority === 'high').length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                High Priority Actions
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {Math.round(scores.overall)}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Current Maturity Level
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recommendations List */}
      <div className="grid gap-6">
        {recommendations.map((recommendation, index) => {
          const CategoryIcon = getCategoryIcon(recommendation.category);
          
          return (
            <Card key={recommendation.id} className="overflow-hidden">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className={`flex items-center justify-center w-10 h-10 rounded-lg ${
                      recommendation.category === 'people' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400' :
                      recommendation.category === 'processes' ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400' :
                      recommendation.category === 'technology' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400' :
                      'bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400'
                    }`}>
                      <CategoryIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">{recommendation.title}</CardTitle>
                      <CardDescription className="mt-1">
                        {recommendation.description}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={getPriorityColor(recommendation.priority)}>
                      {recommendation.priority.toUpperCase()}
                    </Badge>
                    <div className="text-right text-sm">
                      <div className={`font-medium ${getImpactColor(recommendation.impact)}`}>
                        {recommendation.impact.charAt(0).toUpperCase() + recommendation.impact.slice(1)} Impact
                      </div>
                      <div className="text-gray-500 dark:text-gray-400 flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        {getTimeframeText(recommendation.timeframe)}
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {/* Benefits */}
                <div>
                  <h4 className="font-semibold text-sm text-gray-900 dark:text-white mb-2 flex items-center">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    Expected Benefits
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {recommendation.benefits.map((benefit, idx) => (
                      <div key={idx} className="flex items-start space-x-2">
                        <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-600 dark:text-gray-300">{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Action Items */}
                <div>
                  <h4 className="font-semibold text-sm text-gray-900 dark:text-white mb-2 flex items-center">
                    <Target className="h-4 w-4 mr-1" />
                    Recommended Actions
                  </h4>
                  <div className="space-y-2">
                    {recommendation.actions.map((action, idx) => (
                      <div key={idx} className="flex items-start space-x-2">
                        <ArrowRight className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-600 dark:text-gray-300">{action}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Prerequisites */}
                {recommendation.prerequisites && recommendation.prerequisites.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-sm text-gray-900 dark:text-white mb-2 flex items-center">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      Prerequisites
                    </h4>
                    <div className="space-y-1">
                      {recommendation.prerequisites.map((prereq, idx) => (
                        <div key={idx} className="text-sm text-amber-600 dark:text-amber-400">
                          • {prereq}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Effort Indicator */}
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Implementation Effort
                    </span>
                    <div className="flex items-center space-x-2">
                      <Progress 
                        value={recommendation.effort === 'low' ? 33 : recommendation.effort === 'medium' ? 66 : 100} 
                        className="w-20 h-2"
                      />
                      <span className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                        {recommendation.effort}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      
      {/* Call to Action */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20">
        <CardContent className="pt-6">
          <div className="text-center">
            <Star className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Ready to Transform Your Organization?
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4 max-w-2xl mx-auto">
              These AI-powered recommendations are tailored to your organization's current digital maturity. 
              Start with high-priority items for maximum impact.
            </p>
            <Button size="lg" className="bg-primary text-white hover:bg-blue-700">
              Create Implementation Roadmap
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}