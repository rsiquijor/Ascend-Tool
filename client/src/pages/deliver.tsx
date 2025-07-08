import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy } from "lucide-react";
import ProgressIndicator from "@/components/dashboard/progress-indicator";
import ValueDashboard from "@/components/dashboard/value-dashboard";

export default function Deliver() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center justify-center w-12 h-12 bg-success text-white rounded-lg">
          <Trophy className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Deliver Phase</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Track transformation results through momentum, value, and ROI metrics
          </p>
        </div>
      </div>

      {/* Progress Indicator */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Phase Progress</h2>
            <span className="text-sm text-gray-500">Step 6 of 6</span>
          </div>
          <Progress value={100} className="mb-2" />
          <div className="flex justify-between text-xs text-gray-500">
            <span>Assess</span>
            <span>Strategize</span>
            <span>Cascade</span>
            <span>Execute</span>
            <span>Navigate</span>
            <span className="font-semibold text-success">Deliver</span>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="momentum">Momentum Tracker</TabsTrigger>
          <TabsTrigger value="value">Value Calculator</TabsTrigger>
          <TabsTrigger value="roi">ROI Dashboard</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <ProgressIndicator />
        </TabsContent>

        <TabsContent value="momentum">
          <Card>
            <CardHeader>
              <CardTitle>Momentum Tracker</CardTitle>
              <CardDescription>
                Monitor transformation momentum across all initiatives
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Trophy className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-500 mb-4">Momentum tracking dashboard</p>
                <p className="text-sm text-gray-400">
                  Track initiative velocity and completion rates
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="value">
          <ValueDashboard />
        </TabsContent>

        <TabsContent value="roi">
          <Card>
            <CardHeader>
              <CardTitle>ROI Dashboard</CardTitle>
              <CardDescription>
                Comprehensive return on investment analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Trophy className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-500 mb-4">ROI analysis dashboard</p>
                <p className="text-sm text-gray-400">
                  Calculate and track return on digital transformation investments
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
