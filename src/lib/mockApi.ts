// Mock API services for CampusAttend prototype
import { RecognitionOutcome, getRecognitionResult, generateSessionCode, type Submission, type Session, mockStudents } from './mockData';

// Global demo controls
let currentRecognitionOutcome: RecognitionOutcome = 'MATCH';
let recognitionLatency = 3000; // 3 seconds default

export const setRecognitionOutcome = (outcome: RecognitionOutcome) => {
  currentRecognitionOutcome = outcome;
};

export const setRecognitionLatency = (latency: number) => {
  recognitionLatency = latency;
};

// Mock presigned URL generation
export const getPresignedUrl = async (studentId: string, sessionId: string) => {
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
  
  return {
    uploadUrl: `https://mock-storage.example.com/upload/${sessionId}/${studentId}`,
    objectKey: `sessions/${sessionId}/submissions/${studentId}-${Date.now()}.jpg`,
    expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString() // 15 minutes
  };
};

// Mock submission creation
export const createSubmission = async (data: {
  sessionId: string;
  studentId: string;
  imageUrl: string;
  latitude?: number;
  longitude?: number;
  networkInfo?: string;
}): Promise<{ submissionId: string }> => {
  await new Promise(resolve => setTimeout(resolve, 300)); // Simulate network delay
  
  const submissionId = `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  // Create submission and trigger recognition after latency
  setTimeout(() => {
    triggerRecognition(submissionId, data.sessionId);
  }, recognitionLatency);
  
  return { submissionId };
};

// Mock recognition processing
const triggerRecognition = async (submissionId: string, sessionId: string) => {
  const result = getRecognitionResult(currentRecognitionOutcome, 100); // Assume 100m radius
  
  // Emit recognition result via custom event (simulating WebSocket)
  const event = new CustomEvent('recognitionResult', {
    detail: {
      submissionId,
      sessionId,
      ...result,
      timestamp: new Date().toISOString()
    }
  });
  
  window.dispatchEvent(event);
};

// Session management
let currentSession: Session | null = null;

export const createSession = (data: {
  branch: string;
  course: string;
  className: string;
  section: string;
  batch: string;
  coverageRadius: number;
}): Session => {
  const sessionId = `sess_${Date.now()}`;
  const code = generateSessionCode();
  
  currentSession = {
    sessionId,
    teacherId: "t1",
    ...data,
    code,
    qrData: JSON.stringify({ code, sessionId, timestamp: Date.now() }),
    startTime: new Date().toISOString(),
    isActive: true,
    submissions: []
  };
  
  return currentSession;
};

export const getCurrentSession = () => currentSession;

export const endSession = () => {
  if (currentSession) {
    currentSession.isActive = false;
    currentSession.endTime = new Date().toISOString();
  }
};

// Generate mock camera stream (for demo)
export const getMockCameraStream = async (): Promise<MediaStream> => {
  // Create a mock video stream using canvas
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 480;
  const ctx = canvas.getContext('2d')!;
  
  // Draw a simple mock camera feed
  const drawFrame = () => {
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Mock face rectangle
    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 2;
    ctx.strokeRect(220, 140, 200, 200);
    
    // Mock watermark
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(10, 10, 200, 60);
    ctx.fillStyle = 'white';
    ctx.font = '14px monospace';
    ctx.fillText(`Code: ${currentSession?.code || 'DEMO-01'}`, 20, 30);
    ctx.fillText(`Time: ${new Date().toLocaleTimeString()}`, 20, 50);
  };
  
  // Animate the mock feed
  setInterval(drawFrame, 100);
  drawFrame();
  
  // @ts-ignore - Canvas stream for demo
  return canvas.captureStream ? canvas.captureStream(30) : null;
};

// Simulate batch submissions for demo
export const simulateBatchSubmissions = (sessionId: string, count: number = 3) => {
  const students = mockStudents.slice(0, count);
  
  students.forEach((student, index) => {
    setTimeout(async () => {
      // Vary the outcomes for demo
      const outcomes: RecognitionOutcome[] = ['MATCH', 'LOW_SCORE', 'FAR_DISTANCE'];
      const previousOutcome = currentRecognitionOutcome;
      setRecognitionOutcome(outcomes[index % outcomes.length]);
      
      await createSubmission({
        sessionId,
        studentId: student.studentId,
        imageUrl: `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face`,
        latitude: 28.6139 + (Math.random() - 0.5) * 0.01,
        longitude: 77.2090 + (Math.random() - 0.5) * 0.01,
        networkInfo: 'WiFi: Campus-Network'
      });
      
      // Restore previous outcome
      setRecognitionOutcome(previousOutcome);
    }, index * 2000); // Stagger submissions by 2 seconds
  });
};