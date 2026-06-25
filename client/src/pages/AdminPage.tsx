import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Users, BarChart3 } from "lucide-react";

interface AdminSession {
  id: string;
  userId: string | null;
  role: string;
  overallScore: number | null;
  createdAt: string;
}

export default function AdminPage() {
  const [, setLocation] = useLocation();
  const [sessions, setSessions] = useState<AdminSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const role = localStorage.getItem("role");
    const userId = localStorage.getItem("userId");

    if (!userId || role !== "admin") {
      setLocation("/login");
      return;
    }

    fetch("/api/admin/sessions", {
      headers: { "x-user-id": userId },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Unauthorized");
        return res.json();
      })
      .then((data) => setSessions(data))
      .catch(() => setError("Failed to load sessions"))
      .finally(() => setLoading(false));
  }, [setLocation]);

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8 flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold">Admin Panel</h1>
            <p className="text-muted-foreground">View all interview sessions across users</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <Users className="w-8 h-8 text-primary" />
              <div>
                <p className="text-2xl font-bold" data-testid="text-total-sessions">{sessions.length}</p>
                <p className="text-sm text-muted-foreground">Total Sessions</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <BarChart3 className="w-8 h-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold" data-testid="text-avg-score">
                  {sessions.length > 0
                    ? Math.round(
                        sessions.reduce((sum, s) => sum + (s.overallScore || 0), 0) / sessions.length
                      )
                    : 0}%
                </p>
                <p className="text-sm text-muted-foreground">Avg Score</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <Shield className="w-8 h-8 text-orange-500" />
              <div>
                <p className="text-2xl font-bold" data-testid="text-completed">
                  {sessions.filter((s) => s.overallScore !== null).length}
                </p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">All Interview Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            {loading && <p className="text-muted-foreground">Loading sessions...</p>}
            {error && <p className="text-destructive">{error}</p>}
            {!loading && !error && sessions.length === 0 && (
              <p className="text-muted-foreground">No sessions found.</p>
            )}
            {!loading && sessions.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="pb-3 font-medium text-muted-foreground">User ID</th>
                      <th className="pb-3 font-medium text-muted-foreground">Role</th>
                      <th className="pb-3 font-medium text-muted-foreground">Score</th>
                      <th className="pb-3 font-medium text-muted-foreground">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessions.map((s) => (
                      <tr key={s.id} className="border-b last:border-0" data-testid={`row-session-${s.id}`}>
                        <td className="py-3 font-mono text-xs">{s.userId || "Guest"}</td>
                        <td className="py-3">
                          <Badge variant="secondary" className="capitalize">{s.role}</Badge>
                        </td>
                        <td className="py-3">
                          {s.overallScore !== null ? (
                            <span className={s.overallScore >= 70 ? "text-green-600 font-medium" : "text-orange-500 font-medium"}>
                              {s.overallScore}%
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="py-3 text-muted-foreground">
                          {new Date(s.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
