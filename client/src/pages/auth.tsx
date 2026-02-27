import { useState } from "react";
import { useLocation } from "wouter";
import { SEOHead } from "@/components/seo-head";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Mail, ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";

type AuthMode = "choose" | "login" | "register";

export default function AuthPage() {
  const initialMode = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("mode") === "register" ? "register" as AuthMode : "choose" as AuthMode;
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-background to-purple-50 dark:from-indigo-950/20 dark:via-background dark:to-purple-950/20 flex items-center justify-center p-4">
      <SEOHead title="Sign Up or Log In — DailySignal.app" description="Create your free account to access AI courses with certificates, 50+ prompt templates, 1,400+ curated AI tools, personalized recommendations, and daily AI tips." keywords="DailySignal login, DailySignal sign up, AI platform login, free AI account" ogImage="/images/og-auth.png" canonicalPath="/auth" />
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <button onClick={() => navigate("/")} className="inline-flex items-center gap-2 mx-auto" data-testid="link-auth-logo">
            <div className="w-10 h-10 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl">DailySignal.app</span>
          </button>
          <p className="text-sm text-muted-foreground">AI tips, strategies, and tools for productivity</p>
        </div>

        {mode === "choose" && <ChooseMethod onSelect={setMode} />}
        {mode === "login" && <EmailLoginForm onBack={() => setMode("choose")} onSwitchToRegister={() => setMode("register")} />}
        {mode === "register" && <EmailRegisterForm onBack={() => setMode("choose")} onSwitchToLogin={() => setMode("login")} />}
      </div>
    </div>
  );
}

function ChooseMethod({ onSelect }: { onSelect: (mode: AuthMode) => void }) {
  return (
    <Card className="p-6 space-y-4">
      <h2 className="text-xl font-semibold text-center">Welcome</h2>
      <p className="text-sm text-muted-foreground text-center">Choose how you'd like to sign in</p>

      <div className="space-y-3 pt-2">
        <a href="/api/login" className="block">
          <Button className="w-full gap-2" size="lg" data-testid="button-login-replit">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M2 6a4 4 0 0 1 4-4h4.5a1.5 1.5 0 0 1 0 3H6a1 1 0 0 0-1 1v4.5a1.5 1.5 0 0 1-3 0V6Zm0 12a4 4 0 0 0 4 4h4.5a1.5 1.5 0 0 0 0-3H6a1 1 0 0 1-1-1v-4.5a1.5 1.5 0 0 0-3 0V18ZM22 6a4 4 0 0 0-4-4h-4.5a1.5 1.5 0 0 0 0 3H18a1 1 0 0 1 1 1v4.5a1.5 1.5 0 0 0 3 0V6Zm0 12a4 4 0 0 1-4 4h-4.5a1.5 1.5 0 0 1 0-3H18a1 1 0 0 0 1-1v-4.5a1.5 1.5 0 0 1 3 0V18Z"/></svg>
            Continue with Replit
          </Button>
        </a>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">or</span>
          </div>
        </div>

        <Button variant="outline" className="w-full gap-2" size="lg" onClick={() => onSelect("login")} data-testid="button-login-email">
          <Mail className="w-4 h-4" />
          Continue with Email
        </Button>
      </div>

      <p className="text-xs text-center text-muted-foreground pt-2">
        Don't have an account?{" "}
        <button onClick={() => onSelect("register")} className="text-primary font-medium hover:underline" data-testid="link-switch-register">
          Sign up
        </button>
      </p>
    </Card>
  );
}

function EmailLoginForm({ onBack, onSwitchToRegister }: { onBack: () => void; onSwitchToRegister: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();

  const loginMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Login failed");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      window.location.href = "/";
    },
    onError: (error: Error) => {
      toast({ title: "Login failed", description: error.message, variant: "destructive" });
    },
  });

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back-login">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <h2 className="text-xl font-semibold">Log in with email</h2>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); loginMutation.mutate(); }} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="login-email">Email</Label>
          <Input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            data-testid="input-login-email"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="login-password">Password</Label>
          <div className="relative">
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              required
              data-testid="input-login-password"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-0 top-0"
              onClick={() => setShowPassword(!showPassword)}
              data-testid="button-toggle-password"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
          </div>
        </div>
        <Button type="submit" className="w-full" size="lg" disabled={loginMutation.isPending} data-testid="button-submit-login">
          {loginMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          Log In
        </Button>
      </form>

      <p className="text-xs text-center text-muted-foreground">
        Don't have an account?{" "}
        <button onClick={onSwitchToRegister} className="text-primary font-medium hover:underline" data-testid="link-switch-register-from-login">
          Sign up
        </button>
      </p>
    </Card>
  );
}

function EmailRegisterForm({ onBack, onSwitchToLogin }: { onBack: () => void; onSwitchToLogin: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();

  const registerMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password, firstName, lastName }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Registration failed");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      window.location.href = "/";
    },
    onError: (error: Error) => {
      toast({ title: "Registration failed", description: error.message, variant: "destructive" });
    },
  });

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back-register">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <h2 className="text-xl font-semibold">Create your account</h2>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); registerMutation.mutate(); }} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="register-first-name">First name</Label>
            <Input
              id="register-first-name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Jane"
              required
              data-testid="input-register-first-name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="register-last-name">Last name</Label>
            <Input
              id="register-last-name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Doe"
              data-testid="input-register-last-name"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-email">Email</Label>
          <Input
            id="register-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            data-testid="input-register-email"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-password">Password</Label>
          <div className="relative">
            <Input
              id="register-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              required
              minLength={8}
              data-testid="input-register-password"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-0 top-0"
              onClick={() => setShowPassword(!showPassword)}
              data-testid="button-toggle-password-register"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
          </div>
        </div>
        <Button type="submit" className="w-full" size="lg" disabled={registerMutation.isPending} data-testid="button-submit-register">
          {registerMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          Create Account
        </Button>
      </form>

      <p className="text-xs text-center text-muted-foreground">
        Already have an account?{" "}
        <button onClick={onSwitchToLogin} className="text-primary font-medium hover:underline" data-testid="link-switch-login-from-register">
          Log in
        </button>
      </p>
    </Card>
  );
}
