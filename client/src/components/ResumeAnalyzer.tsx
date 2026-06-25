import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, FileText, CheckCircle2, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ResumeAnalysisResult {
  overallScore: number;
  strengths: string;
  weaknesses: string;
  improvements: string;
  formattingSuggestions: string;
}

export default function ResumeAnalyzer() {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ResumeAnalysisResult | null>(null);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      const validTypes = ["image/jpeg", "image/png"];
      if (!validTypes.includes(selectedFile.type)) {
        toast({
          title: "Invalid file type",
          description: "Please select a JPG or PNG image of your resume.",
          variant: "destructive",
        });
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast({
        title: "No file selected",
        description: "Please choose a resume image to analyze.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("resume", file);

      const response = await fetch("/api/analyze-resume", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to analyze resume");
      }

      const data = await response.json();
      setResult(data);
      toast({
        title: "Analysis complete",
        description: "Your resume has been analyzed successfully.",
      });
    } catch (error) {
      console.error("Resume analysis error:", error);
      toast({
        title: "Error",
        description: "Resume analysis failed. Try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-6 h-6 text-primary" />
          AI Resume Analyzer
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="grid w-full items-center gap-1.5">
            <label htmlFor="resume-upload" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Upload Resume Image (JPG/PNG)
            </label>
            <Input
              id="resume-upload"
              type="file"
              accept=".jpg,.jpeg,.png"
              onChange={handleFileChange}
              disabled={isLoading}
              data-testid="input-resume"
            />
          </div>
          <Button
            onClick={handleUpload}
            disabled={!file || isLoading}
            className="w-full sm:w-auto"
            data-testid="button-upload-resume"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              "Analyze Resume"
            )}
          </Button>
        </div>

        {result && (
          <div className="mt-8 space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="md:col-span-1 bg-primary/5 border-primary/20">
                <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                  <p className="text-sm text-muted-foreground mb-1">Overall Score</p>
                  <p className="text-4xl font-bold text-primary">{result.overallScore}/100</p>
                </CardContent>
              </Card>
              <div className="md:col-span-3 space-y-4">
                <div className="space-y-2">
                  <h4 className="font-semibold flex items-center gap-2 text-green-600">
                    <CheckCircle2 className="w-4 h-4" />
                    Strengths
                  </h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{result.strengths}</p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold flex items-center gap-2 text-amber-600">
                    <AlertCircle className="w-4 h-4" />
                    Weaknesses
                  </h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{result.weaknesses}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t">
              <div className="space-y-2">
                <h4 className="font-semibold">Key Improvements</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{result.improvements}</p>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold">Formatting Suggestions</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{result.formattingSuggestions}</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
