import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import AppLayout from "@/components/app-layout";
import LandingPage from "@/pages/landing";
import DashboardPage from "@/pages/dashboard";
import ToolsDirectoryPage from "@/pages/tools-directory";
import ToolDetailPage from "@/pages/tool-detail";
import OnboardingPage from "@/pages/onboarding";
import ProfilePage from "@/pages/profile";
import NewslettersPage from "@/pages/newsletters";
import AINewsPage from "@/pages/ai-news";
import CategoryPage from "@/pages/category";
import AuthPage from "@/pages/auth";
import AdminPage from "@/pages/admin";
import LearningPage from "@/pages/learning";
import PromptLibraryPage from "@/pages/prompt-library";
import UnsubscribePage from "@/pages/unsubscribe";
import ArticlesPage from "@/pages/articles";
import AboutPage from "@/pages/about";
import ContactPage from "@/pages/contact";
import PrivacyPage from "@/pages/privacy";
import CoursesPage from "@/pages/courses";
import NotFound from "@/pages/not-found";
import { ErrorBoundary } from "@/components/error-boundary";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "wouter";

function ProtectedRoute({ component: Component }: { component: () => JSX.Element }) {
  const { user, isLoading } = useAuth();
  const [, navigate] = useLocation();
  const { data: profile, isLoading: profileLoading } = useQuery<any>({
    queryKey: ["/api/profile"],
    enabled: !!user,
  });

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/auth");
    }
  }, [isLoading, user, navigate]);

  useEffect(() => {
    if (user && !profileLoading && (!profile || profile.onboardingCompleted !== "true")) {
      navigate("/onboarding");
    }
  }, [user, profile, profileLoading, navigate]);

  if (isLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;
  if (!profile || profile.onboardingCompleted !== "true") return null;

  return (
    <AppLayout>
      <Component />
    </AppLayout>
  );
}

function PublicToolsLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (user) {
    return <AppLayout>{children}</AppLayout>;
  }
  return (
    <div className="min-h-screen bg-background">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[100] focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2 focus:rounded-md" data-testid="link-skip-nav">
        Skip to main content
      </a>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <a href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/></svg>
            </div>
            <span className="font-bold text-lg hidden sm:block">DailySignal.app</span>
          </a>
          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-1">
              <a href="/tools" className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 min-h-9 px-3 py-2 hover:bg-accent hover:text-accent-foreground" data-testid="link-nav-tools">Tools</a>
              <a href="/prompts" className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 min-h-9 px-3 py-2 hover:bg-accent hover:text-accent-foreground" data-testid="link-nav-prompts">Prompts</a>
              <a href="/articles" className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 min-h-9 px-3 py-2 hover:bg-accent hover:text-accent-foreground" data-testid="link-nav-articles">Articles</a>
              <a href="/courses" className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 min-h-9 px-3 py-2 hover:bg-accent hover:text-accent-foreground" data-testid="link-nav-courses">Courses</a>
            </div>
            <a href="/auth">
              <button className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background min-h-9 px-4 py-2 hover-elevate" data-testid="button-login">
                Log In
              </button>
            </a>
            <a href="/auth?mode=register">
              <button className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-primary text-primary-foreground min-h-9 px-4 py-2" data-testid="button-signup-free">
                Sign Up Free
              </button>
            </a>
          </div>
        </div>
      </nav>
      <main id="main-content" className="pt-16">
        <div className="max-w-6xl mx-auto px-4 py-6 md:py-8">
          {children}
        </div>
      </main>
      <footer className="border-t bg-muted/30 py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} DailySignal.app</p>
            <div className="flex items-center gap-4">
              <a href="/about" className="hover:text-foreground transition-colors" data-testid="link-footer-about">About</a>
              <a href="/contact" className="hover:text-foreground transition-colors" data-testid="link-footer-contact">Contact</a>
              <a href="/privacy" className="hover:text-foreground transition-colors" data-testid="link-footer-privacy">Privacy Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function HomePage() {
  const { user, isLoading } = useAuth();
  const [, navigate] = useLocation();
  const { data: profile, isLoading: profileLoading } = useQuery<any>({
    queryKey: ["/api/profile"],
    enabled: !!user,
  });

  useEffect(() => {
    if (user && !profileLoading && (!profile || profile.onboardingCompleted !== "true")) {
      navigate("/onboarding");
    }
  }, [user, profile, profileLoading, navigate]);

  if (isLoading || (user && profileLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (user) {
    if (!profile || profile.onboardingCompleted !== "true") return null;
    return (
      <AppLayout>
        <DashboardPage />
      </AppLayout>
    );
  }

  return <LandingPage />;
}

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  return null;
}

function AppRouter() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/onboarding" component={OnboardingPage} />
      <Route path="/tools/category/:category">
        <PublicToolsLayout><CategoryPage /></PublicToolsLayout>
      </Route>
      <Route path="/tools/:slug">
        <PublicToolsLayout><ToolDetailPage /></PublicToolsLayout>
      </Route>
      <Route path="/tools">
        <PublicToolsLayout><ToolsDirectoryPage /></PublicToolsLayout>
      </Route>
      <Route path="/dashboard">
        <ProtectedRoute component={DashboardPage} />
      </Route>
      <Route path="/profile">
        <ProtectedRoute component={ProfilePage} />
      </Route>
      <Route path="/news">
        <ProtectedRoute component={AINewsPage} />
      </Route>
      <Route path="/newsletters">
        <ProtectedRoute component={NewslettersPage} />
      </Route>
      <Route path="/prompts/:slug">
        <PublicToolsLayout><PromptLibraryPage /></PublicToolsLayout>
      </Route>
      <Route path="/prompts">
        <PublicToolsLayout><PromptLibraryPage /></PublicToolsLayout>
      </Route>
      <Route path="/learning/:courseSlug/:lessonSlug">
        <ProtectedRoute component={LearningPage} />
      </Route>
      <Route path="/learning/:courseSlug">
        <ProtectedRoute component={LearningPage} />
      </Route>
      <Route path="/learning">
        <ProtectedRoute component={LearningPage} />
      </Route>
      <Route path="/admin">
        <ProtectedRoute component={AdminPage} />
      </Route>
      <Route path="/articles/:slug">
        <PublicToolsLayout><ArticlesPage /></PublicToolsLayout>
      </Route>
      <Route path="/articles">
        <PublicToolsLayout><ArticlesPage /></PublicToolsLayout>
      </Route>
      <Route path="/about">
        <PublicToolsLayout><AboutPage /></PublicToolsLayout>
      </Route>
      <Route path="/contact">
        <PublicToolsLayout><ContactPage /></PublicToolsLayout>
      </Route>
      <Route path="/privacy">
        <PublicToolsLayout><PrivacyPage /></PublicToolsLayout>
      </Route>
      <Route path="/courses">
        <PublicToolsLayout><CoursesPage /></PublicToolsLayout>
      </Route>
      <Route path="/unsubscribe" component={UnsubscribePage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ScrollToTop />
          <Toaster />
          <AppRouter />
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
