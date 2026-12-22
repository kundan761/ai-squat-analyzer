# AI-Powered Squat Analyzer

## 1. Project Overview

The AI-Powered Barbell Squat Analyzer is a web-based application that analyzes squat exercise videos using computer vision and pose estimation.

The system detects human body landmarks, calculates joint angles, identifies squat repetitions, and provides basic technique assessments and recommendations.

The project aims to help users understand their squat movement and identify potential technique improvements.

## 2. Technologies Used

### Frontend
- React
- TypeScript
- Vite
- MediaPipe Tasks Vision
- HTML5 Video and Canvas API
- CSS

### Backend
- Node.js
- Express.js
- TypeScript
- Multer for video uploads
- Zod for request validation
- JSON-based local storage

## 3. Main Features

- Upload squat videos in supported video formats.
- Preview uploaded videos.
- Detect body landmarks using MediaPipe Pose Landmarker.
- Calculate knee joint angles and torso inclination.
- Detect squat phases: standing, descending, bottom, and ascending.
- Count completed squat repetitions.
- Record repetition duration and movement measurements.
- Evaluate squat depth, repetition consistency, and duration.
- Display technique feedback and recommendations.
- Save assessment results.
- Export assessment results as a PDF report.

## 4. System Architecture

The application follows a client-server architecture.

**Frontend:** Handles video selection, video playback, pose detection, landmark visualization, angle calculation, repetition detection, and presentation of assessment results.

**Backend:** Handles video uploads, request validation, technique assessment, and storage and retrieval of assessment reports.

**Pose Detection:** MediaPipe Tasks Vision runs in the browser to detect body landmarks from video frames.

**Assessment Engine:** A TypeScript-based rules engine evaluates the measurements and generates feedback.

## 5. How the Application Works

1. The user uploads a squat video.
2. The frontend displays the video.
3. MediaPipe detects body landmarks in video frames.
4. The application calculates relevant joint angles.
5. The repetition detector identifies squat movement phases.
6. Completed repetitions and their measurements are collected.
7. The measurements are submitted to the backend.
8. The assessment engine evaluates the available measurements.
9. The results and recommendations are displayed and saved.
10. The user can export the assessment as a PDF report.

## 6. Installation and Execution

### Prerequisites
- Node.js
- npm

### Start the Backend

```bash
cd server
npm install
npm run dev
```

The backend normally runs at:

`http://localhost:5000`

Health-check endpoint:

`http://localhost:5000/api/health`

### Start the Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL provided by Vite, normally:

`http://localhost:5173`

## 7. Assessment Criteria

The current assessment engine considers:

- Squat depth using the measured knee angle.
- Repetition consistency using repetition duration.
- Repetition duration.
- Torso inclination as an additional measurement for review.

The system does not treat every measurement as a definitive pass/fail criterion. Measurements that cannot be reliably assessed are identified accordingly.

## 8. Limitations

- Pose estimation accuracy depends on video quality, lighting, camera position, and visibility of the person.
- A two-dimensional side-view analysis cannot reliably assess every aspect of squat technique.
- Knee angles are projected measurements and are not equivalent to complete three-dimensional joint analysis.
- Torso inclination is provided as a measurement, not a universal indicator of correct technique.
- Barbell position and other equipment-related details are not automatically validated by the pose detector.
- The system does not measure muscle activation or diagnose injuries.

## 9. Future Improvements

Possible extensions include:
- Three-dimensional pose analysis.
- More reliable barbell tracking.
- Additional camera-angle support.
- More detailed technique criteria.
- Improved assessment accuracy using validated reference data.

## 10. Conclusion

This project demonstrates how computer vision, pose estimation, and rule-based analysis can be combined to develop an exercise analysis application.

It provides automated repetition detection, basic movement measurements, and understandable technique feedback through a web interface.