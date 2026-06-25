import CameraFeed from "../CameraFeed";

export default function CameraFeedExample() {
  return (
    <div className="max-w-xl">
      <CameraFeed isRecording={true} showControls={true} />
    </div>
  );
}
