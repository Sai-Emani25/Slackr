import { useEffect, useRef, useState, useCallback } from 'react';
import { PoseLandmarker, FilesetResolver, PoseLandmarkerResult } from '@mediapipe/tasks-vision';

export type ExerciseType = 'pushup' | 'situp' | 'squat' | 'jumping_jack' | 'lunge' | 'plank' | 'burpee' | 'idle';

export const EXERCISE_INFO: Record<ExerciseType, { label: string; instruction: string; unit: string; tutorial: string; demoImage: string; videoUrl: string }> = {
  pushup: { 
    label: 'Pushups', 
    instruction: 'Touch your nose to the ground', 
    unit: 'reps',
    tutorial: 'Start in a plank position. Lower your body until your chest or nose nearly touches the floor, then push back up.',
    demoImage: 'https://picsum.photos/seed/pushup_tutorial/400/250',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-man-doing-push-ups-in-the-gym-23424-large.mp4'
  },
  situp: { 
    label: 'Situps', 
    instruction: 'Sit all the way up', 
    unit: 'reps',
    tutorial: 'Lie on your back with knees bent. Use your core to lift your upper body until your chest meets your knees.',
    demoImage: 'https://picsum.photos/seed/situp_tutorial/400/250',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-young-man-doing-crunches-at-the-gym-23425-large.mp4'
  },
  squat: { 
    label: 'Squats', 
    instruction: 'Drop your hips below your knees', 
    unit: 'reps',
    tutorial: 'Stand with feet shoulder-width apart. Lower your hips as if sitting in a chair, keeping your back straight.',
    demoImage: 'https://picsum.photos/seed/squat_tutorial/400/250',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-man-doing-squats-in-the-gym-23432-large.mp4'
  },
  jumping_jack: { 
    label: 'Jumping Jacks', 
    instruction: 'Hands above your head', 
    unit: 'reps',
    tutorial: 'Jump while spreading your legs and raising your arms above your head. Return to a standing position.',
    demoImage: 'https://picsum.photos/seed/jumping_jack_tutorial/400/250',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-athlete-man-doing-jumping-jacks-42145-large.mp4'
  },
  lunge: { 
    label: 'Lunges', 
    instruction: 'Back knee close to the floor', 
    unit: 'reps',
    tutorial: 'Step forward with one leg and lower your hips until both knees are bent at a 90-degree angle.',
    demoImage: 'https://picsum.photos/seed/lunge_tutorial/400/250',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-man-doing-lunges-in-the-gym-23434-large.mp4'
  },
  plank: { 
    label: 'Plank', 
    instruction: 'Hold a flat, horizontal line', 
    unit: 's',
    tutorial: 'Maintain a push-up position but hold it still. Your body should form a straight, horizontal line.',
    demoImage: 'https://picsum.photos/seed/plank_tutorial/400/250',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-man-holding-a-plank-on-a-yoga-mat-23436-large.mp4'
  },
  burpee: { 
    label: 'Burpees', 
    instruction: 'Drop to floor, then jump up', 
    unit: 'reps',
    tutorial: 'Drop into a squat, kick your feet back into a plank, do a push-up, jump back to squat, then jump into the air.',
    demoImage: 'https://picsum.photos/seed/burpee_tutorial/400/250',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-man-doing-burpees-in-the-gym-23437-large.mp4'
  },
  idle: { label: 'Ready', instruction: 'Stand in frame', unit: '', tutorial: '', demoImage: '', videoUrl: '' }
};

export const POSE_CONNECTIONS = [
  { start: 11, end: 12 }, { start: 11, end: 13 }, { start: 13, end: 15 },
  { start: 12, end: 14 }, { start: 14, end: 16 }, { start: 11, end: 23 },
  { start: 12, end: 24 }, { start: 23, end: 24 }, { start: 23, end: 25 },
  { start: 25, end: 27 }, { start: 24, end: 26 }, { start: 26, end: 28 },
  { start: 27, end: 29 }, { start: 28, end: 30 }, { start: 29, end: 31 },
  { start: 30, end: 32 }, { start: 27, end: 31 }, { start: 28, end: 32 }
];

export function usePoseDetection() {
  const [poseLandmarker, setPoseLandmarker] = useState<PoseLandmarker | null>(null);
  const [reps, setReps] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [targetReps, setTargetReps] = useState<number | null>(null);
  const [currentExercise, setCurrentExercise] = useState<ExerciseType>('idle');
  const [landmarks, setLandmarks] = useState<any[] | null>(null);
  
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastVideoTimeRef = useRef(-1);
  const stateRef = useRef<'up' | 'down'>('up');
  const plankTimerRef = useRef<number | null>(null);
  const baseHeadYRef = useRef<number | null>(null);

  useEffect(() => {
    async function init() {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
      );
      const landmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task`,
          delegate: "GPU"
        },
        runningMode: "VIDEO",
        numPoses: 1
      });
      setPoseLandmarker(landmarker);
    }
    init();
  }, []);

  const resetCounter = useCallback((target: number, type: ExerciseType) => {
    setReps(0);
    setTargetReps(target);
    setCurrentExercise(type);
    setIsDone(false);
    stateRef.current = 'up';
    plankTimerRef.current = null;
    baseHeadYRef.current = null;
  }, []);

  const calculateAngle = (a: any, b: any, c: any) => {
    const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
    let angle = Math.abs((radians * 180.0) / Math.PI);
    if (angle > 180.0) angle = 360 - angle;
    return angle;
  };

  const processResult = useCallback((result: PoseLandmarkerResult) => {
    if (!result.landmarks || result.landmarks.length === 0) {
      setLandmarks(null);
      return;
    }

    const currentLandmarks = result.landmarks[0];
    setLandmarks(currentLandmarks);

    if (!targetReps || currentExercise === 'idle') return;

    // Helper to check if key points are visible
    const isVisible = (...indices: number[]) => indices.every(idx => currentLandmarks[idx] && currentLandmarks[idx].visibility > 0.5);
    
    if (currentExercise === 'pushup') {
      if (!isVisible(0, 11, 12, 15, 16)) return;
      const nose = currentLandmarks[0];
      const shoulderY = (currentLandmarks[11].y + currentLandmarks[12].y) / 2;
      const wristY = (currentLandmarks[15].y + currentLandmarks[16].y) / 2;
      
      // Use relative distance to handle different distances from camera
      const torsoHeight = Math.abs(shoulderY - (currentLandmarks[23].y + currentLandmarks[24].y) / 2);
      const dist = Math.abs(wristY - nose.y);
      const normalizedDist = dist / (torsoHeight || 1);
      
      if (stateRef.current === 'up' && normalizedDist < 0.25) {
        stateRef.current = 'down';
      } else if (stateRef.current === 'down' && normalizedDist > 0.55) {
        stateRef.current = 'up';
        incrementReps();
      }
    } else if (currentExercise === 'situp') {
      if (!isVisible(11, 12, 23, 24, 25, 26)) return;
      
      const shoulder = { x: (currentLandmarks[11].x + currentLandmarks[12].x)/2, y: (currentLandmarks[11].y + currentLandmarks[12].y)/2 };
      const hip = { x: (currentLandmarks[23].x + currentLandmarks[24].x)/2, y: (currentLandmarks[23].y + currentLandmarks[24].y)/2 };
      const knee = { x: (currentLandmarks[25].x + currentLandmarks[26].x)/2, y: (currentLandmarks[25].y + currentLandmarks[26].y)/2 };
      
      const angle = calculateAngle(shoulder, hip, knee);
      
      if (stateRef.current === 'up' && angle > 110) { // Lying back
        stateRef.current = 'down';
      } else if (stateRef.current === 'down' && angle < 60) { // Sitting up
        stateRef.current = 'up';
        incrementReps();
      }
    } else if (currentExercise === 'squat') {
      if (!isVisible(23, 24, 25, 26, 27, 28)) return;
      
      const hip = { x: (currentLandmarks[23].x + currentLandmarks[24].x)/2, y: (currentLandmarks[23].y + currentLandmarks[24].y)/2 };
      const knee = { x: (currentLandmarks[25].x + currentLandmarks[26].x)/2, y: (currentLandmarks[25].y + currentLandmarks[26].y)/2 };
      const ankle = { x: (currentLandmarks[27].x + currentLandmarks[28].x)/2, y: (currentLandmarks[27].y + currentLandmarks[28].y)/2 };
      
      const angle = calculateAngle(hip, knee, ankle);
      
      if (stateRef.current === 'up' && angle < 100) { // Deep squat
        stateRef.current = 'down';
      } else if (stateRef.current === 'down' && angle > 150) { // Standing
        stateRef.current = 'up';
        incrementReps();
      }
    } else if (currentExercise === 'jumping_jack') {
      if (!isVisible(0, 15, 16)) return;
      const leftWrist = currentLandmarks[15];
      const rightWrist = currentLandmarks[16];
      const headTop = currentLandmarks[0];
      
      const handsAboveHead = leftWrist.y < headTop.y && rightWrist.y < headTop.y;
      
      if (stateRef.current === 'up' && handsAboveHead) {
        stateRef.current = 'down';
      } else if (stateRef.current === 'down' && !handsAboveHead) {
        stateRef.current = 'up';
        incrementReps();
      }
    } else if (currentExercise === 'lunge') {
      if (!isVisible(23, 24, 25, 26, 27, 28)) return;
      
      const leftAngle = calculateAngle(currentLandmarks[23], currentLandmarks[25], currentLandmarks[27]);
      const rightAngle = calculateAngle(currentLandmarks[24], currentLandmarks[26], currentLandmarks[28]);
      const minAngle = Math.min(leftAngle, rightAngle);
      
      if (stateRef.current === 'up' && minAngle < 100) {
        stateRef.current = 'down';
      } else if (stateRef.current === 'down' && minAngle > 150) {
        stateRef.current = 'up';
        incrementReps();
      }
    } else if (currentExercise === 'plank') {
      if (!isVisible(11, 12, 23, 24, 25, 26)) return;
      
      const shoulderY = (currentLandmarks[11].y + currentLandmarks[12].y) / 2;
      const hipY = (currentLandmarks[23].y + currentLandmarks[24].y) / 2;
      const kneeY = (currentLandmarks[25].y + currentLandmarks[26].y) / 2;
      
      // Straight line check
      const lineDev = Math.abs(shoulderY - hipY) + Math.abs(hipY - kneeY);
      const isHorizontal = lineDev < 0.15;
      const isLow = shoulderY > 0.5;

      if (isHorizontal && isLow) {
        const now = Date.now();
        if (!plankTimerRef.current) {
          plankTimerRef.current = now;
        } else if (now - plankTimerRef.current >= 1000) {
          incrementReps();
          plankTimerRef.current = now;
        }
      } else {
        plankTimerRef.current = null;
      }
    } else if (currentExercise === 'burpee') {
      if (!isVisible(0, 11, 12)) return;
      const noseY = currentLandmarks[0].y;
      const shoulderY = (currentLandmarks[11].y + currentLandmarks[12].y) / 2;
      
      if (baseHeadYRef.current === null) {
        baseHeadYRef.current = noseY;
      }

      const isDown = shoulderY > 0.65; 
      const isJumping = noseY < (baseHeadYRef.current - 0.08); 

      if (stateRef.current === 'up' && isDown) {
        stateRef.current = 'down';
      } else if (stateRef.current === 'down' && isJumping) {
        stateRef.current = 'up';
        incrementReps();
      }
    }
  }, [currentExercise, targetReps, calculateAngle]);

  const incrementReps = () => {
    setReps(prev => {
      const next = prev + 1;
      if (targetReps && next >= targetReps) setIsDone(true);
      return next;
    });
  };

  useEffect(() => {
    let animationFrameId: number;
    const detect = () => {
      if (poseLandmarker && videoRef.current && videoRef.current.readyState >= 2) {
        const startTimeMs = performance.now();
        if (videoRef.current.currentTime !== lastVideoTimeRef.current) {
          lastVideoTimeRef.current = videoRef.current.currentTime;
          const poseLandmarkerResult = poseLandmarker.detectForVideo(videoRef.current, startTimeMs);
          processResult(poseLandmarkerResult);
        }
      }
      animationFrameId = requestAnimationFrame(detect);
    };
    if (poseLandmarker) detect();
    return () => cancelAnimationFrame(animationFrameId);
  }, [poseLandmarker, processResult]);

  return {
    videoRef, reps, targetReps, isDone, currentExercise, resetCounter, poseLandmarker, landmarks
  };
}
