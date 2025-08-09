"use client"

import React, { useState, useEffect, createContext, useContext } from "react";
// Import Firebase modules for authentication and app initialization
import { initializeApp, FirebaseApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

// --- Firebase Configuration (IMPORTANT: Replace with your actual Firebase config) ---
// You will get this from your Firebase project settings (Project settings -> General -> Your apps -> Firebase SDK snippet -> Config)
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// --- Context for Authentication ---
interface AuthContextType {
  currentUser: FirebaseUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth Provider Component
const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });
    return unsubscribe; // Cleanup subscription on unmount
  }, []);

  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signup = async (email: string, password: string) => {
    await createUserWithEmailAndPassword(auth, email, password);
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ currentUser, loading, login, signup, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// Hook to use AuthContext
const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// --- Custom Message Box (replacing console.log) ---
// For a better UI, you'd expand this into a proper notification component
const showMessage = (message: string) => {
  console.log(message); // Still using console.log for now
  // alert(message); // Do NOT use alert() in production apps
};

interface User {
  name: string;
  xp: number;
  level: number;
  streak: number;
  badges: string[];
}

interface Course {
  id: string;
  title: string;
  minutes: number;
  description: string;
  badge: string;
  icon: string;
}

interface Question {
  q: string;
  options: string[];
  a: number;
}

const sampleCourses: Course[] = [
  {
    id: "c1",
    title: "What is AI?",
    minutes: 5,
    description: "Understand AI basics and where you use it every day.",
    badge: "AI Explorer",
    icon: "🧠",
  },
  {
    id: "c2",
    title: "AI in Daily Life",
    minutes: 6,
    description: "Discover everyday applications of AI and how they help.",
    badge: "Everyday AI",
    icon: "🏠",
  },
  {
    id: "c3",
    title: "Responsible AI & Bias",
    minutes: 7,
    description: "Learn about fairness, bias, and how to think critically about AI.",
    badge: "Ethics Ambassador",
    icon: "⚖️",
  },
];

// --- Login/Register Modal Component ---
const AuthModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { login, signup } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (isLogin) {
        await login(email, password);
        showMessage("Logged in successfully!");
      } else {
        await signup(email, password);
        showMessage("Signed up successfully! You are now logged in.");
      }
      onClose();
    } catch (err: any) {
      setError(err.message);
      showMessage(`Authentication Error: ${err.message}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md transform scale-95 animate-scale-in">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-gray-900">{isLogin ? 'Login' : 'Sign Up'}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-lg">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">{isLogin ? 'Email or Username' : 'Email'}</label>
            <input
              type="email" // Type is still email for Firebase
              id="email"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              placeholder={isLogin ? "Enter your email or username" : "your@example.com"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              id="password"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
          <button
            type="submit"
            className="w-full px-5 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl text-lg font-semibold shadow-md hover:from-indigo-600 hover:to-purple-700 transform hover:-translate-y-0.5 transition-all duration-200"
          >
            {isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>
        <div className="mt-6 text-center text-gray-600">
          {isLogin ? (
            <p>Don't have an account? <button onClick={() => setIsLogin(false)} className="text-indigo-600 font-medium hover:underline">Sign Up</button></p>
          ) : (
            <p>Already have an account? <button onClick={() => setIsLogin(true)} className="text-indigo-600 font-medium hover:underline">Login</button></p>
          )}
        </div>
      </div>
    </div>
  );
};


// --- Main HomePage Component ---
export default function HomePageWrapper() {
  return (
    <AuthProvider>
      <HomePageContent />
    </AuthProvider>
  );
}

function HomePageContent() {
  const { currentUser, logout } = useAuth();
  const [user, setUser] = useState<User>({
    name: "Guest Learner",
    xp: 0,
    level: 1,
    streak: 0,
    badges: [],
  });

  const [selectedCourse, setSelectedCourse] = useState<Course>(sampleCourses[0]);
  const [showLesson, setShowLesson] = useState(false);
  const [completedLessons, setCompletedLessons] = useState<{ [key: string]: boolean }>({});
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Update user state based on Firebase Auth user
  useEffect(() => {
    if (currentUser) {
      setUser((prevUser) => ({
        ...prevUser,
        name: currentUser.displayName || currentUser.email || "Authenticated User",
        // In a real app, load XP, level, etc. from Firestore here for this user
      }));
      // Load user-specific progress (if stored in a database like Firestore)
      // For now, local storage is still used for XP/badges for simplicity, but it won't be linked to Firebase user
    } else {
      // Reset to guest if logged out
      setUser({ name: "Guest Learner", xp: 0, level: 1, streak: 0, badges: [] });
    }
  }, [currentUser]);

  useEffect(() => {
    // Load saved progress from localStorage (if not using a database for user-specific data)
    const saved = localStorage.getItem("ai-lite-progress");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Only load if not authenticated, or if you plan to merge with authenticated data
        if (!currentUser) {
            setUser(parsed.user);
        }
        setCompletedLessons(parsed.completed || {});
      } catch (error) {
        console.error("Failed to parse local storage data:", error);
      }
    }
  }, [currentUser]); // Re-run when currentUser changes to load relevant data

  useEffect(() => {
    // Save progress to localStorage
    localStorage.setItem("ai-lite-progress", JSON.stringify({ user, completed: completedLessons }));
    // In a real app, if authenticated, you'd save to Firestore here:
    // if (currentUser) { saveUserDataToFirestore(currentUser.uid, { user, completedLessons }); }
  }, [user, completedLessons, currentUser]);

  const earnXP = (amount: number) => {
    setUser((u) => {
      const nextXP = u.xp + amount;
      const nextLevel = Math.floor(nextXP / 100) + 1;
      return { ...u, xp: nextXP, level: nextLevel };
    });
  };

  const completeLesson = (courseId: string) => {
    if (completedLessons[courseId]) {
      showMessage("Lesson already completed!");
      return;
    }
    setCompletedLessons((c) => ({ ...c, [courseId]: true }));
    earnXP(10);
    const course = sampleCourses.find((s) => s.id === courseId);
    if (course && !user.badges.includes(course.badge)) {
      setUser((u) => ({ ...u, badges: Array.from(new Set([...u.badges, course.badge])) }));
      showMessage(`Congratulations! You earned the "${course.badge}" badge!`);
    }
    setUser((u) => ({ ...u, streak: u.streak + 1 }));
    showMessage("Great job! You earned 10 XP.");
  };

  const handleLogout = async () => {
    try {
      await logout();
      showMessage("Logged out successfully!");
    } catch (error: any) {
      showMessage(`Logout Error: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 font-inter antialiased text-gray-800">
      {/* Header */}
      <header className="bg-white shadow-md relative z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white w-12 h-12 flex items-center justify-center rounded-xl shadow-lg text-lg font-extrabold transform hover:scale-105 transition-transform duration-200">AI</div>
            <div>
              <h1 className="font-extrabold text-xl text-gray-900">AI‑Lite</h1>
              <p className="text-sm text-gray-500">Learn AI in 5-minute microlessons</p>
            </div>
          </div>
          <nav className="flex items-center gap-6">
            <a className="text-sm text-gray-700 hover:text-indigo-600 transition-colors duration-200 font-medium cursor-pointer">Courses</a>
            <a className="text-sm text-gray-700 hover:text-indigo-600 transition-colors duration-200 font-medium cursor-pointer">Blog</a>
            <a className="text-sm text-gray-700 hover:text-indigo-600 transition-colors duration-200 font-medium cursor-pointer">About</a>
            <div className="ml-6 p-2 bg-indigo-50 border border-indigo-200 rounded-lg text-indigo-700 font-semibold text-sm flex items-center gap-2">
              <span>{currentUser ? currentUser.email : user.name}</span>
              {currentUser ? (
                <button onClick={handleLogout} className="text-xs text-indigo-800 bg-indigo-200 px-2 py-1 rounded-md hover:bg-indigo-300 transition-colors duration-200">Logout</button>
              ) : (
                <button
                  onClick={() => {
                    console.log("Login/Signup button clicked!"); // Added console.log
                    setShowAuthModal(true);
                  }}
                  className="text-xs text-indigo-800 bg-indigo-200 px-2 py-1 rounded-md hover:bg-indigo-300 transition-colors duration-200"
                >
                  Login/Signup
                </button>
              )}
            </div>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column: Hero + Courses */}
        <section className="lg:col-span-2">
          {/* Hero Section */}
          <div className="bg-gradient-to-br from-indigo-700 to-purple-800 rounded-3xl text-white p-10 shadow-2xl mb-8 transform hover:scale-[1.01] transition-transform duration-300 relative overflow-hidden animate-fade-in animate-delay-100">
            <h2 className="text-4xl font-extrabold leading-tight">Discover AI — No Code, No Jargon</h2>
            <p className="mt-4 text-indigo-100 text-lg max-w-lg">Bite-sized lessons, interactive quizzes, and gamified progress to make AI friendly and fun.</p>
            <div className="mt-8 flex gap-4">
              <button
                className="bg-white text-indigo-700 px-6 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
                onClick={() => {
                  setSelectedCourse(sampleCourses[0]);
                  setShowLesson(true);
                }}
              >
                Start Your AI Journey
              </button>
              <button className="bg-indigo-500 bg-opacity-30 px-6 py-3 rounded-xl border border-white/30 text-white font-semibold hover:bg-opacity-50 transition-colors duration-200">Explore All Courses</button>
            </div>
            {/* Abstract shapes for visual flair */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white opacity-10 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-purple-400 opacity-5 rounded-full blur-3xl"></div>
          </div>

          {/* Courses Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {sampleCourses.map((course, index) => (
              <article key={course.id} className={`bg-white p-6 rounded-2xl shadow-lg border border-gray-200 transform hover:scale-[1.02] hover:shadow-xl transition-all duration-300 flex flex-col justify-between animate-slide-in-up animate-delay-${150 + index * 50}`}>
                <div>
                  <div className="text-4xl mb-3">{course.icon}</div> {/* Course Icon */}
                  <h3 className="font-bold text-xl text-gray-900 mb-2">{course.title}</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    {course.minutes} min • {course.description}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <span className={`text-sm font-semibold ${completedLessons[course.id] ? "text-green-600" : "text-indigo-600"}`}>
                    {completedLessons[course.id] ? "Completed 🎉" : "New Lesson"}
                  </span>
                  <button
                    className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold shadow-md hover:bg-indigo-700 transform hover:-translate-y-0.5 transition-all duration-200"
                    onClick={() => {
                      setSelectedCourse(course);
                      setShowLesson(true);
                    }}
                  >
                    {completedLessons[course.id] ? "Review" : "Start"}
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Why AI-Lite Section */}
          <div className="mt-10 p-6 bg-white rounded-2xl shadow-lg border border-gray-200 animate-slide-in-up animate-delay-300">
            <h4 className="font-bold text-xl text-gray-900 mb-4">Why AI‑Lite?</h4>
            <ul className="list-disc list-inside text-base text-gray-700 space-y-2">
              <li>Lessons under 7 minutes — fit learning into any routine, anywhere.</li>
              <li>Interactive quizzes with instant feedback & rewarding XP.</li>
              <li>Gamified progress that motivates: track XP, maintain streaks, and earn unique badges.</li>
              <li>Completely jargon-free content, designed for absolute beginners.</li>
            </ul>
          </div>
        </section>

        {/* Right Column: Dashboard */}
        <aside className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 animate-slide-in-up animate-delay-200">
          <div className="flex flex-col items-center text-center pb-6 border-b border-gray-200 mb-6">
            <div className="w-20 h-20 bg-indigo-200 rounded-full flex items-center justify-center font-extrabold text-3xl text-indigo-700 mb-4 shadow-inner">
              {currentUser ? currentUser.email?.charAt(0) || user.name.charAt(0) : user.name.charAt(0)}
            </div>
            <p className="text-md text-gray-600">Welcome back,</p>
            <h3 className="font-extrabold text-2xl text-gray-900">{currentUser ? (currentUser.displayName || currentUser.email) : user.name}</h3>
          </div>

          <div className="mb-6">
            <p className="text-sm text-gray-600 font-semibold mb-2">Your Progress</p>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex-1 bg-gray-200 rounded-full h-3.5 overflow-hidden">
                <div style={{ width: `${user.xp % 100}%` }} className="h-full bg-gradient-to-r from-teal-400 to-emerald-500 rounded-full shadow-md transition-all duration-500 ease-out" />
              </div>
              <div className="text-base font-bold text-indigo-700">Level {user.level}</div>
            </div>
            <p className="text-xs text-gray-500 mt-2 text-right">
              XP: <span className="font-semibold">{user.xp}</span> • Streak: <span className="font-semibold">{user.streak} days 🔥</span>
            </p>
          </div>

          <div className="mb-6 pb-6 border-b border-gray-200">
            <p className="text-sm text-gray-600 font-semibold mb-3">Earned Badges</p>
            <div className="mt-2 flex gap-3 flex-wrap justify-center">
              {user.badges.length === 0 ? (
                <p className="text-sm text-gray-500 italic text-center">No badges yet — complete lessons to earn them!</p>
              ) : (
                user.badges.map((b) => (
                  <div key={b} className="bg-teal-100 text-teal-800 px-4 py-1.5 rounded-full text-sm font-medium shadow-sm transition-all duration-200 hover:scale-105">
                    {b}
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <p className="text-sm text-gray-600 font-semibold mb-3">Quick Actions</p>
            <div className="mt-2 flex flex-col gap-3">
              <button
                className="w-full px-5 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl text-base font-semibold shadow-md hover:from-indigo-600 hover:to-purple-700 transform hover:-translate-y-0.5 transition-all duration-200"
                onClick={() => {
                  setSelectedCourse(sampleCourses[1]);
                  setShowLesson(true);
                }}
              >
                🚀 Continue Learning
              </button>
              <button className="w-full px-5 py-3 border border-gray-300 text-gray-700 rounded-xl text-base font-semibold shadow-sm hover:border-indigo-400 hover:text-indigo-600 transition-all duration-200" onClick={() => showMessage("Share feature coming soon!")}>
                Share My Progress
              </button>
            </div>
          </div>
        </aside>

        {/* Lesson Modal / Panel */}
        {showLesson && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white max-w-4xl w-full rounded-3xl shadow-2xl overflow-hidden transform scale-95 animate-scale-in">
              {/* Modal Header */}
              <div className="p-6 border-b border-gray-200 flex items-start justify-between bg-indigo-50">
                <div>
                  <h3 className="font-extrabold text-2xl text-gray-900">{selectedCourse.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {selectedCourse.minutes} min • {selectedCourse.description}
                  </p>
                </div>
                <button className="text-gray-500 hover:text-gray-800 transition-colors duration-200 text-lg" onClick={() => setShowLesson(false)}>
                  ✕ {/* Modern close icon */}
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Lesson Content Area */}
                <div className="lg:col-span-2">
                  <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200 h-full flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-xl text-gray-900 mb-3">Lesson Content</h4>
                      <p className="mt-2 text-base text-gray-700 leading-relaxed">
                        Welcome to your AI journey! This section contains the core content of the lesson. We'll break down complex topics into easy-to-understand chunks, often with real-world examples. Imagine short, engaging paragraphs, simple illustrations, and maybe even a short embedded video (60-120 seconds) to clarify key concepts. Our goal is to make learning AI accessible and enjoyable for everyone, without any intimidating jargon. Focus on understanding the core idea, and don't hesitate to review if something is unclear!
                      </p>
                    </div>

                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <h5 className="font-bold text-xl text-gray-900 mb-4">Quick Quiz</h5>
                      <Quiz onComplete={() => completeLesson(selectedCourse.id)} />
                    </div>
                  </div>
                </div>

                {/* Lesson Sidebar Actions */}
                <aside className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm h-full flex flex-col justify-between">
                  <div>
                    <p className="text-sm text-gray-600 font-semibold mb-3">Lesson Progress</p>
                    <p className="mt-2 text-md text-gray-700 leading-snug">
                      Complete this lesson to earn a fantastic <strong>10 XP</strong> and get one step closer to your next level!
                    </p>
                  </div>

                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <h5 className="text-md font-semibold text-gray-600 mb-3">Lesson Actions</h5>
                    <div className="flex flex-col gap-3">
                      <button
                        className="w-full px-5 py-3 bg-gradient-to-r from-green-500 to-teal-600 text-white rounded-xl text-base font-semibold shadow-md hover:from-green-600 hover:to-teal-700 transform hover:-translate-y-0.5 transition-all duration-200"
                        onClick={() => completeLesson(selectedCourse.id)}
                      >
                        ✅ Mark as Complete
                      </button>
                      <button className="w-full px-5 py-3 border border-gray-300 text-gray-700 rounded-xl text-base font-semibold shadow-sm hover:border-blue-400 hover:text-blue-600 transition-all duration-200" onClick={() => showMessage("Bookmark added!")}>
                        🔖 Bookmark Lesson
                      </button>
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <h6 className="text-md font-semibold text-gray-600 mb-3">Share This Lesson</h6>
                    <div className="flex gap-3">
                      <button className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:border-purple-400 hover:text-purple-600 transition-all duration-200">
                        Share
                      </button>
                      <button className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:border-purple-400 hover:text-purple-600 transition-all duration-200" onClick={() => { navigator.clipboard.writeText(window.location.href); showMessage('Link copied to clipboard!'); }}>
                        Copy Link
                      </button>
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        )}
        {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />} {/* Render AuthModal */}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 mt-16 py-10 text-gray-400">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between">
          <div className="text-sm">
            © {new Date().getFullYear()} AI‑Lite — Learn AI in minutes.
          </div>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a className="text-sm hover:text-white transition-colors duration-200 cursor-pointer">Privacy Policy</a>
            <a className="text-sm hover:text-white transition-colors duration-200 cursor-pointer">Terms of Service</a>
            <a className="text-sm hover:text-white transition-colors duration-200 cursor-pointer">Contact Us</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Quiz Component (This definition remains here as it's used directly in HomePage)
function Quiz({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const questions: Question[] = [
    {
      q: "Which of these is an example of AI in daily life?",
      options: ["A microwave timer", "A movie recommendation engine", "A pencil"],
      a: 1, // Index of the correct answer
    },
    {
      q: "True or False: AI always makes perfectly fair decisions.",
      options: ["True", "False"],
      a: 1, // Index of the correct answer
    },
    {
      q: "What is the primary goal of responsible AI development?",
      options: ["To make AI extremely powerful", "To ensure AI benefits society fairly", "To automate all human jobs"],
      a: 1,
    }
  ];

  const currentQuestion = questions[step];

  const handleOptionSelect = (idx: number) => {
    setSelectedOption(idx);
    setFeedback(null); // Clear previous feedback
    setIsCorrect(null); // Clear previous correctness state
  };

  const handleSubmit = () => {
    if (selectedOption === null) {
      showMessage("Please select an answer!");
      return;
    }

    if (selectedOption === currentQuestion.a) {
      setFeedback("Correct! 🎉");
      setIsCorrect(true);
    } else {
      setFeedback("Incorrect. Try again! 🤔");
      setIsCorrect(false);
    }
  };

  const handleNextQuestion = () => {
    setFeedback(null);
    setIsCorrect(null);
    setSelectedOption(null);
    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      onComplete(); // Mark lesson as complete
      showMessage("Quiz completed! You've finished the lesson.");
    }
  };

  return (
    <div className="mt-4 p-6 bg-white border border-gray-200 rounded-xl shadow-md">
      <p className="text-lg font-medium text-gray-900 mb-5 leading-relaxed">
        {currentQuestion.q}
      </p>
      <div className="flex flex-col space-y-3">
        {currentQuestion.options.map((opt, idx) => (
          <button
            key={idx}
            onClick={() => handleOptionSelect(idx)}
            disabled={feedback !== null} // Disable options after submission
            className={`
              w-full text-left p-3 rounded-lg border-2
              ${selectedOption === idx
                ? (isCorrect === true ? "bg-green-100 border-green-500 text-green-800" : isCorrect === false ? "bg-red-100 border-red-500 text-red-800" : "bg-indigo-50 border-indigo-300 text-indigo-700")
                : "bg-gray-50 border-gray-200 text-gray-800 hover:bg-gray-100 hover:border-gray-300"
              }
              transition-all duration-200 ease-in-out font-medium
            `}
          >
            {opt}
          </button>
        ))}
      </div>

      {feedback && (
        <div className={`mt-5 text-center font-bold text-lg ${isCorrect ? "text-green-600" : "text-red-600"} animate-fade-in`}>
          {feedback}
        </div>
      )}

      <div className="mt-6 flex justify-end">
        {feedback === null ? (
          <button
            disabled={selectedOption === null}
            onClick={handleSubmit}
            className={`
              px-6 py-3 rounded-lg text-white font-semibold shadow-md
              ${selectedOption === null ? "bg-gray-300 cursor-not-allowed" : "bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 transform hover:-translate-y-0.5 transition-all duration-200"}
            `}
          >
            Submit Answer
          </button>
        ) : (
          <button
            onClick={handleNextQuestion}
            className="px-6 py-3 rounded-lg text-white font-semibold shadow-md bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 transform hover:-translate-y-0.5 transition-all duration-200"
          >
            {step < questions.length - 1 ? "Next Question →" : "Finish Quiz 🎉"}
          </button>
        )}
      </div>
    </div>
  );
}
