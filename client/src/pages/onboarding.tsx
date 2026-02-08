import { useState } from "react";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, ArrowLeft, ArrowRight, Check } from "lucide-react";

const industries = [
  "Marketing", "Sales", "Development", "Design", "Product",
  "HR", "Finance", "Healthcare", "Education", "Other"
];

const steps = [
  { title: "What industry are you in?", subtitle: "This helps us recommend the most relevant tools." },
  { title: "What's your job title?", subtitle: "We'll personalize your experience based on your role." },
  { title: "Your AI experience level?", subtitle: "We'll match tools to your comfort level." },
  { title: "How often do you want updates?", subtitle: "Choose your preferred newsletter frequency." },
];

export default function OnboardingPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [industry, setIndustry] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [aiExperience, setAiExperience] = useState("");
  const [emailFrequency, setEmailFrequency] = useState("daily");

  const saveMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/onboarding", {
        industry: industry || null,
        jobTitle: jobTitle || null,
        aiExperienceLevel: aiExperience || null,
        emailFrequency,
      });
    },
    onSuccess: () => {
      toast({ title: "Profile saved!", description: "Your preferences have been saved." });
      navigate("/dashboard");
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save profile. Please try again.", variant: "destructive" });
    },
  });

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else saveMutation.mutate();
  };

  const handleSkip = () => {
    saveMutation.mutate();
  };

  const progress = ((step + 1) / 4) * 100;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold">Set up your profile</h1>
          <p className="text-sm text-muted-foreground">Step {step + 1} of 4</p>
        </div>

        <Progress value={progress} className="h-1.5" data-testid="progress-onboarding" />

        <Card className="p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold">{steps[step].title}</h2>
            <p className="text-sm text-muted-foreground mt-1">{steps[step].subtitle}</p>
          </div>

          {step === 0 && (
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
          )}

          {step === 1 && (
            <Input
              placeholder="e.g. Marketing Manager, Software Engineer..."
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              data-testid="input-job-title"
            />
          )}

          {step === 2 && (
            <RadioGroup value={aiExperience} onValueChange={setAiExperience} className="space-y-3">
              {[
                { value: "beginner", label: "Beginner", desc: "I'm just getting started with AI tools" },
                { value: "intermediate", label: "Intermediate", desc: "I use a few AI tools regularly" },
                { value: "advanced", label: "Advanced", desc: "I'm an AI power user" },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-start gap-3 p-4 rounded-md border cursor-pointer transition-colors ${aiExperience === opt.value ? "border-primary bg-primary/5" : "hover-elevate"}`}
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
          )}

          {step === 3 && (
            <RadioGroup value={emailFrequency} onValueChange={setEmailFrequency} className="space-y-3">
              {[
                { value: "daily", label: "Daily", desc: "Get fresh AI tool recommendations every morning" },
                { value: "weekly", label: "Weekly", desc: "A curated weekly digest of the best tools" },
                { value: "important_only", label: "Important Only", desc: "Only hear about game-changing tools" },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-start gap-3 p-4 rounded-md border cursor-pointer transition-colors ${emailFrequency === opt.value ? "border-primary bg-primary/5" : "hover-elevate"}`}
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
              <Button variant="ghost" onClick={handleSkip} data-testid="button-skip">
                Skip for now
              </Button>
              <Button onClick={handleNext} disabled={saveMutation.isPending} data-testid="button-next-step">
                {step === 3 ? (
                  <>
                    <Check className="w-4 h-4 mr-1.5" />
                    {saveMutation.isPending ? "Saving..." : "Complete"}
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
