# CampusAttend Demo Script

## Overview
This prototype demonstrates a complete QR + selfie attendance system with teacher dashboard and student mobile interface. The system simulates real-time processing with configurable outcomes for presentation purposes.

## Demo Flow (5-7 minutes)

### 1. Introduction (30 seconds)
- **Start at**: Main landing page (`/`)
- **Say**: "CampusAttend is an innovative attendance system that combines QR codes with selfie verification"
- **Show**: Three interface options - Teacher Dashboard, Student App, Demo Controls

### 2. Teacher Dashboard Setup (1 minute)
- **Click**: "Open Teacher View" 
- **Show**: Session setup form with class selection
- **Say**: "Teachers can quickly set up sessions by selecting their class and coverage radius"
- **Action**: Click "Start Session" with default values
- **Result**: Active session with rotating QR code and unique 6-character code

### 3. QR Code & Real-time Features (45 seconds)
- **Point out**: 
  - Rotating QR code (updates every 20 seconds)
  - Human-readable code (e.g., "K9XF-7Q")
  - Live dashboard waiting for submissions
  - Session controls (Stop/Finalize)
- **Say**: "The QR rotates for security, and the dashboard updates in real-time"

### 4. Demo Controls Setup (30 seconds)
- **Show**: Demo Controls panel (bottom-right)
- **Explain**: "For this demo, we can configure different recognition outcomes"
- **Set**: Recognition outcome to "Match" 
- **Set**: Delay to 3 seconds
- **Say**: "This simulates various real-world scenarios"

### 5. Student Mobile Experience (2 minutes)
- **Open new tab**: Navigate to `/student`
- **Show**: Mobile-optimized interface
- **Demo**: Student selection dropdown (for testing)
- **Action**: 
  1. Enter the session code from teacher dashboard OR click "Scan QR Code"
  2. Click "Continue" → Camera interface opens
  3. Show watermark overlay with code, roll number, timestamp
  4. Click "Take Photo" → Capture with visible watermark
  5. Toggle location/network permissions
  6. Click "Submit"

### 6. Real-time Processing (1 minute)
- **Switch back**: To teacher dashboard
- **Watch**: New submission appears in real-time with:
  - Student name and photo thumbnail
  - Match score (85-95%)
  - Distance from location
  - Auto-approved status (green "PRESENT" badge)
- **Show**: Submission detail modal by clicking thumbnail
- **Point out**: Full metadata (location, network, timestamps)

### 7. Flagged Scenarios Demo (1.5 minutes)
- **Change**: Demo controls to "Low Score"
- **Repeat**: Student submission process
- **Show**: 
  - Flagged submission (yellow "FLAGGED" badge)
  - Low match score (45-60%)
  - Teacher override capability
- **Demo**: Click override button → Changes to "PRESENT"
- **Try**: "Far Distance" outcome → Show radius violation
- **Try**: "No Face" outcome → Show detection failure

### 8. Batch Simulation & Finalization (45 seconds)
- **Click**: "Simulate 3 Submissions" in demo controls
- **Watch**: Multiple submissions appear with different outcomes
- **Show**: Live updates and mixed statuses
- **Action**: Click "Finalize Session"
- **Result**: Summary toast with counts (Present/Flagged/Absent)

### 9. Closing (30 seconds)
- **Summarize**: Key features demonstrated
- **Highlight**: Real-time processing, security features, teacher controls
- **Mention**: Scalable for large classes, mobile-optimized student experience

## Key Demo Points to Emphasize

### Security Features
- Rotating QR codes prevent screenshot sharing
- Watermarked selfies with timestamps
- Location verification within radius
- Liveness detection simulation

### User Experience
- Simple code entry for students
- Real-time teacher dashboard
- Mobile-optimized interfaces
- Clear status indicators

### Administrative Control
- Teacher override capabilities
- Bulk approval options
- Detailed audit trails
- Session management

## Technical Highlights
- WebSocket-like real-time updates
- Presigned URL uploads (simulated)
- Face recognition pipeline (mocked)
- Responsive design for mobile/desktop

## Backup Talking Points
If technical issues arise:
- Explain the mock architecture
- Discuss production considerations
- Show static screenshots
- Walk through the user flow conceptually

## Demo URLs
- **Landing**: `/`
- **Teacher**: `/teacher` 
- **Student**: `/student`

## Tips for Smooth Demo
1. Have teacher session started before showing student flow
2. Keep demo controls visible for quick outcome changes
3. Show mobile view in browser developer tools if needed
4. Prepare backup screenshots for critical moments
5. Practice the 5-minute version for time constraints