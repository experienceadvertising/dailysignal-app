import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Smartphone, X, Share, Plus, MoreVertical } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function getDeviceType(): "ios" | "android" | "desktop" | "unknown" {
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua)) return "ios";
  if (/Android/.test(ua)) return "android";
  if (/Windows|Macintosh|Linux/.test(ua) && !/Mobile/.test(ua)) return "desktop";
  return "unknown";
}

function isStandalone(): boolean {
  if (window.matchMedia("(display-mode: standalone)").matches) return true;
  if ((navigator as any).standalone) return true;
  return false;
}

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [deviceType, setDeviceType] = useState<"ios" | "android" | "desktop" | "unknown">("unknown");

  useEffect(() => {
    if (isStandalone()) return;

    const dismissed = localStorage.getItem("ds-install-dismissed");
    if (dismissed) {
      const dismissedAt = parseInt(dismissed, 10);
      if (Date.now() - dismissedAt < 7 * 24 * 60 * 60 * 1000) return;
    }

    setDeviceType(getDeviceType());

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowPrompt(true);
    };

    window.addEventListener("beforeinstallprompt", handler);

    const timeout = setTimeout(() => {
      if (!deferredPrompt && !isStandalone()) {
        const device = getDeviceType();
        if (device === "ios" || device === "android") {
          setShowPrompt(true);
        }
      }
    }, 3000);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      clearTimeout(timeout);
    };
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setShowPrompt(false);
      }
      setDeferredPrompt(null);
    } else {
      setShowInstructions(true);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    setShowInstructions(false);
    localStorage.setItem("ds-install-dismissed", Date.now().toString());
  };

  if (!showPrompt) return null;

  if (showInstructions) {
    return (
      <Card className="p-4 border-primary/20 bg-primary/5" data-testid="install-instructions">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Smartphone className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-sm">Add to Home Screen</h3>
            </div>
            {deviceType === "ios" ? (
              <div className="text-sm text-muted-foreground space-y-2">
                <p className="font-medium text-foreground">To install on iPhone/iPad:</p>
                <ol className="list-decimal list-inside space-y-1.5">
                  <li className="flex items-start gap-1.5">
                    <span className="flex-shrink-0 font-medium">1.</span>
                    <span>Tap the <Share className="w-4 h-4 inline-block mx-0.5 -mt-0.5" /> Share button at the bottom of Safari</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="flex-shrink-0 font-medium">2.</span>
                    <span>Scroll down and tap <span className="font-medium">"Add to Home Screen"</span></span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="flex-shrink-0 font-medium">3.</span>
                    <span>Tap <span className="font-medium">"Add"</span> in the top right</span>
                  </li>
                </ol>
              </div>
            ) : deviceType === "android" ? (
              <div className="text-sm text-muted-foreground space-y-2">
                <p className="font-medium text-foreground">To install on Android:</p>
                <ol className="list-decimal list-inside space-y-1.5">
                  <li className="flex items-start gap-1.5">
                    <span className="flex-shrink-0 font-medium">1.</span>
                    <span>Tap the <MoreVertical className="w-4 h-4 inline-block mx-0.5 -mt-0.5" /> menu button in Chrome</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="flex-shrink-0 font-medium">2.</span>
                    <span>Tap <span className="font-medium">"Add to Home screen"</span></span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="flex-shrink-0 font-medium">3.</span>
                    <span>Tap <span className="font-medium">"Add"</span> to confirm</span>
                  </li>
                </ol>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground space-y-2">
                <p className="font-medium text-foreground">To install on your computer:</p>
                <ol className="list-decimal list-inside space-y-1.5">
                  <li className="flex items-start gap-1.5">
                    <span className="flex-shrink-0 font-medium">1.</span>
                    <span>Look for the <Plus className="w-4 h-4 inline-block mx-0.5 -mt-0.5" /> install icon in the address bar</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="flex-shrink-0 font-medium">2.</span>
                    <span>Click <span className="font-medium">"Install"</span> to add it to your device</span>
                  </li>
                </ol>
              </div>
            )}
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={handleDismiss}
            data-testid="button-dismiss-instructions"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-4 border-primary/20 bg-primary/5" data-testid="install-prompt">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Smartphone className="w-5 h-5 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm" data-testid="text-install-title">Get DailySignal on your device</p>
            <p className="text-xs text-muted-foreground">Add to your home screen for quick access to AI tips & tools</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={handleInstall}
            data-testid="button-install-app"
          >
            {deferredPrompt ? "Install" : "How to Install"}
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={handleDismiss}
            aria-label="Dismiss install prompt"
            data-testid="button-dismiss-install"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
