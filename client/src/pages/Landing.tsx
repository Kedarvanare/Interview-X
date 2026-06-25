import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ResumeAnalyzer from "@/components/ResumeAnalyzer";
import {
  Zap,
  Video,
  Brain,
  BarChart3,
  Trophy,
  Sparkles,
  ArrowRight,
  Check,
  Shield,
  Play,
} from "lucide-react";
import heroImage from "@assets/generated_images/interview_practice_hero_image.png";

export default function Landing() {
  const features = [
    {
      icon: Video,
      title: "AI Video Analysis",
      description: "Get real-time feedback on your facial expressions and body language",
    },
    {
      icon: Brain,
      title: "Smart Question Generation",
      description: "AI generates relevant questions based on your target role and level",
    },
    {
      icon: BarChart3,
      title: "Detailed Scoring",
      description: "Comprehensive scoring on relevance, fluency, confidence, and engagement",
    },
    {
      icon: Trophy,
      title: "Gamified Learning",
      description: "Earn XP, unlock badges, and track your progress over time",
    },
  ];

  const steps = [
    { number: 1, title: "Select Your Role", description: "Choose from various job positions and difficulty levels" },
    { number: 2, title: "Practice Interview", description: "Answer AI-generated questions with camera feedback" },
    { number: 3, title: "Get Scored", description: "Receive detailed analysis and improvement suggestions" },
  ];

  return (
    <div className="min-h-screen">
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10" />
        <div className="max-w-7xl mx-auto px-4 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge variant="secondary" className="mb-4">
                <Sparkles className="w-3 h-3 mr-1" />
                AI-Powered Interview Trainer
              </Badge>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                Master Your
                <span className="text-primary"> Interview Skills</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Practice interviews with real-time AI feedback on your answers, speech clarity,
                and confidence. Get scored, track progress, and level up your interview game.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/interview">
                  <Button size="lg" data-testid="button-start-practice">
                    Start Practicing
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
                <Button size="lg" variant="outline" data-testid="button-watch-demo">
                  <Play className="w-5 h-5 mr-2" />
                  Watch Demo
                </Button>
              </div>

              <div className="flex items-center gap-6 mt-8 pt-8 border-t">
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" />
                  <span className="text-sm">Free to start</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-green-500" />
                  <span className="text-sm">Data secure</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-green-500" />
                  <span className="text-sm">Works offline</span>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10" />
                <img
                  src={heroImage}
                  alt="Interview practice illustration"
                  className="w-full h-auto object-cover"
                />
                <div className="absolute bottom-4 left-4 right-4 z-20">
                  <div className="flex items-center gap-2 text-white">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-sm font-medium">AI Analysis Active</span>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-4 -right-4 bg-card rounded-xl p-4 shadow-lg border">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <BarChart3 className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold">92%</p>
                    <p className="text-sm text-muted-foreground">Avg Score</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Get started in minutes with our simple three-step process
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <div key={step.number} className="relative">
                <Card>
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-display text-xl font-bold mx-auto mb-4">
                      {step.number}
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                    <p className="text-muted-foreground text-sm">{step.description}</p>
                  </CardContent>
                </Card>
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-0.5 bg-border" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold mb-4">Powerful Features</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Everything you need to ace your next interview
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="hover-elevate">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-semibold mb-2">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 border-y">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold mb-4">AI Resume Review</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Upload your resume and get instant feedback on how to improve your chances
            </p>
          </div>
          <ResumeAnalyzer />
        </div>
      </section>

      <section className="py-20 bg-primary text-primary-foreground">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-display text-3xl font-bold mb-4">Ready to Ace Your Next Interview?</h2>
          <p className="text-primary-foreground/80 mb-8">
            Join thousands of job seekers who improved their interview skills with InterviewX
          </p>
          <Link href="/interview">
            <Button size="lg" variant="secondary" data-testid="button-get-started">
              Get Started Free
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      <footer className="py-8 border-t">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
                <Zap className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-display font-bold">InterviewX</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <Shield className="w-4 h-4" />
              <span>Your data is secure and never shared</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
