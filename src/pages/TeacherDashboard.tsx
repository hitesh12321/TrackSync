import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Play, 
  Square, 
  QrCode, 
  RefreshCw, 
  Eye, 
  CheckCircle, 
  XCircle,
  Clock,
  Users,
  MapPin,
  Wifi
} from "lucide-react";
import { DemoControls } from "@/components/DemoControls";
import { QRCodeSVG } from "qrcode.react";
import { createSession, getCurrentSession, endSession } from "@/lib/mockApi";
import { mockStudents, mockTeacher, type Session, type Submission } from "@/lib/mockData";
import { toast } from "@/hooks/use-toast";

const TeacherDashboard = () => {
  const [currentSession, setCurrentSession] = useState<Session | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [qrRotation, setQrRotation] = useState(0);
  const [timeLeft, setTimeLeft] = useState(180);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);

  // QR rotation timer
  useEffect(() => {
    if (!currentSession?.isActive) return;

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          // Generate new QR code instead of rotating
          const newSession = createSession({
            branch: currentSession.branch,
            course: currentSession.course,
            className: currentSession.className,
            section: currentSession.section,
            batch: currentSession.batch,
            coverageRadius: currentSession.coverageRadius
          });
          setCurrentSession(prev => prev ? { ...prev, code: newSession.code, qrData: newSession.qrData } : null);
          return 180;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentSession?.isActive]);

  // Listen for recognition results
  useEffect(() => {
    const handleRecognitionResult = (event: CustomEvent) => {
      const { submissionId, sessionId, ...result } = event.detail;
      
      if (sessionId !== currentSession?.sessionId) return;

      // Find the student for this submission
      const student = mockStudents.find(s => s.name.includes('Aarav')); // Mock for demo
      
      const newSubmission: Submission = {
        submissionId,
        studentId: student?.studentId || 's1',
        sessionId,
        timestamp: result.timestamp,
        imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
        thumbnailUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face',
        matchScore: result.matchScore,
        distance: result.distance,
        liveness: result.liveness,
        status: result.status,
        reason: result.reason,
        latitude: 28.6139,
        longitude: 77.2090,
        networkInfo: 'WiFi: Campus-Network'
      };

      setSubmissions(prev => [newSubmission, ...prev]);
      
      toast({
        title: `New submission from ${student?.name || 'Student'}`,
        description: result.status === 'PRESENT' ? 'Auto-marked present' : `Flagged: ${result.reason}`,
        variant: result.status === 'PRESENT' ? 'default' : 'destructive'
      });
    };

    // @ts-ignore
    window.addEventListener('recognitionResult', handleRecognitionResult);
    // @ts-ignore
    return () => window.removeEventListener('recognitionResult', handleRecognitionResult);
  }, [currentSession]);

  const startSession = () => {
    const session = createSession({
      branch: 'CSE',
      course: 'CS101',
      className: 'CS-1A',
      section: 'A',
      batch: '2022',
      coverageRadius: 100
    });
    
    setCurrentSession(session);
    setSubmissions([]);
    setQrRotation(0);
    setTimeLeft(180);
    
    toast({
      title: "Session Started",
      description: `Code: ${session.code}`,
    });
  };

  const stopSession = () => {
    endSession();
    setCurrentSession(null);
    toast({
      title: "Session Ended",
      description: "Attendance session has been stopped",
    });
  };

  const overrideSubmission = (submissionId: string, newStatus: 'PRESENT' | 'FLAGGED') => {
    setSubmissions(prev => prev.map(s => 
      s.submissionId === submissionId 
        ? { ...s, status: newStatus }
        : s
    ));
  };

  const finalizeSession = () => {
    const presentCount = submissions.filter(s => s.status === 'PRESENT').length;
    const flaggedCount = submissions.filter(s => s.status === 'FLAGGED').length;
    const absentCount = mockStudents.length - submissions.length;

    toast({
      title: "Session Finalized",
      description: `Present: ${presentCount}, Flagged: ${flaggedCount}, Absent: ${absentCount}`,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-bg p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Teacher Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {mockTeacher.name}</p>
        </div>

        {!currentSession ? (
          // Session Setup
          <Card className="max-w-md mx-auto p-8 shadow-card">
            <h2 className="text-xl font-semibold mb-6">Start New Session</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Branch</label>
                <Select defaultValue="CSE">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CSE">Computer Science Engineering</SelectItem>
                    <SelectItem value="ECE">Electronics & Communication</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium">Course</label>
                <Select defaultValue="CS101">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CS101">CS101 - Programming Fundamentals</SelectItem>
                    <SelectItem value="CS201">CS201 - Data Structures</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Class</label>
                  <Select defaultValue="CS-1A">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CS-1A">CS-1A</SelectItem>
                      <SelectItem value="CS-1B">CS-1B</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Section</label>
                  <Select defaultValue="A">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A">Section A</SelectItem>
                      <SelectItem value="B">Section B</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Coverage Radius (meters)</label>
                <Input type="number" defaultValue="100" />
              </div>

              <Button onClick={startSession} className="w-full gradient-primary">
                <Play className="w-4 h-4 mr-2" />
                Start Session
              </Button>
            </div>
          </Card>
        ) : (
          // Active Session
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Session Info & QR */}
            <div className="lg:col-span-1 space-y-6">
              <Card className="p-6 shadow-card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Active Session</h3>
                  <Badge variant="secondary" className="animate-pulse-glow bg-success text-success-foreground">
                    LIVE
                  </Badge>
                </div>
                
                <div className="text-center mb-6">
                  <div className="mx-auto mb-4">
                    <QRCodeSVG 
                      value={currentSession.qrData}
                      size={160}
                      className="border rounded-lg"
                    />
                  </div>
                  
                  <div className="text-2xl font-mono font-bold mb-2">
                    {currentSession.code}
                  </div>
                  <div className="text-sm text-muted-foreground flex items-center justify-center gap-1">
                    <RefreshCw className="w-3 h-3" />
                    Changes in {Math.floor(timeLeft / 60)}m {timeLeft % 60}s
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Course:</span>
                    <span>{currentSession.course}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Class:</span>
                    <span>{currentSession.className}-{currentSession.section}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Radius:</span>
                    <span>{currentSession.coverageRadius}m</span>
                  </div>
                </div>

                <div className="flex gap-2 mt-6">
                  <Button variant="outline" onClick={stopSession} className="flex-1">
                    <Square className="w-4 h-4 mr-2" />
                    Stop
                  </Button>
                  <Button onClick={finalizeSession} className="flex-1">
                    Finalize
                  </Button>
                </div>
              </Card>
            </div>

            {/* Live Submissions */}
            <div className="lg:col-span-2">
              <Card className="p-6 shadow-card">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-semibold">Live Submissions</h3>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    <span className="text-sm">{submissions.length} / {mockStudents.length}</span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Time</TableHead>
                        <TableHead>Student</TableHead>
                        <TableHead>Roll No</TableHead>
                        <TableHead>Photo</TableHead>
                        <TableHead>Match</TableHead>
                        <TableHead>Distance</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {submissions.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                            Waiting for submissions...
                          </TableCell>
                        </TableRow>
                      ) : (
                        submissions.map((submission, index) => {
                          const student = mockStudents.find(s => s.studentId === submission.studentId);
                          return (
                            <TableRow 
                              key={submission.submissionId}
                              className={index === 0 ? "animate-slide-up bg-accent/20" : ""}
                            >
                              <TableCell className="text-sm">
                                {new Date(submission.timestamp).toLocaleTimeString()}
                              </TableCell>
                              <TableCell className="font-medium">
                                {student?.name || 'Unknown Student'}
                              </TableCell>
                              <TableCell>{student?.rollNo}</TableCell>
                              <TableCell>
                                <img 
                                  src={submission.thumbnailUrl}
                                  alt="Student"
                                  className="w-8 h-8 rounded-full cursor-pointer"
                                  onClick={() => setSelectedSubmission(submission)}
                                />
                              </TableCell>
                              <TableCell>
                                {submission.matchScore ? 
                                  `${(submission.matchScore * 100).toFixed(0)}%` : 
                                  '-'
                                }
                              </TableCell>
                              <TableCell>
                                {submission.distance ? 
                                  `${submission.distance.toFixed(0)}m` : 
                                  '-'
                                }
                              </TableCell>
                              <TableCell>
                                <Badge variant={
                                  submission.status === 'PRESENT' ? 'secondary' :
                                  submission.status === 'FLAGGED' ? 'destructive' :
                                  'outline'
                                } className={
                                  submission.status === 'PRESENT' ? 'bg-success text-success-foreground' :
                                  submission.status === 'FLAGGED' ? 'bg-warning text-warning-foreground' :
                                  ''
                                }>
                                  {submission.status}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex gap-1">
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setSelectedSubmission(submission)}
                                  >
                                    <Eye className="w-3 h-3" />
                                  </Button>
                                  {submission.status === 'FLAGGED' && (
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => overrideSubmission(submission.submissionId, 'PRESENT')}
                                    >
                                      <CheckCircle className="w-3 h-3" />
                                    </Button>
                                  )}
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* Submission Detail Modal */}
        <Dialog open={!!selectedSubmission} onOpenChange={() => setSelectedSubmission(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Submission Details</DialogTitle>
            </DialogHeader>
            {selectedSubmission && (
              <div className="space-y-4">
                <img 
                  src={selectedSubmission.imageUrl}
                  alt="Full submission"
                  className="w-full rounded-lg"
                />
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Match Score:</span>
                    <br />
                    {selectedSubmission.matchScore ? 
                      `${(selectedSubmission.matchScore * 100).toFixed(1)}%` : 
                      'N/A'
                    }
                  </div>
                  <div>
                    <span className="font-medium">Distance:</span>
                    <br />
                    {selectedSubmission.distance ? 
                      `${selectedSubmission.distance.toFixed(1)}m` : 
                      'N/A'
                    }
                  </div>
                  <div>
                    <span className="font-medium">Location:</span>
                    <br />
                    <MapPin className="inline w-3 h-3 mr-1" />
                    {selectedSubmission.latitude?.toFixed(4)}, {selectedSubmission.longitude?.toFixed(4)}
                  </div>
                  <div>
                    <span className="font-medium">Network:</span>
                    <br />
                    <Wifi className="inline w-3 h-3 mr-1" />
                    {selectedSubmission.networkInfo}
                  </div>
                </div>

                {selectedSubmission.reason && (
                  <div className="bg-warning/10 p-3 rounded-lg">
                    <span className="font-medium text-warning">Reason:</span>
                    <br />
                    {selectedSubmission.reason}
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Demo Controls */}
        <DemoControls sessionId={currentSession?.sessionId} />
      </div>
    </div>
  );
};

export default TeacherDashboard;