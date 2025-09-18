import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { 
  Camera, 
  QrCode, 
  Upload, 
  CheckCircle, 
  XCircle, 
  MapPin, 
  Wifi, 
  Loader2,
  RotateCcw
} from "lucide-react";
import { getCurrentSession, getPresignedUrl, createSubmission } from "@/lib/mockApi";
import { mockStudents } from "@/lib/mockData";
import { toast } from "@/hooks/use-toast";

type Step = 'code' | 'camera' | 'upload' | 'result';

const StudentApp = () => {
  const [currentStep, setCurrentStep] = useState<Step>('code');
  const [enteredCode, setEnteredCode] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(mockStudents[0]);
  const [allowLocation, setAllowLocation] = useState(true);
  const [includeNetwork, setIncludeNetwork] = useState(true);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submissionResult, setSubmissionResult] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Watermark text
  const getWatermarkText = () => {
    const now = new Date();
    return `${enteredCode || 'DEMO-01'} | ${selectedStudent.rollNo} | ${now.toLocaleTimeString()}`;
  };

  // Start camera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' },
        audio: false 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraOpen(true);
      }
    } catch (error) {
      toast({
        title: "Camera Error",
        description: "Could not access camera. Using mock camera for demo.",
        variant: "destructive"
      });
      
      // Use mock camera for demo
      setIsCameraOpen(true);
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsCameraOpen(false);
  };

  // Capture photo
  const capturePhoto = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    
    if (!canvas || !video) {
      // Mock capture for demo
      setCapturedImage('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face');
      setCurrentStep('upload');
      stopCamera();
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions
    canvas.width = 640;
    canvas.height = 480;

    // Draw video frame
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Add watermark overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(10, 10, 300, 50);
    
    ctx.fillStyle = 'white';
    ctx.font = '14px monospace';
    ctx.fillText(getWatermarkText(), 20, 35);

    // Convert to image
    const imageData = canvas.toDataURL('image/jpeg', 0.8);
    setCapturedImage(imageData);
    setCurrentStep('upload');
    stopCamera();
  };

  // Verify code
  const verifyCode = () => {
    const session = getCurrentSession();
    
    if (!session || !session.isActive) {
      toast({
        title: "Invalid Code",
        description: "No active session found or session has ended",
        variant: "destructive"
      });
      return;
    }

    if (enteredCode !== session.code) {
      toast({
        title: "Invalid Code", 
        description: "Please check the code and try again",
        variant: "destructive"
      });
      return;
    }

    setCurrentStep('camera');
    startCamera();
  };

  // Mock QR scan
  const mockQrScan = () => {
    const session = getCurrentSession();
    if (session?.isActive) {
      setEnteredCode(session.code);
      toast({
        title: "QR Code Scanned",
        description: `Code: ${session.code}`
      });
    } else {
      toast({
        title: "No Active Session", 
        description: "Teacher needs to start a session first",
        variant: "destructive"
      });
    }
  };

  // Upload and submit
  const uploadAndSubmit = async () => {
    if (!capturedImage) return;

    setCurrentStep('upload');
    
    try {
      // Simulate presigned URL
      setUploadProgress(10);
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const { uploadUrl, objectKey } = await getPresignedUrl(selectedStudent.studentId, 'current-session');
      setUploadProgress(50);
      
      // Simulate upload
      await new Promise(resolve => setTimeout(resolve, 1000));
      setUploadProgress(100);
      
      // Submit for recognition
      setIsProcessing(true);
      const { submissionId } = await createSubmission({
        sessionId: 'current-session',
        studentId: selectedStudent.studentId,
        imageUrl: capturedImage,
        latitude: allowLocation ? 28.6139 : undefined,
        longitude: allowLocation ? 77.2090 : undefined,
        networkInfo: includeNetwork ? 'WiFi: Campus-Network' : undefined
      });

      // Wait for recognition result
      const handleRecognitionResult = (event: CustomEvent) => {
        if (event.detail.submissionId === submissionId) {
          setSubmissionResult(event.detail);
          setCurrentStep('result');
          setIsProcessing(false);
          // @ts-ignore
          window.removeEventListener('recognitionResult', handleRecognitionResult);
        }
      };

      // @ts-ignore
      window.addEventListener('recognitionResult', handleRecognitionResult);
      
      toast({
        title: "Submission Successful",
        description: "Processing attendance...",
      });

    } catch (error) {
      toast({
        title: "Upload Failed",
        description: "Please try again",
        variant: "destructive"
      });
      setCurrentStep('camera');
      setIsProcessing(false);
    }
  };

  // Reset flow
  const resetFlow = () => {
    setCurrentStep('code');
    setEnteredCode('');
    setCapturedImage(null);
    setUploadProgress(0);
    setSubmissionResult(null);
    setIsProcessing(false);
    stopCamera();
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => stopCamera();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-bg p-4">
      <div className="max-w-sm mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold mb-2 gradient-primary bg-clip-text text-transparent">
            CampusAttend
          </h1>
          <p className="text-sm text-muted-foreground">Student Attendance</p>
        </div>

        {/* Student Selector (Demo Only) */}
        <Card className="p-4 mb-6 shadow-card">
          <div className="text-sm font-medium mb-2">Demo Student (for testing):</div>
          <select 
            className="w-full p-2 text-sm border rounded"
            value={selectedStudent.studentId}
            onChange={(e) => {
              const student = mockStudents.find(s => s.studentId === e.target.value);
              if (student) setSelectedStudent(student);
            }}
          >
            {mockStudents.map(student => (
              <option key={student.studentId} value={student.studentId}>
                {student.name} ({student.rollNo})
              </option>
            ))}
          </select>
        </Card>

        {/* Step: Enter Code */}
        {currentStep === 'code' && (
          <Card className="p-6 shadow-card animate-fade-in">
            <h2 className="text-lg font-semibold mb-4">Enter Teacher Code</h2>
            
            <div className="space-y-4">
              <div>
                <Input
                  placeholder="Enter 6-digit code"
                  value={enteredCode}
                  onChange={(e) => setEnteredCode(e.target.value.toUpperCase())}
                  className="text-center text-lg font-mono"
                  maxLength={7}
                />
              </div>

              <div className="text-center">
                <span className="text-sm text-muted-foreground">or</span>
              </div>

              <Button 
                variant="outline" 
                className="w-full"
                onClick={mockQrScan}
              >
                <QrCode className="w-4 h-4 mr-2" />
                Scan QR Code
              </Button>

              <Button 
                onClick={verifyCode}
                disabled={!enteredCode.trim()}
                className="w-full gradient-primary"
              >
                Continue
              </Button>
            </div>
          </Card>
        )}

        {/* Step: Camera */}
        {currentStep === 'camera' && (
          <Card className="p-6 shadow-card animate-fade-in">
            <h2 className="text-lg font-semibold mb-4">Take Your Photo</h2>
            
            {!isCameraOpen ? (
              <div className="text-center space-y-4">
                <Camera className="w-16 h-16 mx-auto text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Make sure only your face is visible
                </p>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm">Allow Location</label>
                    <Switch 
                      checked={allowLocation}
                      onCheckedChange={setAllowLocation}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm">Include Network Info</label>
                    <Switch 
                      checked={includeNetwork}
                      onCheckedChange={setIncludeNetwork}
                    />
                  </div>
                </div>

                <Button onClick={startCamera} className="w-full">
                  <Camera className="w-4 h-4 mr-2" />
                  Open Camera
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Camera Preview */}
                <div className="relative bg-black rounded-lg overflow-hidden">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full aspect-[4/3] object-cover"
                  />
                  
                  {/* Watermark Overlay */}
                  <div className="absolute top-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded font-mono">
                    {getWatermarkText()}
                  </div>
                  
                  {/* Face guide */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-48 h-48 border-2 border-accent rounded-full animate-pulse-glow" />
                  </div>
                </div>

                {/* Instructions */}
                <p className="text-sm text-center text-muted-foreground">
                  Position your face in the circle
                </p>

                {/* Capture Button */}
                <Button onClick={capturePhoto} size="lg" className="w-full gradient-accent">
                  <Camera className="w-5 h-5 mr-2" />
                  Take Photo
                </Button>
              </div>
            )}
          </Card>
        )}

        {/* Step: Upload */}
        {currentStep === 'upload' && (
          <Card className="p-6 shadow-card animate-fade-in">
            <h2 className="text-lg font-semibold mb-4">
              {isProcessing ? 'Processing...' : 'Upload Photo'}
            </h2>
            
            <div className="space-y-4">
              {/* Captured Image Preview */}
              {capturedImage && (
                <div className="relative">
                  <img 
                    src={capturedImage} 
                    alt="Captured"
                    className="w-full rounded-lg"
                  />
                  <div className="absolute top-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded font-mono">
                    {getWatermarkText()}
                  </div>
                </div>
              )}

              {!isProcessing ? (
                <>
                  {/* Upload Progress */}
                  {uploadProgress > 0 && (
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Uploading...</span>
                        <span>{uploadProgress}%</span>
                      </div>
                      <Progress value={uploadProgress} />
                    </div>
                  )}

                  {/* Upload Info */}
                  <div className="bg-muted/50 p-3 rounded-lg text-sm space-y-1">
                    {allowLocation && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        Location: 28.6139, 77.2090
                      </div>
                    )}
                    {includeNetwork && (
                      <div className="flex items-center gap-1">
                        <Wifi className="w-3 h-3" />
                        Network: Campus-Network
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      onClick={() => setCurrentStep('camera')}
                      className="flex-1"
                    >
                      <RotateCcw className="w-4 h-4 mr-1" />
                      Retake
                    </Button>
                    <Button 
                      onClick={uploadAndSubmit}
                      className="flex-1 gradient-primary"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Submit
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground">
                    Verifying your identity...
                  </p>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Step: Result */}
        {currentStep === 'result' && submissionResult && (
          <Card className="p-6 shadow-card animate-fade-in">
            <div className="text-center space-y-4">
              {submissionResult.status === 'PRESENT' ? (
                <>
                  <CheckCircle className="w-16 h-16 mx-auto text-success" />
                  <h2 className="text-lg font-semibold text-success">
                    Attendance Marked! ✓
                  </h2>
                  <div className="bg-success/10 p-4 rounded-lg">
                    <p className="text-sm">
                      Match Score: {submissionResult.matchScore ? 
                        `${(submissionResult.matchScore * 100).toFixed(0)}%` : 
                        'N/A'
                      }
                    </p>
                    <p className="text-sm">
                      Distance: {submissionResult.distance?.toFixed(0)}m
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <XCircle className="w-16 h-16 mx-auto text-warning" />
                  <h2 className="text-lg font-semibold text-warning">
                    Flagged for Review
                  </h2>
                  <div className="bg-warning/10 p-4 rounded-lg">
                    <p className="text-sm font-medium mb-2">
                      Reason: {submissionResult.reason}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Your teacher will review and update your attendance status
                    </p>
                  </div>
                </>
              )}

              <Button onClick={resetFlow} className="w-full" variant="outline">
                Mark Another Attendance
              </Button>
            </div>
          </Card>
        )}

        {/* Hidden canvas for photo capture */}
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    </div>
  );
};

export default StudentApp;