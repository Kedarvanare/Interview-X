import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Video, VideoOff, Mic, MicOff, AlertCircle } from "lucide-react";

interface CameraFeedProps {
  isRecording?: boolean;
  showControls?: boolean;
  onExpressionData?: (data: { confidence: number; engagement: number }) => void;
}

export default function CameraFeed({
  isRecording = false,
  showControls = true,
  onExpressionData,
}: CameraFeedProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [expressionMetrics, setExpressionMetrics] = useState({
    confidence: 0.75,
    engagement: 0.68,
  });

  useEffect(() => {
    async function initCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        setStream(mediaStream);
        setHasPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.log("Camera access denied:", err);
        setHasPermission(false);
      }
    }
    initCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    // todo: remove mock functionality - replace with real expression analysis
    if (isRecording) {
      const interval = setInterval(() => {
        const mockConfidence = 0.65 + Math.random() * 0.25;
        const mockEngagement = 0.60 + Math.random() * 0.30;
        setExpressionMetrics({ confidence: mockConfidence, engagement: mockEngagement });
        onExpressionData?.({ confidence: mockConfidence, engagement: mockEngagement });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isRecording, onExpressionData]);

  const toggleVideo = () => {
    if (stream) {
      stream.getVideoTracks().forEach((track) => {
        track.enabled = !videoEnabled;
      });
      setVideoEnabled(!videoEnabled);
    }
  };

  const toggleAudio = () => {
    if (stream) {
      stream.getAudioTracks().forEach((track) => {
        track.enabled = !audioEnabled;
      });
      setAudioEnabled(!audioEnabled);
    }
  };

  if (hasPermission === false) {
    return (
      <Card className="aspect-video flex flex-col items-center justify-center gap-4 bg-muted">
        <AlertCircle className="w-12 h-12 text-muted-foreground" />
        <p className="text-muted-foreground text-center px-4">
          Camera access is required for interview practice.
          <br />
          Please enable camera permissions.
        </p>
      </Card>
    );
  }

  return (
    <Card className="relative aspect-video overflow-hidden bg-muted">
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className={`w-full h-full object-cover ${!videoEnabled ? "invisible" : ""}`}
      />

      {!videoEnabled && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          <VideoOff className="w-16 h-16 text-muted-foreground" />
        </div>
      )}

      {isRecording && (
        <div className="absolute top-4 left-4 flex items-center gap-2">
          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
          <span className="text-sm font-medium text-white bg-black/50 px-2 py-1 rounded">
            Recording
          </span>
        </div>
      )}

      {isRecording && (
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          <Badge variant="secondary" className="bg-black/50 text-white border-none">
            Confidence: {Math.round(expressionMetrics.confidence * 100)}%
          </Badge>
          <Badge variant="secondary" className="bg-black/50 text-white border-none">
            Engagement: {Math.round(expressionMetrics.engagement * 100)}%
          </Badge>
        </div>
      )}

      {showControls && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
          <Button
            size="icon"
            variant={videoEnabled ? "secondary" : "destructive"}
            onClick={toggleVideo}
            data-testid="button-toggle-video"
          >
            {videoEnabled ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </Button>
          <Button
            size="icon"
            variant={audioEnabled ? "secondary" : "destructive"}
            onClick={toggleAudio}
            data-testid="button-toggle-audio"
          >
            {audioEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </Button>
        </div>
      )}
    </Card>
  );
}
