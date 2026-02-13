import { useState } from "react";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { SEOHead } from "@/components/seo-head";
import { Sparkles, ArrowLeft, ArrowRight, Check, Target, Briefcase, Brain, Lightbulb, Mail, Zap, Users } from "lucide-react";

const industries = [
  "Marketing", "Sales", "Software Development", "Design", "Product Management",
  "HR & Recruiting", "Finance & Accounting", "Healthcare", "Education",
  "Real Estate", "Legal", "Media & Content", "E-Commerce", "Consulting", "Other"
];

const interestOptions = [
  { value: "writing", label: "Writing & Content" },
  { value: "coding", label: "Coding & Development" },
  { value: "design", label: "Design & Creative" },
  { value: "data", label: "Data & Analytics" },
  { value: "marketing", label: "Marketing & SEO" },
  { value: "productivity", label: "Productivity & Automation" },
  { value: "customer_support", label: "Customer Support" },
  { value: "research", label: "Research & Learning" },
  { value: "video_audio", label: "Video & Audio" },
  { value: "business_ops", label: "Business Operations" },
];

const popularToolOptions = [
  { value: "chatgpt", label: "ChatGPT" },
  { value: "claude", label: "Claude" },
  { value: "gemini", label: "Gemini" },
  { value: "midjourney", label: "Midjourney" },
  { value: "copilot", label: "GitHub Copilot" },
  { value: "canva_ai", label: "Canva AI" },
  { value: "notion_ai", label: "Notion AI" },
  { value: "grammarly", label: "Grammarly" },
  { value: "perplexity", label: "Perplexity" },
  { value: "cursor", label: "Cursor" },
];

const painPointOptions = [
  { value: "content_creation", label: "Creating content", desc: "Writing, editing, or producing media takes too long" },
  { value: "data_entry", label: "Repetitive data work", desc: "Manual data entry, formatting, or cleanup tasks" },
  { value: "research", label: "Research & analysis", desc: "Finding, synthesizing, and making sense of information" },
  { value: "communication", label: "Communication overload", desc: "Too many emails, messages, or meetings to keep up with" },
  { value: "project_management", label: "Staying organized", desc: "Managing tasks, deadlines, and workflows across projects" },
  { value: "customer_engagement", label: "Customer engagement", desc: "Handling support requests, follow-ups, or outreach at scale" },
];

const TOTAL_STEPS = 7;

const steps = [
  {
    icon: Target,
    title: "What's your main goal?",
    subtitle: "We'll tailor your experience and recommendations around this.",
  },
  {
    icon: Briefcase,
    title: "Tell us about your role",
    subtitle: "This helps us recommend tools that make you more effective.",
  },
  {
    icon: Brain,
    title: "How familiar are you with AI?",
    subtitle: "We'll match recommendations to your comfort level.",
  },
  {
    icon: Zap,
    title: "What takes up too much of your time?",
    subtitle: "We'll focus your tips on the tasks that slow you down most.",
  },
  {
    icon: Lightbulb,
    title: "What areas interest you most?",
    subtitle: "Pick as many as you like — we'll prioritize these topics.",
  },
  {
    icon: Users,
    title: "Almost done — a couple quick details",
    subtitle: "This helps us fine-tune recommendations for your situation.",
  },
  {
    icon: Mail,
    title: "Where should we send your tips?",
    subtitle: "Get personalized AI tips and tool recommendations delivered to your inbox.",
  },
];

export default function OnboardingPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const [step, setStep] = useState(0);

  const [primaryGoal, setPrimaryGoal] = useState("");
  const [employmentStatus, setEmploymentStatus] = useState("");
  const [industry, setIndustry] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [aiExperience, setAiExperience] = useState("");
  const [currentTools, setCurrentTools] = useState<string[]>([]);
  const [biggestPainPoint, setBiggestPainPoint] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [contactEmail, setContactEmail] = useState(user?.email || "");
  const [emailFrequency, setEmailFrequency] = useState("daily");

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/onboarding", {
        contactEmail: contactEmail || null,
        primaryGoal: primaryGoal || null,
        employmentStatus: employmentStatus || null,
        industry: industry || null,
        jobTitle: jobTitle || null,
        aiExperienceLevel: aiExperience || null,
        interests: interests.length > 0 ? interests : null,
        teamSize: teamSize || null,
        currentTools: currentTools.length > 0 ? currentTools : null,
        biggestPainPoint: biggestPainPoint || null,
        emailFrequency,
        onboardingCompleted: "true",
      });
      return await res.json();
    },
    onSuccess: (savedProfile) => {
      queryClient.setQueryData(["/api/profile"], savedProfile);
      queryClient.invalidateQueries({ queryKey: ["/api/tools/recommended"] });
      toast({ title: "You're all set!", description: "Your personalized experience is ready." });
      navigate("/dashboard");
    },
    onError: () => {
      toast({ title: "Error", description: "Something went wrong. Please try again.", variant: "destructive" });
    },
  });

  const toggleInterest = (value: string) => {
    setInterests((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  const toggleTool = (value: string) => {
    setCurrentTools((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleNext = () => {
    if (step < TOTAL_STEPS - 1) setStep(step + 1);
    else saveMutation.mutate();
  };

  const handleSkip = () => {
    saveMutation.mutate();
  };

  const canProceed = () => {
    if (step === 0) return !!primaryGoal;
    if (step === 1) return !!employmentStatus;
    if (step === 2) return !!aiExperience;
    if (step === 6) return isValidEmail(contactEmail);
    return true;
  };

  const progress = ((step + 1) / TOTAL_STEPS) * 100;
  const StepIcon = steps[step].icon;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <SEOHead title="Set Up Your Profile — DailySignal.app" description="Personalize your DailySignal.app experience. Tell us about your goals, industry, and AI experience to get tailored recommendations." canonicalPath="/onboarding" />
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold" data-testid="text-onboarding-title">
            {user?.firstName ? `Welcome, ${user.firstName}!` : "Let's personalize your experience"}
          </h1>
          <p className="text-sm text-muted-foreground">Step {step + 1} of {TOTAL_STEPS}</p>
        </div>

        <Progress value={progress} className="h-1.5" data-testid="progress-onboarding" />

        <Card className="p-6 space-y-6">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
              <StepIcon className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">{steps[step].title}</h2>
              <p className="text-sm text-muted-foreground mt-0.5">{steps[step].subtitle}</p>
            </div>
          </div>

          {step === 0 && (
            <RadioGroup value={primaryGoal} onValueChange={setPrimaryGoal} className="space-y-3">
              {[
                {
                  value: "job_effectiveness",
                  label: "Be more effective at my job",
                  desc: "Get AI tool recommendations that boost your productivity and career",
                },
                {
                  value: "business_growth",
                  label: "Grow my business with AI",
                  desc: "Discover AI tools that can automate, scale, and optimize your business",
                },
                {
                  value: "learn_ai",
                  label: "Learn what's hot in AI",
                  desc: "Stay on top of the latest AI tools, trends, and how to use them",
                },
                {
                  value: "explore_career",
                  label: "Explore AI for a career change",
                  desc: "Understand the AI landscape to find new opportunities",
                },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-start gap-3 p-4 rounded-md border cursor-pointer transition-colors ${primaryGoal === opt.value ? "border-primary bg-primary/5" : ""}`}
                  data-testid={`radio-goal-${opt.value}`}
                >
                  <RadioGroupItem value={opt.value} className="mt-0.5" />
                  <div>
                    <p className="font-medium">{opt.label}</p>
                    <p className="text-sm text-muted-foreground">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </RadioGroup>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <RadioGroup value={employmentStatus} onValueChange={setEmploymentStatus} className="space-y-3">
                {[
                  { value: "employed", label: "I work for a company", desc: "Full-time, part-time, or contract" },
                  { value: "freelancer", label: "I'm a freelancer / consultant", desc: "Independent professional" },
                  { value: "business_owner", label: "I run my own business", desc: "Founder, owner, or entrepreneur" },
                  { value: "student", label: "I'm a student", desc: "Currently studying or in training" },
                  { value: "exploring", label: "I'm between roles", desc: "Looking for opportunities or transitioning" },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-start gap-3 p-4 rounded-md border cursor-pointer transition-colors ${employmentStatus === opt.value ? "border-primary bg-primary/5" : ""}`}
                    data-testid={`radio-status-${opt.value}`}
                  >
                    <RadioGroupItem value={opt.value} className="mt-0.5" />
                    <div>
                      <p className="font-medium">{opt.label}</p>
                      <p className="text-sm text-muted-foreground">{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </RadioGroup>

              {(employmentStatus === "employed" || employmentStatus === "freelancer" || employmentStatus === "business_owner") && (
                <div className="space-y-4 pt-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Industry</label>
                    <Select value={industry} onValueChange={setIndustry}>
                      <SelectTrigger data-testid="select-industry">
                        <SelectValue placeholder="Select your industry" />
                      </SelectTrigger>
                      <SelectContent>
                        {industries.map((ind) => (
                          <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Job title (optional)</label>
                    <Input
                      placeholder="e.g. Marketing Manager, Software Engineer..."
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      data-testid="input-job-title"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <RadioGroup value={aiExperience} onValueChange={setAiExperience} className="space-y-3">
                {[
                  {
                    value: "beginner",
                    label: "Just getting started",
                    desc: "I've heard about AI tools but haven't used many yet",
                  },
                  {
                    value: "intermediate",
                    label: "I use a few AI tools",
                    desc: "I'm comfortable with ChatGPT, Canva AI, or similar tools",
                  },
                  {
                    value: "advanced",
                    label: "I'm an AI power user",
                    desc: "I use multiple AI tools daily and love exploring new ones",
                  },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-start gap-3 p-4 rounded-md border cursor-pointer transition-colors ${aiExperience === opt.value ? "border-primary bg-primary/5" : ""}`}
                    data-testid={`radio-experience-${opt.value}`}
                  >
                    <RadioGroupItem value={opt.value} className="mt-0.5" />
                    <div>
                      <p className="font-medium">{opt.label}</p>
                      <p className="text-sm text-muted-foreground">{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </RadioGroup>

              {(aiExperience === "intermediate" || aiExperience === "advanced") && (
                <div className="space-y-3 pt-1">
                  <p className="text-sm font-medium">Which tools do you already use?</p>
                  <p className="text-xs text-muted-foreground">We'll recommend complementary tools instead of ones you already have.</p>
                  <div className="flex flex-wrap gap-2">
                    {popularToolOptions.map((opt) => {
                      const isSelected = currentTools.includes(opt.value);
                      return (
                        <Badge
                          key={opt.value}
                          variant={isSelected ? "default" : "outline"}
                          className={`cursor-pointer px-3 py-2 text-sm toggle-elevate ${isSelected ? "toggle-elevated" : ""}`}
                          onClick={() => toggleTool(opt.value)}
                          data-testid={`badge-tool-${opt.value}`}
                        >
                          {opt.label}
                        </Badge>
                      );
                    })}
                  </div>
                  {currentTools.length > 0 && (
                    <p className="text-xs text-muted-foreground">{currentTools.length} selected</p>
                  )}
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <RadioGroup value={biggestPainPoint} onValueChange={setBiggestPainPoint} className="space-y-3">
              {painPointOptions.map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-start gap-3 p-4 rounded-md border cursor-pointer transition-colors ${biggestPainPoint === opt.value ? "border-primary bg-primary/5" : ""}`}
                  data-testid={`radio-pain-${opt.value}`}
                >
                  <RadioGroupItem value={opt.value} className="mt-0.5" />
                  <div>
                    <p className="font-medium">{opt.label}</p>
                    <p className="text-sm text-muted-foreground">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </RadioGroup>
          )}

          {step === 4 && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">Select all that apply:</p>
              <div className="flex flex-wrap gap-2">
                {interestOptions.map((opt) => {
                  const isSelected = interests.includes(opt.value);
                  return (
                    <Badge
                      key={opt.value}
                      variant={isSelected ? "default" : "outline"}
                      className={`cursor-pointer px-3 py-2 text-sm toggle-elevate ${isSelected ? "toggle-elevated" : ""}`}
                      onClick={() => toggleInterest(opt.value)}
                      data-testid={`badge-interest-${opt.value}`}
                    >
                      {opt.label}
                    </Badge>
                  );
                })}
              </div>
              {interests.length > 0 && (
                <p className="text-xs text-muted-foreground pt-1">
                  {interests.length} selected
                </p>
              )}
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5">
              <div className="space-y-3">
                <p className="text-sm font-medium">How big is your team?</p>
                <RadioGroup value={teamSize} onValueChange={setTeamSize} className="space-y-3">
                  {[
                    { value: "solo", label: "Just me", desc: "I work independently" },
                    { value: "small", label: "2 – 10 people", desc: "Small team or startup" },
                    { value: "medium", label: "11 – 50 people", desc: "Growing team or department" },
                    { value: "large", label: "50+ people", desc: "Large organization or enterprise" },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className={`flex items-start gap-3 p-4 rounded-md border cursor-pointer transition-colors ${teamSize === opt.value ? "border-primary bg-primary/5" : ""}`}
                      data-testid={`radio-team-${opt.value}`}
                    >
                      <RadioGroupItem value={opt.value} className="mt-0.5" />
                      <div>
                        <p className="font-medium">{opt.label}</p>
                        <p className="text-sm text-muted-foreground">{opt.desc}</p>
                      </div>
                    </label>
                  ))}
                </RadioGroup>
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium">Your email address</label>
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  data-testid="input-contact-email"
                />
                <p className="text-xs text-muted-foreground">
                  We'll send your personalized AI tips and recommendations here.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">How often would you like updates?</label>
                <RadioGroup value={emailFrequency} onValueChange={setEmailFrequency} className="space-y-3">
                  {[
                    { value: "daily", label: "Daily", desc: "Fresh AI tips and tool recommendations every morning" },
                    { value: "weekly", label: "Weekly", desc: "A curated weekly digest of the best tools and trends" },
                    { value: "important_only", label: "Only the big stuff", desc: "Only hear about game-changing tools and major AI news" },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className={`flex items-start gap-3 p-4 rounded-md border cursor-pointer transition-colors ${emailFrequency === opt.value ? "border-primary bg-primary/5" : ""}`}
                      data-testid={`radio-frequency-${opt.value}`}
                    >
                      <RadioGroupItem value={opt.value} className="mt-0.5" />
                      <div>
                        <p className="font-medium">{opt.label}</p>
                        <p className="text-sm text-muted-foreground">{opt.desc}</p>
                      </div>
                    </label>
                  ))}
                </RadioGroup>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-2">
            <Button
              variant="ghost"
              onClick={() => step > 0 ? setStep(step - 1) : null}
              disabled={step === 0}
              data-testid="button-prev-step"
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
            </Button>
            <div className="flex items-center gap-2">
              {step < TOTAL_STEPS - 1 && (
                <Button variant="ghost" onClick={handleSkip} data-testid="button-skip">
                  Skip for now
                </Button>
              )}
              <Button
                onClick={handleNext}
                disabled={saveMutation.isPending || !canProceed()}
                data-testid="button-next-step"
              >
                {step === TOTAL_STEPS - 1 ? (
                  <>
                    <Check className="w-4 h-4 mr-1.5" />
                    {saveMutation.isPending ? "Setting up..." : "Get Started"}
                  </>
                ) : (
                  <>
                    Next <ArrowRight className="w-4 h-4 ml-1.5" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
