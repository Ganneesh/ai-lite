// This file contains the main layout and components for the homepage.
// It is designed to be well-structured, easy to read, and fully responsive.
"use client";

import React, { useState, useEffect, createContext, useContext, useRef } from "react";
import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
// --- NEW: Import Firestore functions ---
import { getFirestore, doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

// --- Import the new NewsSection component ---
import NewsSection from './components/NewsSection';

// --- Firebase Configuration ---
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// --- Initialize Firebase Services ---
let app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
// --- NEW: Initialize Firestore ---
const db = getFirestore(app); 

// --- Context for Authentication ---
interface AuthContextType { currentUser: FirebaseUser | null; loading: boolean; login: (email: string, password: string) => Promise<void>; signup: (email: string, password: string) => Promise<void>; logout: () => Promise<void>; }
const AuthContext = createContext<AuthContextType | undefined>(undefined);
const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { const unsubscribe = onAuthStateChanged(auth, (user) => { setCurrentUser(user); setLoading(false); }); return () => unsubscribe(); }, []);
  const login = async (email: string, password: string) => { await signInWithEmailAndPassword(auth, email, password); };
  
  const signup = async (email: string, password: string) => { 
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        xp: 0,
        level: 1,
        streak: 0,
        badges: [],
        completedLessons: {}
    });
  };

  const logout = async () => { await signOut(auth); };
  const value = { currentUser, loading, login, signup, logout };
  return (<AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>);
};
const useAuth = () => { const context = useContext(AuthContext); if (context === undefined) { throw new Error('useAuth must be used within an AuthProvider'); } return context; };

// --- Custom Message Box ---
const showMessage = (message: string) => { alert(message); };

// --- Interfaces ---
interface User { name: string; xp: number; level: number; streak: number; badges: string[]; }
interface Course { id: string; title: string; minutes: number; description: string; badge: string; icon: string; }
interface Question { q: string; options: string[]; a: number; }

// --- Sample Data ---
const sampleCourses: Course[] = [
    { id: "c1", title: "What is AI?", minutes: 5, description: "Understand AI basics and where you use it every day.", badge: "AI Explorer", icon: "🧠" },
    { id: "c2", title: "AI in Daily Life", minutes: 6, description: "Discover everyday applications of AI and how they help.", badge: "Everyday AI", icon: "🏠" },
    { id: "c3", title: "Responsible AI & Bias", minutes: 7, description: "Learn about fairness, bias, and how to think critically about AI.", badge: "Ethics Ambassador", icon: "⚖️" },
];
const fallbackQuizQuestions: Question[] = [
    { q: "Which of these is a common application of AI?", options: ["A simple calculator", "Facial recognition on a phone", "A light switch"], a: 1 },
    { q: "True or False: An AI model's decisions can sometimes be biased.", options: ["True", "False"], a: 0 },
    { q: "What does 'AI' primarily stand for?", options: ["Automated Intelligence", "Algorithmic Information", "Artificial Intelligence"], a: 2 }
];


// --- Components ---
const AuthModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const [isLogin, setIsLogin] = useState(true); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState<string | null>(null); const { login, signup } = useAuth();
    const handleSubmit = async (e: React.FormEvent) => { e.preventDefault(); setError(null); try { if (isLogin) { await login(email, password); } else { await signup(email, password); } onClose(); } catch (err: any) { setError(err.message); } };
    return (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"><div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md"><div className="flex justify-between items-center mb-6"><h2 className="text-3xl font-bold text-gray-900">{isLogin ? 'Login' : 'Sign Up'}</h2><button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-lg">✕</button></div><form onSubmit={handleSubmit} className="space-y-4"><div><label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label><input type="email" id="email" className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500" placeholder="your@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required /></div><div><label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label><input type="password" id="password" className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>{error && <p className="text-red-600 text-sm">{error}</p>}<button type="submit" className="w-full px-5 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg text-lg font-semibold shadow-md hover:from-indigo-600 hover:to-purple-700">{isLogin ? 'Sign In' : 'Create Account'}</button></form><div className="mt-6 text-center text-gray-600">{isLogin ? (<p>Don't have an account? <button onClick={() => setIsLogin(false)} className="text-indigo-600 font-medium hover:underline">Sign Up</button></p>) : (<p>Already have an account? <button onClick={() => setIsLogin(true)} className="text-indigo-600 font-medium hover:underline">Login</button></p>)}</div></div></div>);
};

function Quiz({ questions, onComplete, setShowAuthModal }: { questions: Question[], onComplete: () => void; setShowAuthModal: (show: boolean) => void; }) {
    const [step, setStep] = useState(0); const [selectedOption, setSelectedOption] = useState<number | null>(null); const [feedback, setFeedback] = useState<string | null>(null); const [isCorrect, setIsCorrect] = useState<boolean | null>(null); const [showAuthGate, setShowAuthGate] = useState(false); const { currentUser } = useAuth(); const FREE_QUESTION_LIMIT = 2;
    if (!questions || questions.length === 0) { return <p className="text-center text-gray-500">No questions available.</p>; }
    const currentQuestion = questions[step];
    const handleOptionSelect = (idx: number) => { if (feedback) return; setSelectedOption(idx); setIsCorrect(null); };
    const handleSubmit = () => { if (selectedOption === null) return; if (selectedOption === currentQuestion.a) { setFeedback("Correct! 🎉"); setIsCorrect(true); } else { setFeedback("Incorrect. Try again! 🤔"); setIsCorrect(false); } };
    const handleNextQuestion = () => { if (!currentUser && step + 1 >= FREE_QUESTION_LIMIT) { setShowAuthGate(true); return; } setFeedback(null); setIsCorrect(null); setSelectedOption(null); if (step < questions.length - 1) { setStep(step + 1); } else { onComplete(); } };
    if (showAuthGate) { return (<div className="text-center p-6 bg-indigo-50 rounded-xl"><h3 className="text-xl font-bold text-gray-900">You've answered all the free questions!</h3><p className="text-gray-600 mt-2 mb-6">Create a free account to unlock the rest of this quiz and save your progress.</p><button onClick={() => setShowAuthModal(true)} className="w-full px-5 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg font-semibold shadow-md hover:from-indigo-600 hover:to-purple-700">Sign Up to Continue</button></div>) }
    return (<div className="mt-4 p-6 bg-white border border-gray-200 rounded-xl shadow-md"><p className="text-lg font-medium text-gray-900 mb-5">{currentQuestion.q}</p><div className="space-y-3">{currentQuestion.options.map((opt, idx) => (<button key={idx} onClick={() => handleOptionSelect(idx)} disabled={feedback !== null} className={`w-full text-left p-3 rounded-lg border-2 transition-all font-medium ${selectedOption === idx ? (isCorrect === true ? "bg-green-100 border-green-500" : isCorrect === false ? "bg-red-100 border-red-500" : "bg-indigo-50 border-indigo-300") : "bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300"}`}>{opt}</button>))}</div>{feedback && <div className={`mt-5 text-center font-bold ${isCorrect ? "text-green-600" : "text-red-600"}`}>{feedback}</div>}<div className="mt-6 flex justify-end">{feedback === null ? (<button disabled={selectedOption === null} onClick={handleSubmit} className="px-6 py-2 rounded-lg text-white font-semibold shadow-md disabled:bg-gray-300 disabled:cursor-not-allowed bg-indigo-600 hover:bg-indigo-700">Submit</button>) : (<button onClick={handleNextQuestion} className="px-6 py-2 rounded-lg text-white font-semibold shadow-md bg-indigo-600 hover:bg-indigo-700">{step < questions.length - 1 ? "Next →" : "Finish"}</button>)}</div></div>);
}

// --- Main HomePage Component Wrapper ---
export default function HomePageWrapper() { return (<AuthProvider><HomePageContent /></AuthProvider>); }

function HomePageContent() {
  const { currentUser, logout } = useAuth();
  const [user, setUser] = useState<User>({ name: "Guest Learner", xp: 0, level: 1, streak: 0, badges: [], });
  const [completedLessons, setCompletedLessons] = useState<{ [key: string]: boolean }>({});
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [showLesson, setShowLesson] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<Question[] | null>(null);
  const [isQuizLoading, setIsQuizLoading] = useState(false);
  const coursesRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const loadUserData = async () => {
        if (currentUser) {
            const userDocRef = doc(db, "users", currentUser.uid);
            const userDoc = await getDoc(userDocRef);
            if (userDoc.exists()) {
                const data = userDoc.data();
                setUser({ name: currentUser.email || "User", xp: data.xp || 0, level: data.level || 1, streak: data.streak || 0, badges: data.badges || [], });
                setCompletedLessons(data.completedLessons || {});
            }
        } else {
            const savedProgress = localStorage.getItem("ai-lite-progress");
            if (savedProgress) {
                const parsed = JSON.parse(savedProgress);
                setUser(parsed.user || { name: "Guest Learner", xp: 0, level: 1, streak: 0, badges: [] });
                setCompletedLessons(parsed.completed || {});
            } else {
                setUser({ name: "Guest Learner", xp: 0, level: 1, streak: 0, badges: [] });
                setCompletedLessons({});
            }
        }
    };
    loadUserData();
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) {
        localStorage.setItem("ai-lite-progress", JSON.stringify({ user, completed: completedLessons }));
    }
  }, [user, completedLessons, currentUser]);

  useEffect(() => { const handleScroll = () => { setIsScrolled(window.scrollY > 10); }; window.addEventListener('scroll', handleScroll); return () => window.removeEventListener('scroll', handleScroll); }, []);
  const handleLogout = async () => { await logout(); showMessage("Logged out successfully!"); };
  
  const completeLesson = async (courseId: string) => {
    if (completedLessons[courseId]) return;
    const course = sampleCourses.find((s) => s.id === courseId);
    if (!course) return;
    const newCompletedLessons = { ...completedLessons, [courseId]: true };
    const newXp = user.xp + 10;
    const newLevel = Math.floor(newXp / 100) + 1;
    const newStreak = user.streak + 1;
    const newBadges = user.badges.includes(course.badge) ? user.badges : [...user.badges, course.badge];
    setCompletedLessons(newCompletedLessons);
    setUser({ ...user, name: currentUser?.email || "Guest Learner", xp: newXp, level: newLevel, streak: newStreak, badges: newBadges });
    if (!user.badges.includes(course.badge)) { showMessage(`Badge earned: "${course.badge}"!`); }
    if (currentUser) {
        const userDocRef = doc(db, "users", currentUser.uid);
        await updateDoc(userDocRef, { xp: newXp, level: newLevel, streak: newStreak, badges: newBadges, completedLessons: newCompletedLessons });
    }
  };
  
  const handleStartLesson = async (course: Course) => {
    setSelectedCourse(course); setShowLesson(true); setIsQuizLoading(true); setQuizQuestions(null);
    try {
        const response = await fetch('/api/generate-quiz', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic: course.title }), });
        if (!response.ok) { throw new Error("Failed to generate quiz from API."); }
        const data = await response.json();
        setQuizQuestions(data.questions);
    } catch (error) {
        console.error("AI quiz generation failed, using fallback:", error);
        setQuizQuestions(fallbackQuizQuestions);
    } finally {
        setIsQuizLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
      <header className={`sticky top-0 z-40 transition-all duration-300 ${isScrolled ? 'bg-white/80 shadow-md backdrop-blur-lg' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white w-10 h-10 flex items-center justify-center rounded-lg shadow-lg font-bold">AI</div>
            <div><h1 className="font-extrabold text-xl text-gray-900">AI-Lite</h1><p className="text-sm text-gray-500">Bite-sized AI lessons</p></div>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a onClick={() => coursesRef.current?.scrollIntoView()} className="text-sm font-medium text-gray-700 hover:text-indigo-600 cursor-pointer">Courses</a>
            <a onClick={() => showMessage('Our blog is coming soon!')} className="text-sm font-medium text-gray-700 hover:text-indigo-600 cursor-pointer">Blog</a>
            <a onClick={() => showMessage('About Us page is coming soon!')} className="text-sm font-medium text-gray-700 hover:text-indigo-600 cursor-pointer">About</a>
          </nav>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-4">{currentUser ? (<button onClick={handleLogout} className="text-sm font-semibold text-gray-600 hover:text-black">Logout</button>) : (<><button onClick={() => setShowAuthModal(true)} className="text-sm font-medium text-gray-600 hover:text-black">Login</button><button onClick={() => setShowAuthModal(true)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold shadow-md hover:bg-indigo-700">Get Started</button></>)}</div>
            <div className="md:hidden"><button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 rounded-md text-gray-600 hover:bg-gray-100"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg></button></div>
          </div>
        </div>
      </header>
      
      <div className={`fixed inset-0 z-50 bg-gray-900/50 backdrop-blur-sm md:hidden transition-opacity duration-300 ${isMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsMenuOpen(false)}>
        <div className={`fixed top-0 right-0 h-full w-2/3 max-w-sm bg-white shadow-xl p-6 transition-transform duration-300 transform ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'}`} onClick={(e) => e.stopPropagation()}><div className="flex justify-between items-center mb-10"><h2 className="font-bold text-lg">Menu</h2><button onClick={() => setIsMenuOpen(false)} className="p-2"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg></button></div><nav className="flex flex-col space-y-6 text-lg font-medium text-gray-700"><a onClick={() => { coursesRef.current?.scrollIntoView(); setIsMenuOpen(false); }} className="hover:text-indigo-600 cursor-pointer">Courses</a><a onClick={() => showMessage('Our blog is coming soon!')} className="hover:text-indigo-600 cursor-pointer">Blog</a><a onClick={() => showMessage('About Us page is coming soon!')} className="hover:text-indigo-600 cursor-pointer">About</a></nav><div className="mt-10 border-t pt-6">{currentUser ? (<div className="text-center"><p className="text-sm truncate">{currentUser.email}</p><button onClick={handleLogout} className="w-full mt-4 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-200">Logout</button></div>) : (<button onClick={() => { setShowAuthModal(true); setIsMenuOpen(false); }} className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold shadow-md hover:bg-indigo-700">Login / Signup</button>)}</div></div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <section className="lg:col-span-2">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl text-white p-6 sm:p-10 shadow-xl mb-12 relative overflow-hidden"><div className="animate-fadeInUp" style={{ animationDelay: '0.2s' }}><h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight">Discover AI — No Code, No Jargon</h2><p className="mt-4 text-indigo-200 text-md sm:text-lg max-w-xl">Bite-sized lessons and interactive quizzes to make AI friendly and fun.</p></div><div className="mt-8 flex flex-col sm:flex-row gap-4 animate-fadeInUp" style={{ animationDelay: '0.4s' }}><button onClick={() => coursesRef.current?.scrollIntoView()} className="bg-white text-indigo-700 px-6 py-3 rounded-lg font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all text-center">Start Your Journey</button></div><div className="absolute -bottom-20 -right-20 w-60 h-60 bg-white/10 rounded-full blur-3xl"></div></div>
            <NewsSection />
            <section ref={coursesRef} className="pt-10">
                <h3 className="text-3xl font-bold text-gray-900 mb-6">Popular Courses</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">{sampleCourses.map((course) => (<article key={course.id} className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200 hover:shadow-indigo-100 transition-all duration-300 flex flex-col justify-between"><div><div className="text-4xl mb-3">{course.icon}</div><h3 className="font-bold text-xl text-gray-900">{course.title}</h3><p className="text-sm text-gray-600 mt-2">{course.description}</p></div><div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100"><span className={`text-xs font-bold uppercase ${completedLessons[course.id] ? "text-green-500" : "text-indigo-500"}`}>{completedLessons[course.id] ? "Completed" : "New Lesson"}</span><button onClick={() => handleStartLesson(course)} className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold shadow-md hover:bg-indigo-700">{completedLessons[course.id] ? "Review" : "Start"}</button></div></article>))}</div>
            </section>
          </section>
          
          <aside className="lg:sticky top-28 h-fit bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
            <div className="flex items-center gap-4 pb-6 border-b border-gray-200 mb-6"><div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center font-extrabold text-2xl text-indigo-700 shadow-inner">{currentUser ? currentUser.email?.charAt(0).toUpperCase() : user.name.charAt(0).toUpperCase()}</div><div><p className="text-sm text-gray-600">Welcome back,</p><h3 className="font-bold text-xl text-gray-900 truncate">{currentUser ? currentUser.email : user.name}</h3></div></div>
            <div className="mb-6"><div className="flex justify-between items-center mb-2"><p className="text-sm text-gray-600 font-semibold">Your Progress</p><div className="text-sm font-bold text-indigo-600">Level {user.level}</div></div><div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden"><div style={{ width: `${user.xp % 100}%` }} className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full" /></div></div>
            <div className="grid grid-cols-2 gap-4 my-6 text-center"><div className="bg-amber-100/60 p-3 rounded-lg"><div className="text-2xl font-bold text-amber-700">{user.streak} 🔥</div><div className="text-xs text-amber-600">Day Streak</div></div><div className="bg-sky-100/60 p-3 rounded-lg"><div className="text-2xl font-bold text-sky-700">{Object.keys(completedLessons).length}</div><div className="text-xs text-sky-600">Lessons Done</div></div></div>
            <div><p className="text-sm text-gray-600 font-semibold mb-3">Earned Badges</p><div className="flex gap-2 flex-wrap">{user.badges.length === 0 ? (<p className="text-sm text-gray-500 italic">Complete a lesson to earn your first badge!</p>) : (user.badges.map((b) => (<div key={b} className="bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-xs font-medium">{b}</div>)))}</div></div>
          </aside>
        </div>
      </main>

      <footer className="bg-gray-100 mt-16 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8 text-gray-600"><div><h3 className="font-bold text-lg text-gray-900">AI-Lite</h3><p className="text-sm mt-2">Making artificial intelligence accessible for everyone.</p></div><div><h4 className="font-semibold text-gray-800">Sitemap</h4><ul className="mt-4 space-y-2 text-sm"><li><a onClick={() => coursesRef.current?.scrollIntoView()} className="hover:text-indigo-600 cursor-pointer">Courses</a></li><li><a onClick={() => showMessage('Our blog is coming soon!')} className="hover:text-indigo-600 cursor-pointer">Blog</a></li><li><a onClick={() => showMessage('About Us page is coming soon!')} className="hover:text-indigo-600 cursor-pointer">About</a></li></ul></div><div><h4 className="font-semibold text-gray-800">Legal</h4><ul className="mt-4 space-y-2 text-sm"><li><a onClick={() => showMessage('Privacy Policy coming soon!')} className="hover:text-indigo-600 cursor-pointer">Privacy Policy</a></li><li><a onClick={() => showMessage('Terms of Service coming soon!')} className="hover:text-indigo-600 cursor-pointer">Terms of Service</a></li></ul></div><div><h4 className="font-semibold text-gray-800">Follow Us</h4><div className="mt-4 flex space-x-4"><a className="text-gray-400 hover:text-gray-600"><svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616v.063c0 2.433 1.723 4.463 3.999 4.923-.418.113-.863.173-1.328.173-.318 0-.626-.03-.928-.086.64 1.994 2.5 3.434 4.7 3.474-1.714 1.341-3.873 2.144-6.224 2.144-.404 0-.802-.023-1.195-.069 2.206 1.416 4.823 2.23 7.663 2.23 9.194 0 14.225-7.614 14.225-14.225 0-.215 0-.43-.015-.644.966-.697 1.8-1.563 2.46-2.553z"></path></svg></a><a className="text-gray-400 hover:text-gray-600"><svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.5.5.09.68-.22.68-.48v-1.69c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.64-.33 2.5-.33.86 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48C19.13 20.17 22 16.42 22 12c0-5.52-4.48-10-10-10z"></path></svg></a></div></div>
        </div><div className="bg-gray-200 py-4"><p className="text-center text-sm text-gray-600">© {new Date().getFullYear()} AI-Lite. All Rights Reserved.</p></div>
      </footer>
      
      {showLesson && selectedCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white max-w-4xl w-full rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b flex items-start justify-between">
              <div><h3 className="font-extrabold text-2xl text-gray-900">{selectedCourse.title}</h3><p className="text-sm text-gray-600">{selectedCourse.description}</p></div>
              <button className="text-gray-500 hover:text-gray-800" onClick={() => setShowLesson(false)}>✕</button>
            </div>
            <div className="p-8">
              {isQuizLoading ? (
                <div className="text-center text-gray-600">
                  <div className="animate-spin inline-block w-8 h-8 border-[3px] border-current border-t-transparent text-indigo-500 rounded-full" role="status" aria-label="loading"></div>
                  <p className="mt-4">Generating a fresh quiz for you...</p>
                </div>
              ) : quizQuestions ? (
                <Quiz questions={quizQuestions} onComplete={() => { completeLesson(selectedCourse.id); setShowLesson(false); }} setShowAuthModal={setShowAuthModal} />
              ) : (
                <p className="text-center text-red-500">Could not load the quiz. Please close this and try again.</p>
              )}
            </div>
          </div>
        </div>
      )}
      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
    </div>
  );
}