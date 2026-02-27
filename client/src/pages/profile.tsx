import { useAuth } from "@/hooks/use-auth";
import { SEOHead } from "@/components/seo-head";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ToolCard } from "@/components/tool-card";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Tool, UserProfile } from "@shared/schema";
import { Switch } from "@/components/ui/switch";
import { Save, LogOut, Bookmark, Settings, User as UserIcon, Bell, Mail, Send } from "lucide-react";
import { useState, useEffect, useCallback } from "react";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

const industries = [
  "Marketing", "Sales", "Development", "Design", "Product",
  "HR", "Finance", "Healthcare", "Education", "Other"
];

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile | null>({
    queryKey: ["/api/profile"],
  });

  const { data: bookmarkedTools, isLoading: bookmarksLoading } = useQuery<Tool[]>({
    queryKey: ["/api/bookmarks/tools"],
  });

  const { data: bookmarkedIds } = useQuery<string[]>({
    queryKey: ["/api/bookmarks"],
  });

  const [contactEmail, setContactEmail] = useState("");
  const [industry, setIndustry] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [aiExperience, setAiExperience] = useState("");
  const [emailFrequency, setEmailFrequency] = useState("daily");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);

  useEffect(() => {
    if (profile) {
      setContactEmail(profile.contactEmail || user?.email || "");
      setIndustry(profile.industry || "");
      setJobTitle(profile.jobTitle || "");
      setAiExperience(profile.aiExperienceLevel || "");
      setEmailFrequency(profile.emailFrequency || "daily");
      setEmailNotifications(profile.emailNotifications !== "disabled");
      setPushNotifications(profile.pushNotifications === "enabled");
    }
  }, [profile]);

  const updateMutation = useMutation({
    mutationFn: async (overrides?: Partial<{ emailNotifications: string; pushNotifications: string }>) => {
      await apiRequest("PATCH", "/api/profile", {
        contactEmail: contactEmail || null,
        industry: industry || null,
        jobTitle: jobTitle || null,
        aiExperienceLevel: aiExperience || null,
        emailFrequency,
        emailNotifications: overrides?.emailNotifications ?? (emailNotifications ? "enabled" : "disabled"),
        pushNotifications: overrides?.pushNotifications ?? (pushNotifications ? "enabled" : "disabled"),
      });
    },
    onSuccess: () => {
      toast({ title: "Profile updated", description: "Your preferences have been saved." });
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tools/recommended"] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update profile.", variant: "destructive" });
    },
  });

  const initials = user
    ? `${(user.firstName?.[0] || "").toUpperCase()}${(user.lastName?.[0] || "").toUpperCase()}` || user.email?.[0]?.toUpperCase() || "U"
    : "U";

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <SEOHead title="Your Profile — DailySignal.app" description="Manage your DailySignal.app profile, notification preferences, and bookmarked AI tools." ogImage="/images/og-profile.png" canonicalPath="/profile" />
      <h1 className="text-3xl font-bold">Profile</h1>

      <Card className="p-6">
        <div className="flex items-center gap-4 mb-6">
          <Avatar className="w-16 h-16">
            <AvatarImage src={user?.profileImageUrl || undefined} alt={user?.firstName || ""} />
            <AvatarFallback className="text-lg font-semibold bg-primary/10 text-primary">{initials}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-xl font-semibold" data-testid="text-profile-name">
              {user?.firstName} {user?.lastName}
            </h2>
            <p className="text-sm text-muted-foreground" data-testid="text-profile-email">{user?.email}</p>
          </div>
        </div>
      </Card>

      <Card className="p-6 space-y-6">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold">Preferences</h2>
        </div>

        {profileLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : (
          <div className="space-y-5">
            <div className="space-y-2">
              <Label>Email for updates</Label>
              <Input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="your@email.com"
                data-testid="input-profile-email"
              />
              <p className="text-xs text-muted-foreground">We'll send your AI tips and recommendations to this address.</p>
            </div>

            <div className="space-y-2">
              <Label>Industry</Label>
              <Select value={industry} onValueChange={setIndustry}>
                <SelectTrigger data-testid="select-profile-industry">
                  <SelectValue placeholder="Select industry" />
                </SelectTrigger>
                <SelectContent>
                  {industries.map((ind) => (
                    <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Job Title</Label>
              <Input
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Marketing Manager"
                data-testid="input-profile-job-title"
              />
            </div>

            <div className="space-y-2">
              <Label>AI Experience Level</Label>
              <RadioGroup value={aiExperience} onValueChange={setAiExperience} className="flex gap-3 flex-wrap">
                {["beginner", "intermediate", "advanced"].map((level) => (
                  <label
                    key={level}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-md border cursor-pointer capitalize text-sm transition-colors ${aiExperience === level ? "border-primary bg-primary/5" : ""}`}
                    data-testid={`radio-profile-${level}`}
                  >
                    <RadioGroupItem value={level} />
                    {level}
                  </label>
                ))}
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label>Email Frequency</Label>
              <RadioGroup value={emailFrequency} onValueChange={setEmailFrequency} className="flex gap-3 flex-wrap">
                {[
                  { value: "daily", label: "Daily" },
                  { value: "weekly", label: "Weekly" },
                  { value: "important_only", label: "Important Only" },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-md border cursor-pointer text-sm transition-colors ${emailFrequency === opt.value ? "border-primary bg-primary/5" : ""}`}
                    data-testid={`radio-profile-freq-${opt.value}`}
                  >
                    <RadioGroupItem value={opt.value} />
                    {opt.label}
                  </label>
                ))}
              </RadioGroup>
            </div>

            <Button onClick={() => updateMutation.mutate({})} disabled={updateMutation.isPending} data-testid="button-save-profile">
              <Save className="w-4 h-4 mr-1.5" />
              {updateMutation.isPending ? "Saving..." : "Save Preferences"}
            </Button>
          </div>
        )}
      </Card>

      <Card className="p-6 space-y-6">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold">Notifications</h2>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Mail className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Email Notifications</p>
                <p className="text-xs text-muted-foreground">Get AI tips, tool recommendations, and newsletters via email</p>
              </div>
            </div>
            <Switch
              checked={emailNotifications}
              onCheckedChange={(checked) => {
                setEmailNotifications(checked);
                updateMutation.mutate({ emailNotifications: checked ? "enabled" : "disabled" });
              }}
              data-testid="switch-email-notifications"
            />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Bell className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Push Notifications</p>
                <p className="text-xs text-muted-foreground">Receive browser alerts for new tools and trending AI news</p>
              </div>
            </div>
            <Switch
              checked={pushNotifications}
              onCheckedChange={async (checked) => {
                if (checked) {
                  if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
                    toast({ title: "Not supported", description: "Your browser doesn't support push notifications.", variant: "destructive" });
                    return;
                  }
                  const permission = await Notification.requestPermission();
                  if (permission !== "granted") {
                    toast({ title: "Permission needed", description: "Please allow notifications in your browser settings.", variant: "destructive" });
                    return;
                  }
                  try {
                    const reg = await navigator.serviceWorker.register("/sw.js");
                    await navigator.serviceWorker.ready;
                    const vapidRes = await fetch("/api/push/vapid-key");
                    const { publicKey } = await vapidRes.json();
                    if (!publicKey) {
                      toast({ title: "Not available", description: "Push notifications are not configured on the server.", variant: "destructive" });
                      return;
                    }
                    const sub = await reg.pushManager.subscribe({
                      userVisibleOnly: true,
                      applicationServerKey: urlBase64ToUint8Array(publicKey),
                    });
                    const subJson = sub.toJSON();
                    await apiRequest("POST", "/api/push/subscribe", {
                      endpoint: subJson.endpoint,
                      keys: { p256dh: subJson.keys?.p256dh, auth: subJson.keys?.auth },
                    });
                    setPushNotifications(true);
                    updateMutation.mutate({ pushNotifications: "enabled" });
                    toast({ title: "Notifications enabled", description: "You'll receive browser alerts for new tools and news." });
                  } catch (err) {
                    console.error("Push subscribe error:", err);
                    toast({ title: "Error", description: "Failed to enable push notifications.", variant: "destructive" });
                    return;
                  }
                } else {
                  try {
                    const reg = await navigator.serviceWorker.getRegistration();
                    if (reg) {
                      const sub = await reg.pushManager.getSubscription();
                      if (sub) {
                        const endpoint = sub.endpoint;
                        await sub.unsubscribe();
                        await apiRequest("POST", "/api/push/unsubscribe", { endpoint });
                      }
                    }
                  } catch (err) {
                    console.error("Push unsubscribe error:", err);
                  }
                  setPushNotifications(false);
                  updateMutation.mutate({ pushNotifications: "disabled" });
                }
              }}
              data-testid="switch-push-notifications"
            />
          </div>
          {pushNotifications && (
            <div className="pt-2">
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  try {
                    const res = await apiRequest("POST", "/api/push/test");
                    const data = await res.json();
                    toast({ title: "Test sent", description: `Sent ${data.sent} notification${data.sent !== 1 ? "s" : ""}.` });
                  } catch {
                    toast({ title: "Error", description: "Failed to send test notification.", variant: "destructive" });
                  }
                }}
                data-testid="button-test-push"
              >
                <Send className="w-4 h-4 mr-1.5" />
                Send Test Notification
              </Button>
              <p className="text-xs text-muted-foreground mt-1.5">Max 3 notifications per week</p>
            </div>
          )}
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-5">
          <Bookmark className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold">Bookmarked Tools</h2>
        </div>
        {bookmarksLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <Card key={i} className="p-5 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-md bg-muted" />
                  <div className="space-y-2 flex-1"><div className="h-4 bg-muted rounded w-24" /></div>
                </div>
              </Card>
            ))}
          </div>
        ) : bookmarkedTools && bookmarkedTools.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {bookmarkedTools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                showBookmark
                isBookmarked={bookmarkedIds?.includes(tool.id) ?? false}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Bookmark className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No bookmarks yet. Start exploring tools!</p>
          </div>
        )}
      </Card>

      <Card className="p-6">
        <Button variant="outline" onClick={() => logout()} data-testid="button-logout">
          <LogOut className="w-4 h-4 mr-1.5" /> Log Out
        </Button>
      </Card>
    </div>
  );
}
