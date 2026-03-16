import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { SEOHead } from "@/components/seo-head";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50">
      <SEOHead title="Page Not Found — DailySignal.app" description="The page you're looking for doesn't exist. Browse AI courses, prompts, tools, and news on DailySignal.app." />
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-2">
            <AlertCircle className="h-8 w-8 text-red-500" />
            <h1 className="text-2xl font-bold text-gray-900">404 Page Not Found</h1>
          </div>

          <p className="mt-4 text-sm text-gray-600">
            The page you're looking for doesn't exist or may have been moved.
          </p>
          <a href="/dashboard" className="inline-block mt-4 text-sm text-primary font-medium hover:underline">
            Return to Dashboard
          </a>
        </CardContent>
      </Card>
    </div>
  );
}
