"use client"
import TestComponent from './TestComponent'; // Added this line
import React, { useState, useEffect } from "react";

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
  },
  {
    id: "c2",
    title: "AI in Daily Life",
    minutes: 6,
    description: "Discover everyday applications of AI and how they help.",
    badge: "Everyday AI",
  },
  {
    id: "c3",
    title: "Responsible AI & Bias",
    minutes: 7,
    description: "Learn about fairness, bias, and how to think critically about AI.",
    badge: "Ethics Ambassador",
  },
];

export default function HomePage() {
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

  useEffect(() => {
    // Load saved progress from localStorage
    const saved = localStorage.getItem("ai-lite-progress");
    if (saved) {
      const parsed = JSON.parse(saved);
      setUser(parsed.user);
      setCompletedLessons(parsed.completed || {});
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("ai-lite-progress", JSON.stringify({ user, completed: completedLessons }));
  }, [user, completedLessons]);

  const earnXP = (amount: number) => {
    setUser((u) => {
      const nextXP = u.xp + amount;
      const nextLevel = Math.floor(nextXP / 100) + 1;
      return { ...u, xp: nextXP, level: nextLevel };
    });
  };

  const completeLesson = (courseId: string) => {
    if (completedLessons[courseId]) return; // already done
    setCompletedLessons((c) => ({ ...c, [courseId]: true }));
    earnXP(10);
    const course = sampleCourses.find((s) => s.id === courseId);
    if (course && !user.badges.includes(course.badge) && Object.keys(completedLessons).length + 1 >= 1) {
      setUser((u) => ({ ...u, badges: Array.from(new Set([...u.badges, course.badge])) }));
    }
    setUser((u) => ({ ...u, streak: u.streak + 1 }));
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <header className="bg-white shadow">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 text-white w-10 h-10 flex items-center justify-center rounded-lg font-bold">AI</div>
            <div>
              <h1 className="font-semibold">AI‑Lite</h1>
              <p className="text-xs text-gray-500">Learn AI in 5-minute microlessons</p>
            </div>
          </div>
          <nav className="flex items-center gap-4">
            <a className="text-sm hover:underline">Courses</a>
            <a className="text-sm hover:underline">Blog</a>
            <a className="text-sm hover:underline">About</a>
            <div className="ml-4 p-2 border rounded-lg">
              <span className="text-sm">{user.name}</span>
            </div>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Hero + Courses */}
        <section className="lg:col-span-2">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl text-white p-8 shadow-lg mb-6">
            <h2 className="text-3xl font-bold">Discover AI — No Code, No Jargon</h2>
            <p className="mt-2 text-indigo-100">Bite-sized lessons, interactive quizzes, and gamified progress to make AI friendly and fun.</p>
            <div className="mt-6 flex gap-3">
              <button
                className="bg-white text-indigo-700 px-4 py-2 rounded-md font-semibold"
                onClick={() => {
                  setSelectedCourse(sampleCourses[0]);
                  setShowLesson(true);
                }}
              >
                Start Lesson
              </button>
              <button className="bg-indigo-500 bg-opacity-20 px-4 py-2 rounded-md border border-white/20">Explore Courses</button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {sampleCourses.map((course) => (
              <article key={course.id} className="bg-white p-4 rounded-lg shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{course.title}</h3>
                    <p className="text-xs text-gray-500">
                      {course.minutes} min • {course.description}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{completedLessons[course.id] ? "Done" : "New"}</p>
                    <button
                      className="mt-2 px-3 py-1 bg-indigo-600 text-white rounded-sm text-xs"
                      onClick={() => {
                        setSelectedCourse(course);
                        setShowLesson(true);
                      }}
                    >
                      Open
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6">
            <h4 className="font-semibold mb-2">Why AI‑Lite?</h4>
            <ul className="list-disc list-inside text-sm text-gray-700">
              <li>Lessons under 7 minutes — fit learning into any routine</li>
              <li>Quizzes with instant feedback & rewards</li>
              <li>Progress that motivates: XP, streaks, badges</li>
            </ul>
          </div>
        </section>

        {/* Right Column: Dashboard */}
        <aside className="bg-white p-4 rounded-lg shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center font-semibold">{user.name.charAt(0)}</div>
            <div>
              <p className="text-sm text-gray-600">Welcome back</p>
              <h3 className="font-semibold">{user.name}</h3>
            </div>
          </div>

          <div className="mb-4">
            <p className="text-xs text-gray-500">Level</p>
            <div className="flex items-center gap-3 mt-2">
              <div className="flex-1">
                <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden">
                  <div style={{ width: `${user.xp % 100}%` }} className="h-3 bg-indigo-600" />
                </div>
              </div>
              <div className="text-sm font-semibold">{user.level}</div>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              XP: {user.xp} • Streak: {user.streak} days
            </p>
          </div>

          <div className="mb-4">
            <p className="text-xs text-gray-500">Badges</p>
            <div className="mt-2 flex gap-2 flex-wrap">
              {user.badges.length === 0 ? (
                <p className="text-xs text-gray-400">No badges yet — complete lessons to earn them!</p>
              ) : (
                user.badges.map((b) => (
                  <div key={b} className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded-full text-xs">
                    {b}
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <p className="text-xs text-gray-500">Quick Actions</p>
            <div className="mt-2 flex flex-col gap-2">
              <button
                className="px-3 py-2 bg-indigo-600 text-white rounded-md text-sm"
                onClick={() => {
                  setSelectedCourse(sampleCourses[1]);
                  setShowLesson(true);
                }}
              >
                Continue Course
              </button>
              <button className="px-3 py-2 border rounded-md text-sm" onClick={() => alert("Share feature coming soon!")}>
                Share Progress
              </button>
            </div>
          </div>
        </aside>

        {/* Lesson Modal / Panel */}
        {showLesson && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
            <div className="bg-white max-w-3xl w-full rounded-xl shadow-lg overflow-hidden">
              <div className="p-4 border-b flex items-start justify-between">
                <div>
                  <h3 className="font-semibold">{selectedCourse.title}</h3>
                  <p className="text-xs text-gray-500">
                    {selectedCourse.minutes} min • {selectedCourse.description}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="text-sm text-gray-500" onClick={() => setShowLesson(false)}>
                    Close
                  </button>
                </div>
              </div>

              <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <div className="bg-gray-100 rounded-md p-4">
                    <h4 className="font-semibold">Lesson</h4>
                    <p className="mt-2 text-sm text-gray-700">
                      Short explainer content goes here. Use concise paragraphs, images, and a 60‑120s embedded video if you have one.
                    </p>

                    <div className="mt-4">
                      <h5 className="font-medium">Quick Quiz</h5>
                      <Quiz onComplete={() => completeLesson(selectedCourse.id)} />
                    </div>
                  </div>
                </div>

                <aside className="bg-white border p-4 rounded-md">
                  <p className="text-xs text-gray-500">Progress</p>
                  <p className="mt-2 text-sm">
                    Complete this lesson to earn <strong>10 XP</strong>.
                  </p>

                  <div className="mt-4">
                    <h5 className="text-sm font-medium">Lesson Actions</h5>
                    <div className="mt-2 flex flex-col gap-2">
                      <button
                        className="px-3 py-2 bg-indigo-600 text-white rounded-md text-sm"
                        onClick={() => completeLesson(selectedCourse.id)}
                      >
                        Mark as Complete
                      </button>
                      <button className="px-3 py-2 border rounded-md text-sm" onClick={() => alert("Bookmark created")}>
                        Bookmark
                      </button>
                    </div>
                  </div>

                  <div className="mt-4">
                    <h6 className="text-xs text-gray-500">Share</h6>
                    <div className="mt-2 flex gap-2">
                      <button className="px-2 py-1 border rounded text-xs">Share</button>
                      <button className="px-2 py-1 border rounded text-xs">Copy Link</button>
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        )}
      </main>

      <TestComponent />

      <footer className="bg-white mt-12 border-t">
        <div className="max-w-6xl mx-auto px-6 py-6 text-sm text-gray-500">
          © {new Date().getFullYear()} AI‑Lite — Learn AI in minutes. Privacy • Terms
        </div>
      </footer>
    </div>
  );
}

function Quiz({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const questions: Question[] = [
    {
      q: "Which of these is an example of AI in daily life?",
      options: ["A microwave timer", "A movie recommendation engine", "A pencil"],
      a: 1,
    },
    {
      q: "True or False: AI always makes perfectly fair decisions.",
      options: ["True", "False"],
      a: 1,
    },
  ];

  const handleSubmit = () => {
    setAnswer(null);
    if (step < questions.length - 1) setStep(step + 1);
    else {
      onComplete();
      alert("Great job! You earned 10 XP.");
    }
  };

  return (
    <div className="mt-2">
      <div className="p-4 bg-white border rounded" role="radiogroup" aria-labelledby="quiz-question">
        <p id="quiz-question" className="text-sm font-medium">
          {questions[step].q}
        </p>
        <div className="mt-3 flex flex-col gap-2">
          {questions[step].options.map((opt, idx) => (
            <label
              key={idx}
              role="radio"
              aria-checked={answer === idx}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setAnswer(idx);
                }
              }}
              className={`p-2 border rounded cursor-pointer ${answer === idx ? "bg-indigo-50 border-indigo-300" : "bg-white"}`}
            >
              <input
                type="radio"
                name="opt"
                className="mr-2"
                onChange={() => setAnswer(idx)}
                checked={answer === idx}
                aria-checked={answer === idx}
                tabIndex={-1}
              />
              <span className="text-sm">{opt}</span>
            </label>
          ))}
        </div>

        <div className="mt-3 flex justify-end">
          <button
            disabled={answer === null}
            className={`px-3 py-1 rounded ${answer === null ? "bg-gray-200 text-gray-400" : "bg-indigo-600 text-white"}`}
            onClick={handleSubmit}
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}