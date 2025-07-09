import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Users, Settings, Monitor, ChevronRight, ChevronLeft } from "lucide-react";

interface AssessmentScores {
  people: number;
  processes: number;
  technology: number;
  overall: number;
}

interface AssessmentFormProps {
  onComplete: (results: AssessmentScores) => void;
}

interface Question {
  id: string;
  text: string;
  options: { value: string; label: string; score: number }[];
}

interface Section {
  id: string;
  title: string;
  icon: React.ElementType;
  description: string;
  questions: Question[];
}

export default function AssessmentForm({ onComplete }: AssessmentFormProps) {
  const [currentSection, setCurrentSection] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  const sections: Section[] = [
    {
      id: "people",
      title: "People",
      icon: Users,
      description: "Digital skills, training, and cultural readiness",
      questions: [
        {
          id: "people_1",
          text: "How would you rate your organization's overall digital literacy?",
          options: [
            { value: "excellent", label: "Excellent - All staff are highly digitally literate", score: 5 },
            { value: "good", label: "Good - Most staff have good digital skills", score: 4 },
            { value: "average", label: "Average - Mixed levels of digital skills", score: 3 },
            { value: "poor", label: "Poor - Limited digital skills across the organization", score: 2 },
            { value: "very_poor", label: "Very Poor - Significant digital skills gaps", score: 1 }
          ]
        },
        {
          id: "people_2",
          text: "How frequently does your organization provide digital skills training?",
          options: [
            { value: "continuous", label: "Continuous - Ongoing training programs", score: 5 },
            { value: "quarterly", label: "Quarterly - Regular scheduled training", score: 4 },
            { value: "annually", label: "Annually - Yearly training sessions", score: 3 },
            { value: "ad_hoc", label: "Ad-hoc - Training as needed", score: 2 },
            { value: "rarely", label: "Rarely - Minimal training provided", score: 1 }
          ]
        },
        {
          id: "people_3",
          text: "How would you describe your organization's attitude toward digital change?",
          options: [
            { value: "embracing", label: "Embracing - Actively seeking digital transformation", score: 5 },
            { value: "positive", label: "Positive - Generally open to digital changes", score: 4 },
            { value: "neutral", label: "Neutral - Mixed reactions to digital changes", score: 3 },
            { value: "resistant", label: "Resistant - Hesitant about digital changes", score: 2 },
            { value: "opposed", label: "Opposed - Strong resistance to digital changes", score: 1 }
          ]
        }
      ]
    },
    {
      id: "processes",
      title: "Processes",
      icon: Settings,
      description: "Workflow automation and optimization",
      questions: [
        {
          id: "processes_1",
          text: "What percentage of your core business processes are automated?",
          options: [
            { value: "80_plus", label: "80%+ - Highly automated processes", score: 5 },
            { value: "60_80", label: "60-80% - Mostly automated processes", score: 4 },
            { value: "40_60", label: "40-60% - Partially automated processes", score: 3 },
            { value: "20_40", label: "20-40% - Limited automation", score: 2 },
            { value: "under_20", label: "Under 20% - Minimal automation", score: 1 }
          ]
        },
        {
          id: "processes_2",
          text: "How would you rate your organization's process documentation?",
          options: [
            { value: "comprehensive", label: "Comprehensive - All processes well documented", score: 5 },
            { value: "good", label: "Good - Most processes documented", score: 4 },
            { value: "adequate", label: "Adequate - Key processes documented", score: 3 },
            { value: "limited", label: "Limited - Some processes documented", score: 2 },
            { value: "poor", label: "Poor - Minimal process documentation", score: 1 }
          ]
        },
        {
          id: "processes_3",
          text: "How frequently are your business processes reviewed and optimized?",
          options: [
            { value: "continuous", label: "Continuous - Ongoing process improvement", score: 5 },
            { value: "quarterly", label: "Quarterly - Regular process reviews", score: 4 },
            { value: "annually", label: "Annually - Yearly process optimization", score: 3 },
            { value: "ad_hoc", label: "Ad-hoc - Process reviews as needed", score: 2 },
            { value: "rarely", label: "Rarely - Minimal process optimization", score: 1 }
          ]
        }
      ]
    },
    {
      id: "technology",
      title: "Technology",
      icon: Monitor,
      description: "Infrastructure, systems, and digital tools",
      questions: [
        {
          id: "technology_1",
          text: "How would you rate your organization's IT infrastructure?",
          options: [
            { value: "cutting_edge", label: "Cutting-edge - Latest technology and infrastructure", score: 5 },
            { value: "modern", label: "Modern - Up-to-date technology", score: 4 },
            { value: "adequate", label: "Adequate - Technology meets current needs", score: 3 },
            { value: "outdated", label: "Outdated - Technology needs updating", score: 2 },
            { value: "legacy", label: "Legacy - Old systems requiring replacement", score: 1 }
          ]
        },
        {
          id: "technology_2",
          text: "What percentage of your systems are cloud-based?",
          options: [
            { value: "fully_cloud", label: "Fully cloud-based - 100% cloud infrastructure", score: 5 },
            { value: "mostly_cloud", label: "Mostly cloud-based - 75%+ cloud infrastructure", score: 4 },
            { value: "hybrid", label: "Hybrid - Mix of cloud and on-premise", score: 3 },
            { value: "mostly_onprem", label: "Mostly on-premise - Limited cloud adoption", score: 2 },
            { value: "fully_onprem", label: "Fully on-premise - No cloud infrastructure", score: 1 }
          ]
        },
        {
          id: "technology_3",
          text: "How would you rate your organization's data analytics capabilities?",
          options: [
            { value: "advanced", label: "Advanced - Sophisticated analytics and AI", score: 5 },
            { value: "good", label: "Good - Regular analytics and reporting", score: 4 },
            { value: "basic", label: "Basic - Simple reporting capabilities", score: 3 },
            { value: "limited", label: "Limited - Minimal analytics", score: 2 },
            { value: "none", label: "None - No formal analytics capabilities", score: 1 }
          ]
        }
      ]
    }
  ];

  const currentSectionData = sections[currentSection];
  const totalQuestions = sections.reduce((sum, section) => sum + section.questions.length, 0);
  const answeredQuestions = Object.keys(answers).length;
  const progress = (answeredQuestions / totalQuestions) * 100;

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleNotesChange = (sectionId: string, value: string) => {
    setNotes(prev => ({
      ...prev,
      [sectionId]: value
    }));
  };

  const canGoNext = () => {
    return currentSectionData.questions.every(q => answers[q.id]);
  };

  const handleNext = () => {
    if (currentSection < sections.length - 1) {
      setCurrentSection(currentSection + 1);
    } else {
      // Calculate scores and complete assessment
      const scores = calculateScores();
      console.log("Assessment completed with scores:", scores);
      const assessmentResults: AssessmentScores = {
        people: scores.people || 0,
        processes: scores.processes || 0,
        technology: scores.technology || 0,
        overall: scores.overall || 0
      };
      onComplete(assessmentResults);
    }
  };

  const handlePrevious = () => {
    if (currentSection > 0) {
      setCurrentSection(currentSection - 1);
    }
  };

  const calculateScores = () => {
    const sectionScores: Record<string, number> = {};
    
    sections.forEach(section => {
      let totalScore = 0;
      let maxScore = 0;
      
      section.questions.forEach(question => {
        const answer = answers[question.id];
        if (answer) {
          const option = question.options.find(opt => opt.value === answer);
          if (option) {
            totalScore += option.score;
          }
        }
        maxScore += 5; // Maximum score per question
      });
      
      sectionScores[section.id] = Math.round((totalScore / maxScore) * 100);
    });
    
    const overallScore = Math.round(
      Object.values(sectionScores).reduce((sum, score) => sum + score, 0) / sections.length
    );
    
    return { ...sectionScores, overall: overallScore };
  };

  const Icon = currentSectionData.icon;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-3">
            <Icon className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-2xl">{currentSectionData.title}</CardTitle>
              <CardDescription>{currentSectionData.description}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Assessment Progress</span>
              <span className="text-sm text-gray-500">
                {answeredQuestions} of {totalQuestions} questions
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          <div className="space-y-8">
            {currentSectionData.questions.map((question, index) => (
              <div key={question.id} className="space-y-4">
                <h3 className="text-lg font-medium">
                  {index + 1}. {question.text}
                </h3>
                <RadioGroup
                  value={answers[question.id] || ""}
                  onValueChange={(value) => handleAnswerChange(question.id, value)}
                >
                  {question.options.map((option) => (
                    <div key={option.value} className="flex items-center space-x-2">
                      <RadioGroupItem value={option.value} id={option.value} />
                      <Label htmlFor={option.value} className="flex-1 cursor-pointer">
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            ))}

            <div className="space-y-2">
              <Label htmlFor={`notes-${currentSectionData.id}`}>
                Additional Notes (Optional)
              </Label>
              <Textarea
                id={`notes-${currentSectionData.id}`}
                placeholder={`Any additional observations about ${currentSectionData.title.toLowerCase()}...`}
                value={notes[currentSectionData.id] || ""}
                onChange={(e) => handleNotesChange(currentSectionData.id, e.target.value)}
                rows={3}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentSection === 0}
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Previous
        </Button>

        <div className="flex space-x-2">
          {sections.map((_, index) => (
            <div
              key={index}
              className={`w-3 h-3 rounded-full ${
                index === currentSection
                  ? "bg-primary"
                  : index < currentSection
                  ? "bg-success"
                  : "bg-gray-300"
              }`}
            />
          ))}
        </div>

        <Button
          onClick={handleNext}
          disabled={!canGoNext()}
          className="bg-primary text-white hover:bg-blue-700"
        >
          {currentSection === sections.length - 1 ? "Complete Assessment" : "Next"}
          <ChevronRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
