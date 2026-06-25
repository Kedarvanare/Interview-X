import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Code,
  Users,
  Briefcase,
  LineChart,
  Palette,
  Database,
  Globe,
  Shield,
  Megaphone,
  HeadphonesIcon,
  Building2,
} from "lucide-react";

interface RoleSelectorProps {
  selectedRole: string;
  selectedDifficulty: string;
  interviewMode: "standard" | "company";
  selectedCompany: string;
  onRoleChange: (role: string) => void;
  onDifficultyChange: (difficulty: string) => void;
  onModeChange: (mode: "standard" | "company") => void;
  onCompanyChange: (company: string) => void;
  onStart: () => void;
}

const roles = [
  { id: "backend-developer", name: "Backend Developer", icon: Database, category: "Engineering" },
  { id: "frontend-developer", name: "Frontend Developer", icon: Code, category: "Engineering" },
  { id: "fullstack-developer", name: "Full Stack Developer", icon: Globe, category: "Engineering" },
  { id: "product-manager", name: "Product Manager", icon: Briefcase, category: "Product" },
  { id: "ux-designer", name: "UX Designer", icon: Palette, category: "Design" },
  { id: "data-analyst", name: "Data Analyst", icon: LineChart, category: "Data" },
  { id: "hr-manager", name: "HR Manager", icon: Users, category: "HR" },
  { id: "security-engineer", name: "Security Engineer", icon: Shield, category: "Engineering" },
  { id: "marketing-manager", name: "Marketing Manager", icon: Megaphone, category: "Marketing" },
  { id: "customer-success", name: "Customer Success", icon: HeadphonesIcon, category: "Support" },
];

const difficulties = [
  { id: "beginner", name: "Beginner", description: "Basic questions for entry-level" },
  { id: "intermediate", name: "Intermediate", description: "Standard professional level" },
  { id: "advanced", name: "Advanced", description: "Senior/leadership positions" },
];

const companies = [
  { id: "Google", name: "Google" },
  { id: "Amazon", name: "Amazon" },
  { id: "Microsoft", name: "Microsoft" },
  { id: "TCS", name: "TCS" },
  { id: "Infosys", name: "Infosys" },
];

export default function RoleSelector({
  selectedRole,
  selectedDifficulty,
  interviewMode,
  selectedCompany,
  onRoleChange,
  onDifficultyChange,
  onModeChange,
  onCompanyChange,
  onStart,
}: RoleSelectorProps) {
  const [filter, setFilter] = useState("All");

  const categories = ["All", ...Array.from(new Set(roles.map((r) => r.category)))];
  const filteredRoles = filter === "All" ? roles : roles.filter((r) => r.category === filter);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-semibold mb-2">Select Your Role</h2>
        <p className="text-muted-foreground mb-4">
          Choose the position you want to practice interviewing for
        </p>

        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map((category) => (
            <Button
              key={category}
              size="sm"
              variant={filter === category ? "default" : "outline"}
              onClick={() => setFilter(category)}
              data-testid={`button-filter-${category.toLowerCase()}`}
            >
              {category}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {filteredRoles.map((role) => {
            const Icon = role.icon;
            const isSelected = selectedRole === role.id;
            return (
              <Card
                key={role.id}
                className={`cursor-pointer transition-all hover-elevate ${
                  isSelected ? "ring-2 ring-primary bg-primary/5" : ""
                }`}
                onClick={() => onRoleChange(role.id)}
                data-testid={`card-role-${role.id}`}
              >
                <CardContent className="p-4 flex flex-col items-center text-center">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${
                      isSelected ? "bg-primary text-primary-foreground" : "bg-muted"
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-medium leading-tight">{role.name}</span>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <div>
        <h2 className="font-display text-2xl font-semibold mb-2">Difficulty Level</h2>
        <p className="text-muted-foreground mb-4">
          Select the complexity of interview questions
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {difficulties.map((diff) => {
            const isSelected = selectedDifficulty === diff.id;
            return (
              <Card
                key={diff.id}
                className={`cursor-pointer transition-all hover-elevate ${
                  isSelected ? "ring-2 ring-primary bg-primary/5" : ""
                }`}
                onClick={() => onDifficultyChange(diff.id)}
                data-testid={`card-difficulty-${diff.id}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-4 h-4 rounded-full border-2 ${
                        isSelected ? "border-primary bg-primary" : "border-muted-foreground"
                      }`}
                    />
                    <div>
                      <span className="font-medium">{diff.name}</span>
                      <p className="text-sm text-muted-foreground">{diff.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <div>
        <h2 className="font-display text-2xl font-semibold mb-2">Interview Mode</h2>
        <p className="text-muted-foreground mb-4">
          Choose standard practice or company-specific mock interview
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <Card
            className={`cursor-pointer transition-all hover-elevate ${
              interviewMode === "standard" ? "ring-2 ring-primary bg-primary/5" : ""
            }`}
            onClick={() => onModeChange("standard")}
            data-testid="card-mode-standard"
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-4 h-4 rounded-full border-2 ${
                    interviewMode === "standard" ? "border-primary bg-primary" : "border-muted-foreground"
                  }`}
                />
                <div>
                  <span className="font-medium">Standard Mode</span>
                  <p className="text-sm text-muted-foreground">General interview practice</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card
            className={`cursor-pointer transition-all hover-elevate ${
              interviewMode === "company" ? "ring-2 ring-primary bg-primary/5" : ""
            }`}
            onClick={() => onModeChange("company")}
            data-testid="card-mode-company"
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-4 h-4 rounded-full border-2 ${
                    interviewMode === "company" ? "border-primary bg-primary" : "border-muted-foreground"
                  }`}
                />
                <div>
                  <span className="font-medium">Company Mock Mode</span>
                  <p className="text-sm text-muted-foreground">Practice company-style interviews</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {interviewMode === "company" && (
          <div className="max-w-xs">
            <Select value={selectedCompany} onValueChange={onCompanyChange}>
              <SelectTrigger data-testid="select-company">
                <Building2 className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Select a company" />
              </SelectTrigger>
              <SelectContent>
                {companies.map((c) => (
                  <SelectItem key={c.id} value={c.id} data-testid={`select-company-${c.id.toLowerCase()}`}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <Button
          size="lg"
          onClick={onStart}
          disabled={!selectedRole || (interviewMode === "company" && !selectedCompany)}
          className="w-full sm:w-auto"
          data-testid="button-start-interview"
        >
          Start Interview Practice
        </Button>
        {selectedRole && (
          <Badge variant="secondary" className="text-sm">
            {roles.find((r) => r.id === selectedRole)?.name} -{" "}
            {difficulties.find((d) => d.id === selectedDifficulty)?.name}
            {interviewMode === "company" && selectedCompany ? ` - ${selectedCompany}` : ""}
          </Badge>
        )}
      </div>
    </div>
  );
}
