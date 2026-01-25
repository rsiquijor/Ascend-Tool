import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Target, Users, Lightbulb, Play, Compass, Trophy, Share2, Building2, LayoutDashboard } from "lucide-react";
import ascendLogo from "@assets/Screenshot 2025-07-11 081115_1752235929155.png";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center items-center h-20">
            <img 
              src={ascendLogo} 
              alt="ASCEND" 
              className="h-16 w-auto object-contain"
            />
          </div>
        </div>
      </header>
      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-primary text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Transform Your Organization?
          </h2>
          <p className="text-xl mb-8 opacity-90">Leverage the ASCEND framework and tool to pivot your digital transformation to drive real value.</p>
          <Button 
            size="lg" 
            variant="secondary"
            onClick={() => window.location.href = '/api/login'}
            className="bg-white text-primary hover:bg-gray-100"
          >
            Get Started Today
          </Button>
        </div>
      </section>
      {/* ASCEND Framework Overview */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              The ASCEND Framework
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300">Six structured phases for a value-driven smart digital transformation</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <CheckCircle2 className="h-8 w-8 text-primary" />
                  <div>
                    <CardTitle className="text-xl">1. Assess</CardTitle>
                    <CardDescription>Digital Maturity Index</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300">
                  Evaluate current digital maturity across People, Processes, and Technology to establish baseline.
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Target className="h-8 w-8 text-secondary" />
                  <div>
                    <CardTitle className="text-xl">2. Strategize</CardTitle>
                    <CardDescription>Evolution Roadmap</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300">
                  Develop digital evolution ambitions with clear vision, goals, and force-ranked objectives.
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Users className="h-8 w-8 text-accent" />
                  <div>
                    <CardTitle className="text-xl">3. Cascade</CardTitle>
                    <CardDescription>Stakeholder Communication</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300">
                  Communicate roadmap to all stakeholders with clear business cases and value propositions.
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Play className="h-8 w-8 text-primary" />
                  <div>
                    <CardTitle className="text-xl">4. Execute</CardTitle>
                    <CardDescription>Project Implementation</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300">
                  Map processes, design solutions, create project charters, and manage cross-departmental OKRs.
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Compass className="h-8 w-8 text-warning" />
                  <div>
                    <CardTitle className="text-xl">5. Navigate</CardTitle>
                    <CardDescription>Issue Resolution</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300">
                  Identify and resolve bottlenecks, constraints, blockers, and showstoppers hindering progress.
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Trophy className="h-8 w-8 text-success" />
                  <div>
                    <CardTitle className="text-xl">6. Deliver</CardTitle>
                    <CardDescription>Value Dashboard</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-300">
                  Track momentum, calculate value, and measure ROI through comprehensive dashboards.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      {/* Features Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">ASCEND Transformation Tool Features</h2>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Everything you need to successfully transform your organization
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary/10 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Assessment Tools</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Comprehensive questionnaires with weighted scoring algorithms for digital maturity evaluation.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-secondary/10 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Target className="h-8 w-8 text-secondary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Interactive Roadmaps</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Visual roadmap builder with drag-and-drop capabilities and timeline tracking.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-purple-100 dark:bg-purple-900/20 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Share2 className="h-8 w-8 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Cascading & Communication</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Multi-stakeholder engagement tools with document sharing, training materials, and collaborative workflows.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-accent/10 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Lightbulb className="h-8 w-8 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Business Case Generator</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Financial modeling tools with TCO and ROI calculators for compelling business cases.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-orange-100 dark:bg-orange-900/20 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Building2 className="h-8 w-8 text-orange-600 dark:text-orange-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Vendor Management</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Track and manage vendor relationships, contracts, and performance metrics for transformation initiatives.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-indigo-100 dark:bg-indigo-900/20 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <LayoutDashboard className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Executive Dashboard</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Real-time executive insights with KPIs, momentum tracking, and strategic alignment visualization.
              </p>
            </div>
          </div>
        </div>
      </section>
      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
            Vision + Execution = Value Generation 


            <span className="block text-primary pt-[22px] pb-[22px]">
            ASCEND Now</span>
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto">Access the tool for free</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              onClick={() => window.location.href = '/api/login'}
              className="bg-primary text-white hover:bg-blue-700"
            >Sign-up/Login</Button>
          </div>
        </div>
      </section>
      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h3 className="text-2xl font-bold mb-4">ASCEND</h3>
          <p className="text-gray-400 mb-4">
            Digital Transformation Framework for Organizational Evolution
          </p>
          <p className="text-gray-500 text-sm">© 2024 ASCEND Tool. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
