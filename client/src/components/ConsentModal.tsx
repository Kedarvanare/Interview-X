import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Video, Mic, Shield, Check } from "lucide-react";
import { useState } from "react";

interface ConsentModalProps {
  open: boolean;
  onConsent: () => void;
  onCancel: () => void;
}

export default function ConsentModal({ open, onConsent, onCancel }: ConsentModalProps) {
  const [cameraConsent, setCameraConsent] = useState(false);
  const [micConsent, setMicConsent] = useState(false);
  const [dataConsent, setDataConsent] = useState(false);

  const allConsented = cameraConsent && micConsent && dataConsent;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            Camera & Microphone Access
          </DialogTitle>
          <DialogDescription>
            To provide real-time feedback on your interview performance, we need access to your
            camera and microphone.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="flex items-start gap-4 p-4 rounded-md bg-muted">
            <Video className="w-8 h-8 text-muted-foreground flex-shrink-0" />
            <div>
              <h4 className="font-medium mb-1">Camera Access</h4>
              <p className="text-sm text-muted-foreground">
                Used to analyze facial expressions and body language for confidence scoring.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-4 rounded-md bg-muted">
            <Mic className="w-8 h-8 text-muted-foreground flex-shrink-0" />
            <div>
              <h4 className="font-medium mb-1">Microphone Access</h4>
              <p className="text-sm text-muted-foreground">
                Used to record your answers for speech clarity and content analysis.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Checkbox
                id="camera-consent"
                checked={cameraConsent}
                onCheckedChange={(checked) => setCameraConsent(checked as boolean)}
                data-testid="checkbox-camera-consent"
              />
              <Label htmlFor="camera-consent" className="text-sm cursor-pointer">
                I allow access to my camera
              </Label>
            </div>

            <div className="flex items-center gap-3">
              <Checkbox
                id="mic-consent"
                checked={micConsent}
                onCheckedChange={(checked) => setMicConsent(checked as boolean)}
                data-testid="checkbox-mic-consent"
              />
              <Label htmlFor="mic-consent" className="text-sm cursor-pointer">
                I allow access to my microphone
              </Label>
            </div>

            <div className="flex items-center gap-3">
              <Checkbox
                id="data-consent"
                checked={dataConsent}
                onCheckedChange={(checked) => setDataConsent(checked as boolean)}
                data-testid="checkbox-data-consent"
              />
              <Label htmlFor="data-consent" className="text-sm cursor-pointer">
                I understand my data is processed securely and not shared
              </Label>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onCancel} data-testid="button-cancel-consent">
            Cancel
          </Button>
          <Button onClick={onConsent} disabled={!allConsented} data-testid="button-grant-consent">
            <Check className="w-4 h-4 mr-2" />
            Grant Access & Continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
