import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Loader2, Mail } from "lucide-react";
import { SEOHead } from "@/components/seo-head";

export default function UnsubscribePage() {
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState(""); 

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const uid = params.get("uid");
    const token = params.get("token");
    if (!uid || !token) {
      setStatus("error");
      setMessage("Invalid unsubscribe link.");
      return;
    }

    fetch(`/api/unsubscribe?uid=${encodeURIComponent(uid)}&token=${encodeURIComponent(token)}`)
      .then(async (res) => {
        const data = await res.json();
        if (res.ok) {
          setStatus("success");
          setMessage(data.message);
        } else {
          setStatus("error");
          setMessage(data.message || "Something went wrong.");
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage("Failed to process your request. Please try again.");
      });
  }, []);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <SEOHead title="Unsubscribe — DailySignal.app" description="Manage your email subscription preferences for DailySignal.app." canonicalPath="/unsubscribe" />
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <a href="/" className="inline-flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/></svg>
            </div>
            <span className="font-bold text-lg">DailySignal.app</span>
          </a>
        </div>

        <Card>
          <CardContent className="pt-6 text-center">
            {status === "loading" && (
              <div className="py-8" data-testid="status-loading">
                <Loader2 className="w-10 h-10 animate-spin text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Processing your request...</p>
              </div>
            )}

            {status === "success" && (
              <div className="py-8" data-testid="status-success">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h2 className="text-xl font-semibold mb-2">Unsubscribed</h2>
                <p className="text-muted-foreground mb-6" data-testid="text-message">{message}</p>
                <p className="text-sm text-muted-foreground mb-4">
                  You can re-enable email notifications anytime from your profile settings.
                </p>
                <div className="flex flex-col gap-2">
                  <Button asChild>
                    <a href="/profile" data-testid="link-profile">
                      <Mail className="w-4 h-4 mr-2" />
                      Manage Email Preferences
                    </a>
                  </Button>
                  <Button variant="outline" asChild>
                    <a href="/" data-testid="link-home">Back to DailySignal</a>
                  </Button>
                </div>
              </div>
            )}

            {status === "error" && (
              <div className="py-8" data-testid="status-error">
                <XCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
                <h2 className="text-xl font-semibold mb-2">Something Went Wrong</h2>
                <p className="text-muted-foreground mb-6" data-testid="text-error">{message}</p>
                <Button variant="outline" asChild>
                  <a href="/" data-testid="link-home-error">Back to DailySignal</a>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
