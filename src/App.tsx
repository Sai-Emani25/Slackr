import { useState, useEffect, useRef, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Settings, Zap, Dumbbell, ShieldAlert, Clock, Instagram, Twitter, MessageCircle, Gamepad2, Youtube, Music, Mail, Phone, Search, Battery, Wifi, Signal, Info, X, Activity, BarChart3, List as ListIcon, CheckCircle2, Play } from 'lucide-react';
import { usePoseDetection, POSE_CONNECTIONS, EXERCISE_INFO, ExerciseType } from './hooks/usePoseDetection.ts';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

type AppState = 'home' | 'challenge' | 'settings_menu' | 'app_view';
type ActiveApp = 'Instagram' | 'X' | 'YouTube' | 'Mail' | 'Messages' | 'Activity' | null;
type ChallengeType = 'unlock' | 'edit_system' | 'edit_duration';

type ProgressLog = {
  id: string;
  date: string;
  exercise: ExerciseType;
  count: number;
  unit: string;
};

interface AppIconProps {
  icon: ReactNode;
  label: string;
  color: string;
  onClick: () => void;
}

const AppIcon = ({ icon, label, color, onClick }: AppIconProps) => (
  <div onClick={onClick} className="flex flex-col items-center gap-1 cursor-pointer group active:scale-90 transition-transform">
    <div className={`w-14 h-14 rounded-2xl ${color} flex items-center justify-center shadow-lg group-hover:brightness-110 transition-all`}>
      {icon}
    </div>
    <span className="text-[10px] text-white font-medium">{label}</span>
  </div>
);

const MockApp = ({ type, onClose, logs = [] }: { type: ActiveApp, onClose: () => void, logs?: ProgressLog[] }) => {
  const [view, setView] = useState<'list' | 'stats'>('list');
  const [posts] = useState(() => Array.from({ length: 5 }).map((_, i) => ({
    id: i,
    user: `user_${i + 1}`,
    content: type === 'X' ? `Just finished a 20 rep challenge with #Slacker! Feeling great. ${'🔥'.repeat(i + 1)}` : `Post content ${i + 1}`,
    image: `https://picsum.photos/seed/${type}_${i}/400/400`
  })));

  const renderContent = () => {
    switch (type) {
      case 'Instagram':
        return (
          <div className="flex-1 overflow-y-auto bg-black text-white">
            <div className="p-3 border-b border-white/10 flex justify-between items-center sticky top-0 bg-black z-10">
              <span className="font-serif text-xl font-bold">Instagram</span>
              <div className="flex gap-4"><Zap size={20} /><MessageCircle size={20} /></div>
            </div>
            {posts.map(post => (
              <div key={post.id} className="mb-4">
                <div className="p-3 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 to-purple-600 p-[2px]">
                    <div className="w-full h-full rounded-full bg-black border border-black" />
                  </div>
                  <span className="text-xs font-bold">{post.user}</span>
                </div>
                <img src={post.image} className="w-full aspect-square object-cover" referrerPolicy="no-referrer" />
                <div className="p-3">
                  <div className="flex gap-4 mb-2"><Zap size={20} /><MessageCircle size={20} /></div>
                  <p className="text-xs"><span className="font-bold mr-2">{post.user}</span>No days off with Slacker!</p>
                </div>
              </div>
            ))}
          </div>
        );
      case 'X':
        return (
          <div className="flex-1 overflow-y-auto bg-black text-white">
            <div className="p-3 border-b border-white/10 sticky top-0 bg-black z-10 font-black text-xl">X</div>
            {posts.map(post => (
              <div key={post.id} className="p-4 border-b border-white/10 flex gap-3">
                <div className="w-10 h-10 rounded-full bg-zinc-800 shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center gap-1 mb-1">
                    <span className="font-bold text-sm">Fitness Bot</span>
                    <span className="text-white/40 text-xs">@bot • {post.id + 1}h</span>
                  </div>
                  <p className="text-sm leading-tight mb-3">{post.content}</p>
                  <div className="flex justify-between text-white/40"><MessageCircle size={16} /><Zap size={16} /><Search size={16} /></div>
                </div>
              </div>
            ))}
          </div>
        );
      case 'YouTube':
        return (
          <div className="flex-1 overflow-y-auto bg-black text-white">
            <div className="p-3 bg-black flex items-center gap-4 sticky top-0 z-10">
              <Youtube className="text-red-600" size={30} />
              <div className="flex-1 bg-zinc-800 h-8 rounded-full" />
            </div>
            {posts.map(post => (
              <div key={post.id} className="mb-6">
                <img src={`https://picsum.photos/seed/yt_${post.id}/640/360`} className="w-full aspect-video object-cover" referrerPolicy="no-referrer" />
                <div className="p-3 flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-zinc-800 shrink-0" />
                  <div>
                    <h3 className="text-sm font-bold line-clamp-2">How I did 50 pushups to unlock my phone #slacker</h3>
                    <p className="text-xs text-white/40 mt-1">GymVlog • 2M views • 1 day ago</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      case 'Mail':
        return (
          <div className="flex-1 overflow-y-auto bg-white text-black">
            <div className="p-4 pt-8 sticky top-0 bg-white/80 backdrop-blur-md z-10 border-b border-zinc-100">
              <h1 className="text-3xl font-black">Inbox</h1>
            </div>
            {posts.map(post => (
              <div key={post.id} className="p-4 border-b border-zinc-100 flex flex-col gap-1">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span>Slacker System</span>
                  <span className="text-blue-500">{post.id + 9}:41 AM</span>
                </div>
                <h3 className="font-bold text-sm">Daily Workout Report</h3>
                <p className="text-xs text-zinc-500 line-clamp-2">Your latest session lasted 45 minutes. You Completed 32 total reps across 3 categories...</p>
              </div>
            ))}
          </div>
        );
      case 'Messages':
        return (
          <div className="flex-1 overflow-y-auto bg-white text-black">
            <div className="p-4 pt-8 sticky top-0 bg-white/80 backdrop-blur-md z-10 border-b border-zinc-100 text-center font-bold">
              Messages
            </div>
            <div className="p-4 flex flex-col gap-4">
              <div className="bg-zinc-100 p-3 rounded-2xl self-start max-w-[80%] text-sm">Did you finish your 10 pushups yet?</div>
              <div className="bg-blue-500 text-white p-3 rounded-2xl self-end max-w-[80%] text-sm">Just about to! Slacker is keeping me honest today haha.</div>
              <div className="bg-zinc-100 p-3 rounded-2xl self-start max-w-[80%] text-sm">Nice, I set mine to 20 for the weekend.</div>
            </div>
          </div>
        )
      case 'Activity':
        const chartData = Object.keys(EXERCISE_INFO)
          .map(key => {
            const exerciseType = key as ExerciseType;
            const total = logs
              .filter(l => l.exercise === exerciseType)
              .reduce((acc, curr) => acc + curr.count, 0);
            return { 
              name: EXERCISE_INFO[exerciseType].label, 
              value: total,
              unit: EXERCISE_INFO[exerciseType].unit
            };
          })
          .filter(d => d.value > 0);

        return (
          <div className="flex-1 overflow-y-auto bg-zinc-950 text-white p-4">
            <div className="pt-8 mb-6 flex justify-between items-end">
              <div>
                <h1 className="text-3xl font-black italic tracking-tighter">GRIND LOG</h1>
                <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Digital Skeleton Archive</p>
              </div>
              <div className="flex bg-zinc-900 rounded-lg p-1">
                <button 
                  onClick={() => setView('list')}
                  className={`p-2 rounded-md transition-colors ${view === 'list' ? 'bg-zinc-800 text-neon' : 'text-white/40'}`}
                >
                  <ListIcon size={14} />
                </button>
                <button 
                  onClick={() => setView('stats')}
                  className={`p-2 rounded-md transition-colors ${view === 'stats' ? 'bg-zinc-800 text-neon' : 'text-white/40'}`}
                >
                  <BarChart3 size={14} />
                </button>
              </div>
            </div>

            {view === 'stats' ? (
              <div className="space-y-6">
                <div className="bg-zinc-900/50 p-6 rounded-3xl border border-white/5 h-64">
                   <p className="text-[10px] font-black font-mono text-neon uppercase mb-8">Overall Volume</p>
                   <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={chartData}>
                        <XAxis 
                          dataKey="name" 
                          stroke="#ffffff20" 
                          fontSize={10} 
                          tickLine={false} 
                          axisLine={false}
                          interval={0}
                        />
                        <Tooltip 
                          cursor={{ fill: '#ffffff05' }}
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="bg-zinc-900 border border-white/10 p-2 rounded-lg text-xs font-mono shadow-2xl">
                                  <p className="text-white/60 mb-1">{payload[0].payload.name}</p>
                                  <p className="text-neon font-black">{payload[0].value} {payload[0].payload.unit}</p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Bar 
                          dataKey="value" 
                          radius={[4, 4, 0, 0]}
                        >
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#00FF00' : '#ffffff'} fillOpacity={0.8} />
                          ))}
                        </Bar>
                     </BarChart>
                   </ResponsiveContainer>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center px-2">
                    <p className="text-[10px] font-black font-mono text-neon uppercase">Lifetime Breakdown</p>
                    <p className="text-[10px] font-mono text-white/20">{logs.length} SESSIONS</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {chartData.map((data, idx) => (
                      <div key={idx} className="bg-zinc-900/40 p-4 rounded-3xl border border-white/5 hover:border-neon/30 transition-colors">
                        <p className="text-[8px] font-mono text-white/40 uppercase mb-1">{data.name}</p>
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl font-black tracking-tighter tabular-nums">{data.value}</span>
                          <span className="text-[10px] text-white/20 font-mono">{data.unit}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {chartData.length === 0 && (
                  <div className="p-8 border-2 border-dashed border-white/10 rounded-3xl text-center">
                    <p className="text-xs font-mono text-white/20 uppercase">Insufficient Data for Analysis</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {logs.length === 0 ? (
                  <div className="p-8 border-2 border-dashed border-white/10 rounded-3xl text-center">
                    <p className="text-xs font-mono text-white/20 uppercase">No records found. Start the grind.</p>
                  </div>
                ) : (
                  logs.map(log => (
                    <div key={log.id} className="bg-zinc-900/50 p-4 rounded-3xl border-l-4 border-neon flex justify-between items-center group">
                      <div>
                        <p className="text-[10px] font-mono text-neon uppercase mb-1">{EXERCISE_INFO[log.exercise].label}</p>
                        <p className="text-xl font-black">{log.count}<span className="text-[10px] ml-1 text-white/40">{log.unit}</span></p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-mono text-white/20">{new Date(log.date).toLocaleDateString()}</p>
                        <p className="text-[10px] font-mono text-white/20">{new Date(log.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )
      default: return null;
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }} 
      animate={{ opacity: 1, scale: 1 }} 
      exit={{ opacity: 0, scale: 1.05 }}
      className="absolute inset-0 bg-black z-50 flex flex-col"
    >
      {renderContent()}
    </motion.div>
  );
}

export default function App() {
  const [appState, setAppState] = useState<AppState>('home');
  const [activeApp, setActiveApp] = useState<ActiveApp>(null);
  const [isSystemLocked, setIsSystemLocked] = useState(true);
  const [challengeType, setChallengeType] = useState<ChallengeType>('unlock');
  const [lockDuration, setLockDuration] = useState(30); 
  const [minUnlockReps, setMinUnlockReps] = useState(10);
  const [timeUntilLock, setTimeUntilLock] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [enabledExercises, setEnabledExercises] = useState<ExerciseType[]>(['pushup', 'squat', 'jumping_jack', 'lunge', 'plank', 'burpee']);
  const [exerciseHistory, setExerciseHistory] = useState<ExerciseType[]>([]);

  const [showTutorial, setShowTutorial] = useState(false);
  const [previewExercise, setPreviewExercise] = useState<ExerciseType | null>(null);
  const [activityLogs, setActivityLogs] = useState<ProgressLog[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const { 
    videoRef, 
    reps, 
    targetReps, 
    isDone, 
    currentExercise, 
    resetCounter, 
    poseLandmarker,
    landmarks
  } = usePoseDetection();

  // Clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Skeleton drawing
  useEffect(() => {
    if (appState === 'challenge' && canvasRef.current && videoRef.current && landmarks) {
      const ctx = canvasRef.current.getContext('2d');
      if (!ctx) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (canvas.width !== video.clientWidth || canvas.height !== video.clientHeight) {
        canvas.width = video.clientWidth;
        canvas.height = video.clientHeight;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#00FF00';
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      POSE_CONNECTIONS.forEach(({ start, end }) => {
        const startPt = landmarks[start];
        const endPt = landmarks[end];
        if (startPt && endPt && startPt.visibility > 0.5 && endPt.visibility > 0.5) {
          ctx.beginPath();
          ctx.moveTo(startPt.x * canvas.width, startPt.y * canvas.height);
          ctx.lineTo(endPt.x * canvas.width, endPt.y * canvas.height);
          ctx.stroke();
        }
      });
      ctx.fillStyle = '#FFFFFF';
      landmarks.forEach((pt: any) => {
        if (pt.visibility > 0.5) {
          ctx.beginPath();
          ctx.arc(pt.x * canvas.width, pt.y * canvas.height, 4, 0, 2 * Math.PI);
          ctx.fill();
        }
      });
    } else if (canvasRef.current && !landmarks) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  }, [landmarks, appState]);

  // Load/Save
  useEffect(() => {
    const saved = localStorage.getItem('slacker_settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      setLockDuration(parsed.lockDuration || 30);
      setMinUnlockReps(Math.max(10, parsed.minUnlockReps || 10));
      if (parsed.enabledExercises) setEnabledExercises(parsed.enabledExercises);
      if (parsed.exerciseHistory) setExerciseHistory(parsed.exerciseHistory);
    }

    const savedLogs = localStorage.getItem('slacker_activity');
    if (savedLogs) {
      setActivityLogs(JSON.parse(savedLogs));
    }
  }, []);

  const recordActivity = (exercise: ExerciseType, count: number) => {
    if (exercise === 'idle') return;
    const newLog: ProgressLog = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      exercise,
      count,
      unit: EXERCISE_INFO[exercise].unit
    };
    const updatedLogs = [newLog, ...activityLogs].slice(0, 100); // Keep last 100
    setActivityLogs(updatedLogs);
    localStorage.setItem('slacker_activity', JSON.stringify(updatedLogs));
  };

  const saveSettings = (newDuration?: number, newMinReps?: number, newExercises?: ExerciseType[], newHistory?: ExerciseType[]) => {
    const settings = {
      lockDuration: newDuration !== undefined ? newDuration : lockDuration,
      minUnlockReps: newMinReps !== undefined ? newMinReps : minUnlockReps,
      enabledExercises: newExercises !== undefined ? newExercises : enabledExercises,
      exerciseHistory: newHistory !== undefined ? newHistory : exerciseHistory,
    };
    localStorage.setItem('slacker_settings', JSON.stringify(settings));
  };

  // Lock timer
  useEffect(() => {
    if (!isSystemLocked) {
      const endTime = Date.now() + lockDuration * 60 * 1000;
      const interval = setInterval(() => {
        const remaining = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
        setTimeUntilLock(remaining);
        if (remaining <= 0) {
          setIsSystemLocked(true);
          clearInterval(interval);
        }
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setTimeUntilLock(null);
    }
  }, [isSystemLocked, lockDuration]);

  // Challenges
  useEffect(() => {
    if (isDone) {
      recordActivity(currentExercise, targetReps || 0);
      if (challengeType === 'unlock') {
        setIsSystemLocked(false);
        setAppState('home');
      } else {
        setAppState('settings_menu');
      }
    }
  }, [isDone, challengeType, currentExercise, targetReps]);

  const startChallenge = (type: ChallengeType) => {
    setChallengeType(type);
    setAppState('challenge');
    
    if (type === 'unlock') {
      const defaultPool: ExerciseType[] = ['pushup', 'squat', 'jumping_jack'];
      const basePool = enabledExercises.length > 0 ? enabledExercises : defaultPool;
      
      // Filter out exercises that appeared > 1 time in the last 4 (to allow max 2)
      // Interpretation: "cannot use the same workout variety more than 2 times in a row for the next 4 exercises"
      // We'll stick to: if count in last 4 is >= 2, skip it if possible.
      const filteredPool = basePool.filter(ex => {
        const count = exerciseHistory.filter(h => h === ex).length;
        return count < 2;
      });

      const pool = filteredPool.length > 0 ? filteredPool : basePool;
      const randomExercise = pool[Math.floor(Math.random() * pool.length)];

      // Update history
      const nextHistory = [randomExercise, ...exerciseHistory].slice(0, 4);
      setExerciseHistory(nextHistory);
      saveSettings(undefined, undefined, undefined, nextHistory);

      // Adjust target reps for Plank (seconds)
      const target = randomExercise === 'plank' ? 30 : minUnlockReps;
      resetCounter(target, randomExercise);
    } else if (type === 'edit_system') {
      resetCounter(20, 'pushup');
    } else if (type === 'edit_duration') {
      resetCounter(20, 'situp');
    }
    
    startCamera();
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: 640, height: 480 } 
      });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      console.error("Camera access denied", err);
    }
  };

  const handleAppClick = (appName?: ActiveApp) => {
    if (isSystemLocked) {
      startChallenge('unlock');
    } else if (appName) {
      setActiveApp(appName);
      setAppState('app_view');
    }
  };

  const closeApp = () => {
    setActiveApp(null);
    setAppState('home');
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center sm:p-4">
      {/* iPhone Frame - Responsive: Full screen on mobile, simulated frame on desktop */}
      <div className="relative w-full h-screen sm:w-[340px] sm:h-[680px] sm:max-h-[90vh] bg-zinc-900 sm:rounded-[50px] sm:border-[8px] sm:border-zinc-800 shadow-2xl p-4 overflow-hidden flex flex-col transition-all duration-500">
        {/* Notch - Simulated for aesthetic */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-b-2xl z-50 flex items-center justify-center gap-2">
          <div className="w-10 h-1 bg-zinc-800 rounded-full" />
          <div className="w-2 h-2 bg-zinc-800 rounded-full" />
        </div>

        {/* Status Bar */}
        <div className="flex justify-between items-center px-4 pt-2 mb-4 text-white text-[10px] font-bold z-[60]">
          <span>{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          <div className="flex items-center gap-1">
            <Signal size={10} />
            <Wifi size={10} />
            <Battery size={10} />
          </div>
        </div>

        <div className="flex-1 relative">
          <AnimatePresence mode="wait">
            {appState === 'home' && (
              <motion.div 
                key="home"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full flex flex-col"
              >
                {/* Wallpaper simulation */}
                <div className="absolute inset-0 bg-gradient-to-tr from-purple-900 to-black -m-4 z-0" />
                
                <div className="relative z-10 grid grid-cols-4 gap-4 px-2 mt-4">
                  <AppIcon icon={<Instagram size={28} className="text-white" />} color="bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500" label="Instagram" onClick={() => handleAppClick('Instagram')} />
                  <AppIcon icon={<Twitter size={28} className="text-white" />} color="bg-sky-500" label="X" onClick={() => handleAppClick('X')} />
                  <AppIcon icon={<Youtube size={28} className="text-white" />} color="bg-red-600" label="YouTube" onClick={() => handleAppClick('YouTube')} />
                  <AppIcon icon={<Gamepad2 size={28} className="text-white" />} color="bg-green-500" label="Games" onClick={() => handleAppClick()} />
                  <AppIcon icon={<Music size={28} className="text-white" />} color="bg-gradient-to-br from-pink-500 to-purple-500" label="Music" onClick={() => handleAppClick()} />
                  <AppIcon icon={<Mail size={28} className="text-white" />} color="bg-blue-500" label="Mail" onClick={() => handleAppClick('Mail')} />
                  <AppIcon icon={<MessageCircle size={28} className="text-white" />} color="bg-emerald-500" label="Messages" onClick={() => handleAppClick('Messages')} />
                  <AppIcon icon={<Activity size={28} className="text-white" />} color="bg-slacker-red" label="Activity" onClick={() => handleAppClick('Activity')} />
                  <AppIcon icon={<Settings size={28} className="text-white" />} color="bg-zinc-500" label="Settings" onClick={() => !isSystemLocked ? setAppState('settings_menu') : handleAppClick()} />
                </div>

                {/* Lock Overlay */}
                {isSystemLocked && (
                  <div className="absolute inset-x-0 bottom-32 flex flex-col items-center gap-4 z-20">
                    <motion.div 
                      animate={{ y: [0, -10, 0] }} 
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="bg-black/80 backdrop-blur-md p-6 rounded-3xl border border-slacker-red flex flex-col items-center gap-2"
                    >
                      <Lock className="text-slacker-red" size={32} />
                      <p className="text-[10px] font-black tracking-widest text-slacker-red">SLACKER ACTIVE</p>
                      <p className="text-[8px] text-white/40 uppercase">EXERCISE REQUIRED TO UNLOCK</p>
                    </motion.div>
                    <button 
                      onClick={() => startChallenge('unlock')}
                      className="bg-white text-black text-xs font-black px-6 py-3 rounded-full shadow-xl hover:bg-neon transition-colors"
                    >
                      UNLOCK SYSTEM
                    </button>
                  </div>
                )}

                {/* Active Session Info */}
                {!isSystemLocked && timeUntilLock !== null && (
                  <div className="absolute top-48 left-1/2 -translate-x-1/2 bg-black/40 backdrop-blur-sm p-4 rounded-2xl border border-neon text-center z-20 w-48">
                    <p className="text-[8px] font-mono text-neon">SESSION EXPIRES IN</p>
                    <p className="text-2xl font-black tabular-nums">
                      {Math.floor(timeUntilLock / 60)}:{(timeUntilLock % 60).toString().padStart(2, '0')}
                    </p>
                  </div>
                )}

                {/* Bottom Dock */}
                <div className="absolute bottom-6 inset-x-2 h-16 bg-white/20 backdrop-blur-xl rounded-[28px] flex items-center justify-around px-2 z-30">
                  <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center"><Phone className="text-white" size={24} /></div>
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-500"><Search size={24} /></div>
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-indigo-600 rounded-2xl flex items-center justify-center"><Zap className="text-white" size={24} /></div>
                  <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center"><Dumbbell className="text-white" size={24} /></div>
                </div>
              </motion.div>
            )}

            {appState === 'app_view' && activeApp && (
              <MockApp type={activeApp} onClose={closeApp} logs={activityLogs} />
            )}

            {appState === 'challenge' && (
              <motion.div 
                key="challenge"
                initial={{ opacity: 0, y: 100 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 100 }}
                className="absolute inset-0 bg-black z-50 flex flex-col"
              >
                <div className="relative flex-1 bg-zinc-900 rounded-3xl overflow-hidden mt-8 mb-4">
                  {!poseLandmarker && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/80 z-20 text-center p-4">
                      <Dumbbell className="animate-spin text-neon" size={32} />
                      <p className="font-mono text-[10px] text-neon uppercase tracking-tighter">PREPARING DIGITAL SKELETON engine...</p>
                    </div>
                  )}
                  <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover scale-x-[-1]" />
                  <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover scale-x-[-1] pointer-events-none" />
                  
                  {/* Rep Success Flash */}
                  <motion.div 
                    key={`flash-${reps}`}
                    initial={{ opacity: 0 }}
                    animate={reps > 0 ? { opacity: [0, 0.3, 0] } : {}}
                    transition={{ duration: 0.4 }}
                    className="absolute inset-0 border-8 border-neon pointer-events-none z-10"
                  />

                  {/* Rep Success Icon Pop */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                    <motion.div
                      key={`pop-${reps}`}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={reps > 0 ? { scale: [0, 1.5, 1], opacity: [0, 1, 0] } : {}}
                      transition={{ duration: 0.6, ease: "backOut" }}
                      className="text-neon"
                    >
                      <CheckCircle2 size={80} />
                    </motion.div>
                  </div>
                  
                  <div className="absolute top-4 left-4 right-4 bg-black/60 backdrop-blur-sm p-4 rounded-2xl border-l-4 border-neon flex justify-between items-start">
                    <div>
                      <p className="text-[10px] font-mono text-neon uppercase mb-1">{EXERCISE_INFO[currentExercise].label} CHALLENGE</p>
                      <p className="text-3xl font-black tabular-nums flex items-baseline">
                        <motion.span 
                          key={reps}
                          initial={{ scale: 1.5, color: '#00FF00' }}
                          animate={{ scale: 1, color: '#FFFFFF' }}
                          className="inline-block"
                        >
                          {reps}
                        </motion.span>
                        <span className="text-sm font-normal text-white/60 ml-1">{EXERCISE_INFO[currentExercise].unit}</span>
                        <span className="text-white/20 mx-2">/</span>
                        {targetReps}<span className="text-sm font-normal text-white/20 ml-1">{EXERCISE_INFO[currentExercise].unit}</span>
                      </p>
                      <p className="text-[8px] font-medium text-white/40 italic">{EXERCISE_INFO[currentExercise].instruction}</p>
                    </div>
                    <button 
                      onClick={() => setShowTutorial(true)}
                      className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-white"
                    >
                      <Info size={18} />
                    </button>
                  </div>

                  <AnimatePresence>
                    {(showTutorial || previewExercise) && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/95 z-[100] flex flex-col p-6 overflow-y-auto"
                      >
                        {(() => {
                          const tutorialExercise = previewExercise || currentExercise;
                          return (
                            <>
                              <div className="flex justify-between items-center mb-6">
                                <h3 className="text-2xl font-black text-white italic">
                                  {previewExercise ? EXERCISE_INFO[previewExercise].label.toUpperCase() : 'HOW TO GRIND'}
                                </h3>
                                <button 
                                  onClick={() => {
                                    setShowTutorial(false);
                                    setPreviewExercise(null);
                                  }}
                                  className="bg-white/10 p-2 rounded-full text-white"
                                >
                                  <X size={20} />
                                </button>
                              </div>

                              <div className="space-y-6">
                                <div className="rounded-2xl overflow-hidden border border-white/10 aspect-video bg-zinc-900 border-neon/20 border-2 shadow-[0_0_20px_rgba(0,255,0,0.1)]">
                                  {EXERCISE_INFO[tutorialExercise].videoUrl ? (
                                    <video 
                                      src={EXERCISE_INFO[tutorialExercise].videoUrl}
                                      autoPlay 
                                      loop 
                                      muted 
                                      playsInline 
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <img 
                                      src={EXERCISE_INFO[tutorialExercise].demoImage} 
                                      alt={EXERCISE_INFO[tutorialExercise].label}
                                      className="w-full h-full object-cover"
                                      referrerPolicy="no-referrer"
                                    />
                                  )}
                                </div>
                                
                                <div className="space-y-4">
                                  <div className="p-4 bg-white/5 rounded-2xl border-l-2 border-neon">
                                    <p className="text-[10px] font-mono text-neon uppercase mb-1">Movement Guide</p>
                                    <p className="text-sm text-white/80 leading-relaxed font-medium">
                                      {EXERCISE_INFO[tutorialExercise].tutorial}
                                    </p>
                                  </div>

                                  <div className="p-4 bg-white/5 rounded-2xl border-l-2 border-white">
                                    <p className="text-[10px] font-mono text-white uppercase mb-1">Tracking Logic</p>
                                    <p className="text-[10px] text-white/60 leading-relaxed font-mono">
                                      The Slacker AI Skeleton engine detects specific landmark coordinates. Ensure your full body is in frame for maximum accuracy during the {EXERCISE_INFO[tutorialExercise].label} challenge.
                                    </p>
                                  </div>
                                </div>

                                <button 
                                  onClick={() => {
                                    setShowTutorial(false);
                                    setPreviewExercise(null);
                                  }}
                                  className="w-full py-4 bg-neon text-black font-black rounded-2xl text-sm uppercase tracking-widest mt-4 hover:bg-white transition-colors"
                                >
                                  {previewExercise ? 'CLOSE PREVIEW' : 'I GOT IT'}
                                </button>
                              </div>
                            </>
                          );
                        })()}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="p-4 bg-zinc-900/50 rounded-3xl border-l-4 border-white mb-8">
                  <h2 className="text-xl font-black tracking-tight leading-none mb-1">REGAIN CONTROL</h2>
                  <p className="text-[10px] font-mono text-white/40">SKELETON TRACKING ACTIVE. COMPLETE THE GRIND.</p>
                </div>

                <button 
                  onClick={() => setAppState('home')} 
                  className="text-[10px] font-mono text-white/20 hover:text-slacker-red transition-colors text-center pb-8 uppercase"
                >
                  [ ABORT ATTEMPT ]
                </button>
              </motion.div>
            )}

            {appState === 'settings_menu' && (
              <motion.div 
                key="settings"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="h-full bg-white rounded-3xl p-6 flex flex-col z-50"
              >
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-2 bg-black rounded-xl text-white"><Settings size={24} /></div>
                  <h2 className="text-2xl font-black uppercase tracking-tighter">Settings</h2>
                </div>

                <div className="space-y-10 flex-1">
                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Lock Window</label>
                      <span className="text-2xl font-black">{lockDuration}m</span>
                    </div>
                    <input 
                      type="range" min="1" max="120" value={lockDuration} 
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setLockDuration(val);
                        saveSettings(val);
                      }}
                      className="w-full h-2 bg-zinc-200 rounded-full appearance-none accent-black"
                    />
                  </div>

                  <div className="space-y-4">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400">Rep Requirement</label>
                    <div className="flex items-center gap-4">
                      <input 
                        type="number" min="10" value={minUnlockReps} 
                        onChange={(e) => {
                          const val = Math.max(10, parseInt(e.target.value) || 10);
                          setMinUnlockReps(val);
                          saveSettings(undefined, val);
                        }}
                        className="w-20 bg-black text-white p-3 text-xl font-black rounded-xl text-center"
                      />
                      <div className="text-[10px] font-bold text-slacker-red">BASE REPS<br/><span className="text-[8px] opacity-40">MINIMUM 10</span></div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400">Unlock Rotation</label>
                    <div className="flex flex-wrap gap-2">
                      {(['pushup', 'squat', 'jumping_jack', 'lunge', 'plank', 'burpee'] as ExerciseType[]).map(ex => {
                        const isEnabled = enabledExercises.includes(ex);
                        return (
                          <div key={ex} className="flex items-center gap-1">
                            <button
                              onClick={() => {
                                let next: ExerciseType[];
                                if (isEnabled) {
                                  next = enabledExercises.filter(e => e !== ex);
                                  if (next.length === 0) next = [ex]; // Keep at least one
                                } else {
                                  next = [...enabledExercises, ex];
                                }
                                setEnabledExercises(next);
                                saveSettings(undefined, undefined, next);
                              }}
                              className={`px-3 py-2 rounded-xl text-[10px] font-black tracking-tighter transition-all ${
                                isEnabled 
                                  ? 'bg-neon text-black border-neon border-2' 
                                  : 'bg-zinc-100 text-zinc-400 border-zinc-100 border-2'
                              }`}
                            >
                              {EXERCISE_INFO[ex].label.toUpperCase()}
                            </button>
                            <button 
                              onClick={() => setPreviewExercise(ex)}
                              className="p-2 bg-zinc-100 rounded-xl text-zinc-400 hover:text-black transition-colors"
                            >
                              <Play size={10} fill="currentColor" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-zinc-100 font-mono text-[8px] text-zinc-400 uppercase">
                    <button onClick={() => startChallenge('edit_system')} className="p-3 border border-zinc-200 rounded-xl hover:bg-zinc-50 flex items-center gap-2">
                       <ShieldAlert size={12} /> System Admin
                    </button>
                    <button onClick={() => startChallenge('edit_duration')} className="p-3 border border-zinc-200 rounded-xl hover:bg-zinc-50 flex items-center gap-2">
                       <Clock size={12} /> Timeout Logic
                    </button>
                  </div>
                </div>

                <button 
                  onClick={() => setAppState('home')}
                  className="w-full bg-black text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-neon hover:text-black transition-colors"
                >
                  SAVE & EXIT
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Home Indicator */}
        <div className="w-24 h-1 bg-white/30 rounded-full mx-auto mb-2 mt-4 cursor-pointer hover:bg-white/60 transition-colors z-[70]" onClick={closeApp} />
      </div>

      {/* External Screen Labels */}
      <div className="fixed top-8 left-8 flex flex-col gap-2 pointer-events-none opacity-20">
        <p className="text-neon font-mono text-[10px] tracking-thinnest">SLACKER_V0.5.1</p>
        <p className="text-white font-mono text-[10px]">AUTH_MODE: BIOMETRIC_SKELETON</p>
      </div>
    </div>
  );
}
