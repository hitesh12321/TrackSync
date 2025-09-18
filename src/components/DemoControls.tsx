import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings, Zap, Users, Timer } from "lucide-react";
import { setRecognitionOutcome, setRecognitionLatency, simulateBatchSubmissions } from "@/lib/mockApi";
import { RecognitionOutcome } from "@/lib/mockData";

interface DemoControlsProps {
  sessionId?: string;
}

export const DemoControls = ({ sessionId }: DemoControlsProps) => {
  const [outcome, setOutcome] = useState<RecognitionOutcome>('MATCH');
  const [latency, setLatencyValue] = useState([3000]);
  const [isVisible, setIsVisible] = useState(true);

  const handleOutcomeChange = (value: RecognitionOutcome) => {
    setOutcome(value);
    setRecognitionOutcome(value);
  };

  const handleLatencyChange = (values: number[]) => {
    setLatencyValue(values);
    setRecognitionLatency(values[0]);
  };

  const handleBatchSubmit = () => {
    if (sessionId) {
      simulateBatchSubmissions(sessionId, 3);
    }
  };

  if (!isVisible) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsVisible(true)}
        className="fixed bottom-4 right-4 z-50 shadow-glow"
      >
        <Settings className="w-4 h-4" />
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-4 right-4 w-80 p-4 shadow-glow z-50 animate-slide-up">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4" />
          <span className="font-semibold">Demo Controls</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsVisible(false)}
        >
          ✕
        </Button>
      </div>

      <div className="space-y-4">
        {/* Recognition Outcome */}
        <div>
          <label className="text-sm font-medium block mb-2">Next Recognition Outcome</label>
          <Select value={outcome} onValueChange={handleOutcomeChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="MATCH">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="bg-success text-success-foreground">Match</Badge>
                  Auto-approve
                </div>
              </SelectItem>
              <SelectItem value="LOW_SCORE">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="bg-warning text-warning-foreground">Low Score</Badge>
                  Flag for review
                </div>
              </SelectItem>
              <SelectItem value="NO_FACE">
                <div className="flex items-center gap-2">
                  <Badge variant="destructive">No Face</Badge>
                  Detection failed
                </div>
              </SelectItem>
              <SelectItem value="FAR_DISTANCE">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="bg-warning text-warning-foreground">Distance</Badge>
                  Outside radius
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Recognition Latency */}
        <div>
          <label className="text-sm font-medium block mb-2">
            <Timer className="inline w-4 h-4 mr-1" />
            Recognition Delay: {latency[0] / 1000}s
          </label>
          <Slider
            value={latency}
            onValueChange={handleLatencyChange}
            max={15000}
            min={1000}
            step={500}
            className="w-full"
          />
        </div>

        {/* Batch Actions */}
        <div>
          <Button
            onClick={handleBatchSubmit}
            disabled={!sessionId}
            size="sm"
            className="w-full"
            variant="outline"
          >
            <Users className="w-4 h-4 mr-2" />
            Simulate 3 Submissions
          </Button>
        </div>

        <div className="text-xs text-muted-foreground border-t pt-2">
          <Zap className="inline w-3 h-3 mr-1" />
          Presenter controls for live demo
        </div>
      </div>
    </Card>
  );
};