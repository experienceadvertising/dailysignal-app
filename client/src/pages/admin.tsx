import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { SEOHead } from "@/components/seo-head";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Users,
  UserCheck,
  Bookmark,
  Wrench,
  Mail,
  ChevronLeft,
  ChevronRight,
  Shield,
  ShieldOff,
  Eye,
  Search,
  TrendingUp,
  Loader2,
  Bell,
  Send,
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface AdminOverview {
  totalUsers: number;
  newUsersThisWeek: number;
  totalProfiles: number;
  completedOnboarding: number;
  totalBookmarks: number;
  totalTools: number;
  totalNewsletters: number;
  authProviderBreakdown: { provider: string; count: number }[];
}

interface AdminUser {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  authProvider: string | null;
  isAdmin: boolean | null;
  createdAt: string | null;
  onboardingCompleted: boolean;
  primaryGoal: string | null;
  industry: string | null;
  aiExperienceLevel: string | null;
  interests: string[];
  emailFrequency: string | null;
  emailNotifications: string | null;
  contactEmail: string | null;
  bookmarkCount: number;
}

interface UserDetail {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  authProvider: string | null;
  isAdmin: boolean | null;
  createdAt: string | null;
  profile: any;
  bookmarks: any[];
  dismissedCount: number;
}

const goalLabels: Record<string, string> = {
  job_effectiveness: "Better at Job",
  business_growth: "Grow Business",
  learn_ai: "Learn AI",
  explore_career: "Explore Career",
};

const levelLabels: Record<string, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

function StatCard({ title, value, icon: Icon, subtitle }: { title: string; value: string | number; icon: any; subtitle?: string }) {
  return (
    <Card data-testid={`stat-card-${title.toLowerCase().replace(/\s+/g, "-")}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="w-4 h-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold" data-testid={`stat-value-${title.toLowerCase().replace(/\s+/g, "-")}`}>{value}</div>
        {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
      </CardContent>
    </Card>
  );
}

function UserDetailDialog({ userId, open, onClose }: { userId: string | null; open: boolean; onClose: () => void }) {
  const { data: detail, isLoading } = useQuery<UserDetail>({
    queryKey: ["/api/admin/users", userId],
    queryFn: async () => {
      const res = await fetch(`/api/admin/users/${userId}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch user detail");
      return res.json();
    },
    enabled: !!userId && open,
  });

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>User Details</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : detail ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar className="w-10 h-10">
                <AvatarFallback className="bg-primary/10 text-primary text-sm">
                  {(detail.firstName?.[0] || "U").toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{detail.firstName} {detail.lastName}</p>
                <p className="text-sm text-muted-foreground">{detail.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Auth Provider</p>
                <Badge variant="outline">{detail.authProvider || "unknown"}</Badge>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Joined</p>
                <p className="text-sm">{detail.createdAt ? new Date(detail.createdAt).toLocaleDateString() : "N/A"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Admin</p>
                <Badge variant={detail.isAdmin ? "default" : "secondary"}>{detail.isAdmin ? "Yes" : "No"}</Badge>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Bookmarks</p>
                <p className="text-sm font-medium">{detail.bookmarks?.length || 0}</p>
              </div>
            </div>

            {detail.profile && (
              <>
                <div className="border-t pt-3">
                  <p className="text-sm font-medium mb-2">Profile</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Goal</p>
                      <p className="text-sm">{goalLabels[detail.profile.primaryGoal] || detail.profile.primaryGoal || "Not set"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Industry</p>
                      <p className="text-sm">{detail.profile.industry || "Not set"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Experience</p>
                      <p className="text-sm">{levelLabels[detail.profile.aiExperienceLevel] || "Not set"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Email Freq</p>
                      <p className="text-sm">{detail.profile.emailFrequency || "Not set"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Contact Email</p>
                      <p className="text-sm">{detail.profile.contactEmail || "Not set"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Feed Dismissed</p>
                      <p className="text-sm">{detail.dismissedCount}</p>
                    </div>
                  </div>
                </div>
                {detail.profile.interests?.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Interests</p>
                    <div className="flex flex-wrap gap-1">
                      {detail.profile.interests.map((i: string) => (
                        <Badge key={i} variant="secondary" className="text-xs">{i.replace(/_/g, " ")}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {detail.bookmarks?.length > 0 && (
              <div className="border-t pt-3">
                <p className="text-sm font-medium mb-2">Bookmarked Tools ({detail.bookmarks.length})</p>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {detail.bookmarks.map((tool: any) => (
                    <div key={tool.id} className="flex items-center justify-between text-sm py-1">
                      <span>{tool.name}</span>
                      <Badge variant="outline" className="text-xs">{tool.category}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-4">User not found</p>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function AdminPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const { data: overview, isLoading: overviewLoading, error: overviewError } = useQuery<AdminOverview>({
    queryKey: ["/api/admin/overview"],
    retry: false,
  });

  const bootstrapMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/admin/bootstrap");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/overview"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
  });

  if (overviewError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4" data-testid="admin-access-denied">
        <ShieldOff className="w-12 h-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Admin Access Required</h2>
        <p className="text-muted-foreground text-center max-w-md">
          You need admin privileges to access this page. If no admin has been set up yet, you can claim admin access below.
        </p>
        <Button
          onClick={() => bootstrapMutation.mutate()}
          disabled={bootstrapMutation.isPending}
          data-testid="button-bootstrap-admin"
        >
          {bootstrapMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Shield className="w-4 h-4 mr-2" />}
          Claim Admin Access
        </Button>
        {bootstrapMutation.isError && (
          <p className="text-sm text-destructive">An admin already exists. Contact them for access.</p>
        )}
      </div>
    );
  }

  const { data: usersData, isLoading: usersLoading } = useQuery<{
    users: AdminUser[];
    total: number;
    page: number;
    hasMore: boolean;
  }>({
    queryKey: ["/api/admin/users", { search, page }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      params.set("page", String(page));
      params.set("limit", "25");
      const res = await fetch(`/api/admin/users?${params}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const toggleAdminMutation = useMutation({
    mutationFn: async ({ userId, isAdmin }: { userId: string; isAdmin: boolean }) => {
      await apiRequest("PATCH", `/api/admin/users/${userId}/admin`, { isAdmin });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/overview"] });
    },
  });

  const onboardingRate = overview
    ? overview.totalProfiles > 0
      ? Math.round((overview.completedOnboarding / overview.totalUsers) * 100)
      : 0
    : 0;

  return (
    <div className="space-y-6 max-w-6xl mx-auto" data-testid="admin-page">
      <SEOHead title="Admin Panel — DailySignal.app" description="Manage users, monitor platform activity, and send notifications." canonicalPath="/admin" />
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-admin-title">Admin Panel</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage users and monitor platform activity</p>
      </div>

      {overviewLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : overview ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard title="Total Users" value={overview.totalUsers} icon={Users} subtitle={`+${overview.newUsersThisWeek} this week`} />
            <StatCard title="Onboarding Rate" value={`${onboardingRate}%`} icon={UserCheck} subtitle={`${overview.completedOnboarding} completed`} />
            <StatCard title="Bookmarks" value={overview.totalBookmarks} icon={Bookmark} />
            <StatCard title="Tools" value={overview.totalTools} icon={Wrench} subtitle={`${overview.totalNewsletters} newsletters sent`} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Auth Provider Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {overview.authProviderBreakdown.map((p) => (
                    <div key={p.provider} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Shield className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm capitalize">{p.provider}</span>
                      </div>
                      <Badge variant="secondary">{p.count}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Quick Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Profiles Created</span>
                    <Badge variant="secondary">{overview.totalProfiles}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Completed Onboarding</span>
                    <Badge variant="secondary">{overview.completedOnboarding}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">New This Week</span>
                    <Badge variant="secondary">{overview.newUsersThisWeek}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <CardTitle className="text-lg">Registered Users</CardTitle>
            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="pl-9"
                data-testid="input-admin-search"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {usersLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : usersData ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="pb-2 font-medium text-muted-foreground">User</th>
                      <th className="pb-2 font-medium text-muted-foreground hidden md:table-cell">Provider</th>
                      <th className="pb-2 font-medium text-muted-foreground hidden lg:table-cell">Goal</th>
                      <th className="pb-2 font-medium text-muted-foreground hidden lg:table-cell">Industry</th>
                      <th className="pb-2 font-medium text-muted-foreground hidden md:table-cell">Status</th>
                      <th className="pb-2 font-medium text-muted-foreground">Joined</th>
                      <th className="pb-2 font-medium text-muted-foreground text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersData.users.map((u) => (
                      <tr key={u.id} className="border-b last:border-0" data-testid={`row-user-${u.id}`}>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <Avatar className="w-7 h-7 flex-shrink-0">
                              <AvatarFallback className="text-xs bg-primary/10 text-primary">
                                {(u.firstName?.[0] || "U").toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="font-medium truncate text-sm">{u.firstName || "Unknown"} {u.lastName || ""}</p>
                              <p className="text-xs text-muted-foreground truncate">{u.email || "No email"}</p>
                            </div>
                            {u.isAdmin && <Badge variant="default" className="text-xs ml-1">Admin</Badge>}
                          </div>
                        </td>
                        <td className="py-3 hidden md:table-cell">
                          <Badge variant="outline" className="text-xs capitalize">{u.authProvider || "unknown"}</Badge>
                        </td>
                        <td className="py-3 hidden lg:table-cell text-xs text-muted-foreground">
                          {goalLabels[u.primaryGoal || ""] || "Not set"}
                        </td>
                        <td className="py-3 hidden lg:table-cell text-xs text-muted-foreground capitalize">
                          {u.industry?.replace(/_/g, " ") || "Not set"}
                        </td>
                        <td className="py-3 hidden md:table-cell">
                          <div className="flex items-center gap-1">
                            {u.onboardingCompleted ? (
                              <Badge variant="secondary" className="text-xs">Onboarded</Badge>
                            ) : (
                              <Badge variant="outline" className="text-xs">Pending</Badge>
                            )}
                          </div>
                        </td>
                        <td className="py-3 text-xs text-muted-foreground">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "N/A"}
                        </td>
                        <td className="py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => setSelectedUserId(u.id)}
                              data-testid={`button-view-user-${u.id}`}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => toggleAdminMutation.mutate({ userId: u.id, isAdmin: !u.isAdmin })}
                              disabled={toggleAdminMutation.isPending}
                              data-testid={`button-toggle-admin-${u.id}`}
                            >
                              {u.isAdmin ? <ShieldOff className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground" data-testid="text-admin-total-users">
                  {usersData.total} total user{usersData.total !== 1 ? "s" : ""}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    data-testid="button-admin-prev-page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground">Page {page}</span>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!usersData.hasMore}
                    onClick={() => setPage((p) => p + 1)}
                    data-testid="button-admin-next-page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : null}
        </CardContent>
      </Card>

      <PushNotificationPanel />

      <UserDetailDialog
        userId={selectedUserId}
        open={!!selectedUserId}
        onClose={() => setSelectedUserId(null)}
      />
    </div>
  );
}

function PushNotificationPanel() {
  const { toast } = useToast();
  const [pushTitle, setPushTitle] = useState("");
  const [pushBody, setPushBody] = useState("");
  const [pushUrl, setPushUrl] = useState("/dashboard");

  const sendPushMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/push/send-all", {
        title: pushTitle,
        body: pushBody,
        url: pushUrl,
      });
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Push sent",
        description: `Sent: ${data.sent}, Failed: ${data.failed}, Rate limited: ${data.rateLimited || 0}`,
      });
      setPushTitle("");
      setPushBody("");
      setPushUrl("/dashboard");
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to send push notifications.", variant: "destructive" });
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="w-5 h-5" /> Broadcast Push Notification
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Send a push notification to all subscribed users. Max 3 per user per week.
        </p>
        <div className="space-y-2">
          <Label>Title</Label>
          <Input
            value={pushTitle}
            onChange={(e) => setPushTitle(e.target.value)}
            placeholder="e.g. New AI Tools This Week"
            data-testid="input-push-title"
          />
        </div>
        <div className="space-y-2">
          <Label>Message</Label>
          <Textarea
            value={pushBody}
            onChange={(e) => setPushBody(e.target.value)}
            placeholder="e.g. 5 new AI tools added to DailySignal. Check them out!"
            className="resize-none"
            data-testid="input-push-body"
          />
        </div>
        <div className="space-y-2">
          <Label>Link (where to open when clicked)</Label>
          <Input
            value={pushUrl}
            onChange={(e) => setPushUrl(e.target.value)}
            placeholder="/dashboard"
            data-testid="input-push-url"
          />
        </div>
        <Button
          onClick={() => sendPushMutation.mutate()}
          disabled={!pushTitle || !pushBody || sendPushMutation.isPending}
          data-testid="button-send-push"
        >
          <Send className="w-4 h-4 mr-1.5" />
          {sendPushMutation.isPending ? "Sending..." : "Send to All Subscribers"}
        </Button>
      </CardContent>
    </Card>
  );
}
