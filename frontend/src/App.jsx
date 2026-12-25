
import { useState, useRef, useEffect } from "react";

import { signInWithPopup, sendPasswordResetEmail, signOut } from "firebase/auth";

import { auth, googleProvider } from "./firebase";

import {
  registerUser,
  loginUser,
  startInterviewAPI,
  uploadInterviewMaterialAPI,
  submitAnswerAPI,
  getInterviewHistoryAPI,
  getInterviewDetailsAPI
} from "./api";
import "./App.css";

const initialUser = JSON.parse(
  localStorage.getItem("interviewUser") || "null"
);

function App() {
  const [page, setPage] = useState(
  initialUser ? "dashboard" : "home"
);
  const [user, setUser] = useState(initialUser);
  const [menuOpen, setMenuOpen] = useState(false);
  const [materialMode, setMaterialMode] = useState("knowledge");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState([]);

  const [questions, setQuestions] = useState([]);
  const [activeInterviewId, setActiveInterviewId] = useState(null);
  const [evaluationResults, setEvaluationResults] = useState([]);
  const [overallScore, setOverallScore] = useState(null);

  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const [interviewHistory, setInterviewHistory] = useState([]);

  const [historyLoading, setHistoryLoading] = useState(false);
const [historyError, setHistoryError] = useState("");

// CONTACT FORM
const [contactForm, setContactForm] = useState({
  name: "",
  email: "",
  subject: "",
  message: "",
});

const [contactStatus, setContactStatus] = useState("");
const [contactLoading, setContactLoading] = useState(false);

const updateContactForm = (e) => {
  setContactForm({
    ...contactForm,
    [e.target.name]: e.target.value,
  });
};

const submitContactForm = (e) => {
  e.preventDefault();

  setContactLoading(true);
  setContactStatus("");

  // Demo submission only - no email is sent.
  setContactStatus(
    "success"
  );

  setContactForm({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  setContactLoading(false);
};

// DASHBOARD STATISTICS
const completedInterviews = interviewHistory.filter(
  (item) => item.status === "Completed"
);

const totalInterviewSessions = completedInterviews.length;

const averageScore =
  totalInterviewSessions > 0
    ? (
        completedInterviews.reduce(
          (total, item) => total + (item.overallScore || 0),
          0
        ) / totalInterviewSessions
      ).toFixed(1)
    : "--";

const totalQuestions = interviewHistory.reduce(
  (total, item) => total + (item.questions?.length || 0),
  0
);

const answeredQuestions = interviewHistory.reduce(
  (total, item) =>
    total +
    (item.questions || []).filter(
      (question) => question.answerText?.trim()
    ).length,
  0
);

const practiceProgress =
  totalQuestions > 0
    ? Math.round((answeredQuestions / totalQuestions) * 100)
    : 0;

  // Google login protection
  const googleLoginRef = useRef(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    college: "",
    experience: "Fresher",
    education: "Bachelor's Degree",
  });

  const [interview, setInterview] = useState({
    company: "",
    topic: "Python",
    role: "Python Developer",
    difficulty: "Easy",
    resume: null,
    jobDescription: null,
    material: null,
  });

  // FETCH INTERVIEW HISTORY FROM BACKEND
useEffect(() => {
  const fetchInterviewHistory = async () => {
    if (!user || !["dashboard", "history"].includes(page)) {
      return;
    }

    try {
      setHistoryLoading(true);
      setHistoryError("");

      const response = await getInterviewHistoryAPI();

      console.log("INTERVIEW HISTORY RESPONSE:", response);

      setInterviewHistory(response.interviews || []);
    } catch (error) {
      console.error("History Fetch Error:", error);
      setHistoryError(
        error.message || "Failed to load interview history."
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  fetchInterviewHistory();
}, [user, page]);

  const go = (nextPage) => {
    setPage(nextPage);
    setMenuOpen(false);
    window.scrollTo(0, 0);
  };

  const updateForm = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const updateInterview = (e) => {
    setInterview({ ...interview, [e.target.name]: e.target.value });
  };

  // EMAIL SIGNUP - NODE.JS BACKEND + MONGODB
  const signup = async (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.college.trim()
    ) {
      alert("Please fill all required fields.");
      return;
    }

    try {
      // Step 1: Register user in Node.js backend
      await registerUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        college: form.college.trim(),
        experience: form.experience,
        education: form.education,
      });

      // Step 2: Login automatically to receive JWT token
      const loginResult = await loginUser({
        email: form.email.trim(),
        password: form.password,
      });

      if (!loginResult?.token || !loginResult?.user) {
        throw new Error(
          "Account created, but automatic login failed. Please login manually."
        );
      }

      const newUser = loginResult.user;

      // Step 3: Save JWT and user profile
      localStorage.setItem("authToken", loginResult.token);
      localStorage.setItem(
        "interviewUser",
        JSON.stringify(newUser)
      );

      setUser(newUser);

      alert("Account created successfully!");
      go("dashboard");

    } catch (error) {
      console.error("Signup Error:", error);
      alert(error.message || "Registration failed.");
    }
  };

  // EMAIL LOGIN - NODE.JS BACKEND + JWT
  const login = async (e) => {
    e.preventDefault();

    if (!form.email.trim() || !form.password) {
      alert("Please enter your email and password.");
      return;
    }

    try {
      const result = await loginUser({
        email: form.email.trim(),
        password: form.password,
      });

      if (!result?.token || !result?.user) {
        throw new Error("Invalid login response from server.");
      }

      const loggedInUser = result.user;

      // Save JWT token and user details
      localStorage.setItem("authToken", result.token);
      localStorage.setItem(
        "interviewUser",
        JSON.stringify(loggedInUser)
      );

      setUser(loggedInUser);

      alert("Login successful!");
      go("dashboard");

    } catch (error) {
      console.error("Login Error:", error);
      alert(error.message || "Login failed.");
    }
  };

  // GOOGLE LOGIN - FIREBASE (UNCHANGED)
  const googleLogin = async () => {
    // Prevent duplicate popup requests
    if (googleLoginRef.current) {
      return;
    }

    googleLoginRef.current = true;
    setGoogleLoading(true);

    try {
      const result = await signInWithPopup(
        auth,
        googleProvider
      );

      const savedUser = JSON.parse(
        localStorage.getItem("interviewUser") || "null"
      );

      const googleUser = {
        name: result.user.displayName || "Candidate",
        email: result.user.email,
        college:
          savedUser?.email === result.user.email
            ? savedUser.college
            : "",
        experience:
          savedUser?.email === result.user.email
            ? savedUser.experience
            : "",
        education:
          savedUser?.email === result.user.email
            ? savedUser.education
            : "",
      };

      localStorage.setItem(
        "interviewUser",
        JSON.stringify(googleUser)
      );

      setUser(googleUser);
      alert("Google login successful!");
      go("dashboard");

    } catch (error) {
      console.error("Google Login Error:", error);

      if (error.code === "auth/cancelled-popup-request") {
        console.log("Duplicate Google popup request cancelled.");
      } else if (error.code === "auth/popup-closed-by-user") {
        console.log("Google login cancelled by user.");
      } else {
        alert(error.message);
      }

    } finally {
      googleLoginRef.current = false;
      setGoogleLoading(false);
    }
  };

  // FORGOT PASSWORD - FIREBASE (UNCHANGED)
  const forgotPassword = async (e) => {
    e.preventDefault();

    const email = e.target.email.value;

    try {
      await sendPasswordResetEmail(auth, email);
      alert("Password reset link sent to your email.");
      go("login");
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  // LOGOUT
  const logout = async () => {
    try {
      await signOut(auth);

      localStorage.removeItem("interviewUser");
      localStorage.removeItem("authToken");

      setUser(null);

      setForm({
        name: "",
        email: "",
        password: "",
        college: "",
        experience: "Fresher",
        education: "Bachelor's Degree",
      });

      alert("Logged out successfully!");
      go("home");
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  
const startInterview = async () => {
  try {
    setApiLoading(true);
    setApiError("");

    setQuestionIndex(0);
    setAnswers([]);
    setEvaluationResults([]);
    setOverallScore(null);

    let documentId = null;

    // Upload selected study material
    if (materialMode === "upload") {
      if (!interview.material) {
        setApiError("Please select a PDF or DOCX file first.");
        return;
      }

      const uploadResponse = await uploadInterviewMaterialAPI(
        interview.material
      );

      documentId = uploadResponse.documentId;

      console.log("DOCUMENT UPLOAD RESPONSE:", uploadResponse);
    }

    // Generate interview questions
    const response = await startInterviewAPI({
      topic: interview.topic,
      role: interview.role,
      difficulty: interview.difficulty,
      documentId: documentId
    });

    console.log("START INTERVIEW RESPONSE:", response);

    setActiveInterviewId(response.interviewId);
    setQuestions(response.questions);

    go("interview");

  } catch (error) {
    console.error("Start Interview Error:", error);
    setApiError(error.message || "Failed to start interview.");
  } finally {
    setApiLoading(false);
  }
};


  const saveAnswer = (value) => {
    const updated = [...answers];
    updated[questionIndex] = value;
    setAnswers(updated);
  };

  const nextQuestion = async () => {
  try {
    setApiLoading(true);
    setApiError("");

    const currentQuestion = questions[questionIndex];
    const currentAnswer = answers[questionIndex] || "";

    if (!currentAnswer.trim()) {
      setApiError("Please enter your answer before continuing.");
      return;
    }

    const response = await submitAnswerAPI(
      activeInterviewId,
      currentQuestion.questionId,
      currentAnswer
    );

    console.log("ANSWER EVALUATION RESPONSE:", response);

    setEvaluationResults((previous) => [
      ...previous,
      response,
    ]);

    if (questionIndex < questions.length - 1) {
      setQuestionIndex((previous) => previous + 1);
    } else {
      setOverallScore(
        response.overallScore ??
        response.interview?.overallScore ??
        null
      );

      go("results");
    }
  } catch (error) {
    console.error("Answer Evaluation Error:", error);
    setApiError(error.message || "Failed to evaluate your answer.");
  } finally {
    setApiLoading(false);
  }
};

  const fileName = (file) =>
    file?.name || "No file selected";

  // HEADER
  const Header = () => (
    <header className="main-header">
      <button
  className="brand"
  onClick={() => go(user ? "dashboard" : "home")}
>
        <span className="brand-icon">◉</span>
        <span>
          AI MOCK
          <strong>INTERVIEW</strong>
        </span>
      </button>

      <nav className="main-nav">
  <button onClick={() => go(user ? "dashboard" : "home")}>
    Home
  </button>
  <button onClick={() => go("about")}>
    About
  </button>
  <button onClick={() => go("contact")}>
    Contact
  </button>
  {user && (
    <button onClick={() => go("history")}>
      History
    </button>
  )}
</nav>

      <div className="header-actions">
        {!user ? (
          <>
            <button
              className="button-light"
              onClick={() => go("login")}
            >
              Login
            </button>

            <button
              className="button-primary"
              onClick={() => go("signup")}
            >
              Sign Up
            </button>
          </>
        ) : (
          <div className="profile-menu">
            <button
              className="profile-trigger"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <span className="avatar">
                {user.name?.charAt(0).toUpperCase()}
              </span>
              <span>{user.name}</span>
              <span>⌄</span>
            </button>

            {menuOpen && (
              <div className="dropdown">
                <button onClick={() => go("dashboard")}>
                  Dashboard
                </button>
                <button onClick={() => go("profile")}>
                  My Profile
                </button>
                <button onClick={logout}>Sign Out</button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );

  // FOOTER
  const Footer = () => (
    <footer className="main-footer">
      <div className="footer-grid">
        <div>
          <h2 className="brand">
            AI MOCK INTERVIEW
          </h2>
          <p>
            Your Interview Practice Partner.
            Prepare with confidence and move towards your career goals.
          </p>
        </div>

        <div>
          <h4>PLATFORM</h4>
          <button onClick={() => go("home")}>Home</button>
          <button onClick={() => go(user ? "dashboard" : "login")}>
            Dashboard
          </button>
        </div>

        <div>
  <h4>ACCOUNT</h4>

  {user ? (
    <>
      <button onClick={() => go("dashboard")}>Dashboard</button>
      <button onClick={logout}>Sign Out</button>
    </>
  ) : (
    <>
      <button onClick={() => go("login")}>Login</button>
      <button onClick={() => go("signup")}>Sign Up</button>
    </>
  )}
</div>

        <div>
          <h4>SUPPORT</h4>
          <a href="mailto:231xa04e67@gmail.com">Contact Us</a>
          <a href="#help">Help Center</a>
        </div>
      </div>

      <p className="copyright">
        © 2026 AI Mock Interview. All rights reserved.
      </p>
    </footer>
  );

  // AUTH BACKGROUND
  const AuthBackground = () => (
    <div className="auth-art">
      <div className="auth-art-circle">AI</div>
      <h2>
        Prepare today.
        <br />
        Succeed tomorrow.
      </h2>
      <p>
        Build your confidence with structured interview practice.
      </p>
      <div className="auth-art-card">
        <span>✦</span> Your next opportunity starts here.
      </div>
    </div>
  );

  return (
    <div className="app">
      <Header />

      {/* HOME PAGE */}
      {page === "home" && (
        <main>
          <section className="hero-section">
            <div className="hero-copy">
              <span className="eyebrow">
                YOUR INTERVIEW PRACTICE PARTNER
              </span>

              <h1>
                Prepare Smarter.
                <br />
                <span>Interview Better.</span>
              </h1>

              <p>
                Get ready for your next career opportunity.
                Practice at your own pace, build confidence
                and take the next step towards your dream job.
              </p>

              <div className="hero-buttons">
  {!user && (
    <>
      <button
        className="button-primary large"
        onClick={() => go("signup")}
      >
        Sign Up
      </button>

      <button
        className="button-outline large"
        onClick={() => go("login")}
      >
        Login
      </button>
    </>
  )}

  {user && (
    <button
      className="button-primary large"
      onClick={() => go("dashboard")}
    >
      Go to Dashboard
    </button>
  )}
</div>

              <div className="hero-note">
                Practice • Prepare • Perform • Succeed
              </div>
            </div>

            <div className="hero-visual">
              <img
                src="https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1100&q=85"
                alt="Professional job interview meeting"
              />

              <div className="visual-card visual-card-one">
                <strong>✦ Your Career Journey</strong>
                <span>Every interview makes you stronger</span>
              </div>

              <div className="visual-card visual-card-two">
                <strong>✓ Be Interview Ready</strong>
                <span>Build confidence for your next opportunity</span>
              </div>
            </div>
          </section>

          <section className="intro-section">
            <span className="eyebrow">
              YOUR NEXT STEP STARTS HERE
            </span>

            <h2>
              Turn your preparation into
              <span> confidence.</span>
            </h2>

            <p>
              A simple and focused platform to help you prepare
              for interviews, improve your skills and move
              closer to your career goals.
            </p>
          </section>

          <section className="feature-section">
            <span className="eyebrow">WHY CHOOSE US</span>

            <h2>
              Prepare for your future
              <span> with confidence.</span>
            </h2>

            <div className="feature-grid">
              <article className="feature-card">
                <div className="feature-icon">🎯</div>
                <h3>Build Confidence</h3>
                <p>
                  Get comfortable with interview preparation
                  and improve your confidence.
                </p>
              </article>

              <article className="feature-card">
                <div className="feature-icon">📚</div>
                <h3>Learn and Prepare</h3>
                <p>
                  Prepare for different job roles with
                  a structured learning experience.
                </p>
              </article>

              <article className="feature-card">
                <div className="feature-icon">🚀</div>
                <h3>Reach Your Goals</h3>
                <p>
                  Take small steps every day towards
                  your professional career goals.
                </p>
              </article>
            </div>
          </section>

          <section className="steps-section">
            <span className="eyebrow">GETTING STARTED</span>

            <h2>
              Your journey in
              <span> three simple steps.</span>
            </h2>

            <div className="steps-grid">
              <article>
                <b>01</b>
                <h3>Create Account</h3>
                <p>Sign up and create your personal profile.</p>
              </article>

              <article>
                <b>02</b>
                <h3>Start Preparing</h3>
                <p>Choose your preferred role and begin practice.</p>
              </article>

              <article>
                <b>03</b>
                <h3>Move Forward</h3>
                <p>Keep improving and prepare for your career.</p>
              </article>
            </div>
          </section>

          <section className="cta-section">
            <h2>Take the next step in your career.</h2>
            <p>
              Start your interview preparation journey today.
            </p>

            <button
              className="button-white"
              onClick={() => go(user ? "dashboard" : "signup")}
            >
              Get Started →
            </button>
          </section>
        </main>
      )}

      {/* LOGIN PAGE */}
      {page === "login" && (
        <main className="auth-page">
          <AuthBackground />

          <form className="auth-card" onSubmit={login}>
            <span className="eyebrow">WELCOME BACK</span>
            <h1>Login to your account</h1>

            <p className="muted">
              Continue your interview preparation.
            </p>

            <label>Email address</label>
            <input
              name="email"
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={updateForm}
              required
            />

            <label>Password</label>
            <input
              name="password"
              type="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={updateForm}
              required
            />

            <button
              type="button"
              className="forgot-link"
              onClick={() => go("forgot")}
            >
              Forgot password?
            </button>

            <button
              className="button-primary full"
              type="submit"
            >
              Login
            </button>

            <div className="separator">
              <span>OR</span>
            </div>

            <button
              type="button"
              className="google-button"
              onClick={googleLogin}
              disabled={googleLoading}
            >
              <b>G</b>
              {googleLoading ? "Connecting..." : "Continue with Google"}
            </button>

            <p className="auth-switch">
              Don't have an account?
              <button
                type="button"
                onClick={() => go("signup")}
              >
                Sign Up
              </button>
            </p>
          </form>
        </main>
      )}

      {/* SIGNUP PAGE */}
      {page === "signup" && (
        <main className="auth-page signup-page">
          <AuthBackground />

          <form className="auth-card signup-card" onSubmit={signup}>
            <span className="eyebrow">CREATE YOUR ACCOUNT</span>
            <h1>Join AI Mock Interview</h1>

            <p className="muted">
              Tell us a little about yourself.
            </p>

            <div className="form-grid">
              <div className="field">
                <label>Full name *</label>
                <input
                  name="name"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={updateForm}
                  required
                />
              </div>

              <div className="field">
                <label>Email address *</label>
                <input
                  name="email"
                  type="email"
                  placeholder="Your email"
                  value={form.email}
                  onChange={updateForm}
                  required
                />
              </div>

              <div className="field">
                <label>Password *</label>
                <input
                  name="password"
                  type="password"
                  minLength="6"
                  placeholder="At least 6 characters"
                  value={form.password}
                  onChange={updateForm}
                  required
                />
              </div>

              <div className="field">
                <label>College name *</label>
                <input
                  name="college"
                  placeholder="Enter your college name"
                  value={form.college}
                  onChange={updateForm}
                  required
                />
              </div>

              <div className="field">
                <label>Experience level *</label>
                <select
                  name="experience"
                  value={form.experience}
                  onChange={updateForm}
                >
                  <option>Fresher</option>
                  <option>0–1 years</option>
                  <option>1–3 years</option>
                  <option>3–5 years</option>
                  <option>5+ years</option>
                </select>
              </div>

              <div className="field">
                <label>Highest education level *</label>
                <select
                  name="education"
                  value={form.education}
                  onChange={updateForm}
                >
                  <option>Intermediate / Diploma</option>
                  <option>Bachelor's Degree</option>
                  <option>Master's Degree</option>
                  <option>PhD</option>
                  <option>Other</option>
                </select>
              </div>
            </div>

            <button
              className="button-primary full"
              type="submit"
            >
              Create Account
            </button>

            <div className="separator">
              <span>OR</span>
            </div>

            <button
              type="button"
              className="google-button"
              onClick={googleLogin}
              disabled={googleLoading}
            >
              <b>G</b>
              {googleLoading ? "Connecting..." : "Continue with Google"}
            </button>

            <p className="auth-switch">
              Already have an account?
              <button
                type="button"
                onClick={() => go("login")}
              >
                Login
              </button>
            </p>
          </form>
        </main>
      )}

      {/* FORGOT PASSWORD PAGE */}
      {page === "forgot" && (
        <main className="auth-page">
          <AuthBackground />

          <form
            className="auth-card"
            onSubmit={forgotPassword}
          >
            <span className="eyebrow">ACCOUNT RECOVERY</span>
            <h1>Forgot password?</h1>
            <p className="muted">
              Enter your email to request a password reset.
            </p>

            <label>Email address</label>
            <input
              name="email"
              type="email"
              placeholder="Enter your registered email"
              required
            />

            <button
              className="button-primary full"
              type="submit"
            >
              Send Reset Link
            </button>

            <p className="auth-switch">
              <button
                type="button"
                onClick={() => go("login")}
              >
                ← Back to Login
              </button>
            </p>
          </form>
        </main>
      )}

      {/* DASHBOARD */}
      {page === "dashboard" && (
        <main className="dashboard-page page-container">
          <div className="welcome-panel">
            <div>
              <span className="eyebrow">
                YOUR PERSONAL DASHBOARD
              </span>
              <h1>Welcome, {user?.name || "Candidate"}!</h1>
              <p>
                Ready to take the next step in your career?
              </p>
              <button
                className="button-white"
                onClick={() => go("setup")}
              >
                Start New Interview →
              </button>
            </div>

            <div className="welcome-symbol">AI</div>
          </div>

          <h2 className="section-heading">Your overview</h2>

          <div className="stats-grid">
  <article className="stat-card">
    <span>Interview sessions</span>
    <strong>
      {historyLoading ? "..." : totalInterviewSessions}
    </strong>
    <small>Completed interviews</small>
  </article>

  <article className="stat-card">
    <span>Average score</span>
    <strong>
      {historyLoading ? "..." : `${averageScore}${averageScore !== "--" ? "/10" : ""}`}
    </strong>
    <small>Average AI evaluation score</small>
  </article>

  <article className="stat-card">
    <span>Practice progress</span>
    <strong>
      {historyLoading ? "..." : `${practiceProgress}%`}
    </strong>
    <small>Questions answered</small>
  </article>
</div>

          <div className="dashboard-columns">
            <section className="content-card">
              <h3>Start your preparation</h3>
              <p>
                Select your job role, difficulty and interview material to begin.
              </p>
              <button
                className="button-primary"
                onClick={() => go("setup")}
              >
                Set Up Interview
              </button>
            </section>

            <section className="content-card">
  <h3>Recent interviews</h3>

  {historyLoading ? (
    <p>Loading your interviews...</p>
  ) : historyError ? (
    <p className="error-message">{historyError}</p>
  ) : interviewHistory.length === 0 ? (
    <p>No interviews found. Start your first interview!</p>
  ) : (
    <div className="recent-interviews-list">
      {interviewHistory.slice(0, 3).map((item) => (
        <div
          className="answer-result"
          key={item._id}
        >
          <b>{item.topic} - {item.role}</b>

          <p>
            Difficulty: {item.difficulty}
          </p>

          <p>
            Status: {item.status}
          </p>

          <p>
            Score: {
              item.status === "Completed"
                ? `${item.overallScore}/10`
                : "Pending"
            }
          </p>

          <small>
            {item.createdAt
              ? new Date(item.createdAt).toLocaleDateString()
              : ""}
          </small>
        </div>
      ))}
    </div>
  )}

  <button
    className="button-outline"
    onClick={() => go("history")}
  >
    View All Interviews
  </button>
</section>
          </div>

          <section className="content-card profile-summary">
            <h3>Your profile</h3>
            <p><b>College:</b> {user?.college}</p>
            <p><b>Experience:</b> {user?.experience}</p>
            <p><b>Education:</b> {user?.education}</p>

            <button
              className="button-outline"
              onClick={() => go("profile")}
            >
              View Profile
            </button>
          </section>
        </main>
      )}

      {/* PROFILE PAGE */}
      {page === "profile" && (
        <main className="page-container narrow-page">
          <span className="eyebrow">ACCOUNT</span>
          <h1>My Profile</h1>

          <section className="content-card profile-card">
            <div className="large-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>

            <h2>{user?.name}</h2>
            <p>{user?.email}</p>
            <hr />

            <p><b>College:</b> {user?.college}</p>
            <p><b>Experience level:</b> {user?.experience}</p>
            <p><b>Education:</b> {user?.education}</p>

            <button
              className="button-outline"
              onClick={() => go("dashboard")}
            >
              Back to Dashboard
            </button>
          </section>
        </main>
      )}

      {/* INTERVIEW SETUP */}
      {page === "setup" && (
        <main className="page-container narrow-page">
          <span className="eyebrow">INTERVIEW PREPARATION</span>
          <h1>Interview Setup</h1>
          <p className="muted">
            Choose your preferences before starting.
          </p>

          <form
            className="content-card setup-form"
            onSubmit={(e) => {
              e.preventDefault();
              go("material");
            }}
          >

            <label>Interview Topic</label>
<select
  name="topic"
  value={interview.topic}
  onChange={updateInterview}
>
  <option value="Python">Python</option>
  <option value="Java">Java</option>
  <option value="JavaScript">JavaScript</option>
  <option value="React">React</option>
  <option value="SQL">SQL</option>
  <option value="Data Structures">Data Structures</option>
  <option value="Machine Learning">Machine Learning</option>
  <option value="Web Development">Web Development</option>
</select>

            <label>Company name (optional)</label>
            <input
              name="company"
              value={interview.company}
              onChange={updateInterview}
              placeholder="Enter company name"
            />

            <label>Job role</label>
            <select
              name="role"
              value={interview.role}
              onChange={updateInterview}
            >
              <option>Python Developer</option>
              <option>Java Developer</option>
              <option>Web Developer</option>
              <option>Frontend Developer</option>
              <option>Backend Developer</option>
              <option>Data Analyst</option>
              <option>Software Engineer</option>
            </select>

            <label>Difficulty</label>
            <select
              name="difficulty"
              value={interview.difficulty}
              onChange={updateInterview}
            >
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>

            <label>Upload resume (optional)</label>
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={(e) =>
                setInterview({
                  ...interview,
                  resume: e.target.files[0],
                })
              }
            />
            <small>{fileName(interview.resume)}</small>

            <label>Upload job description (optional)</label>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.txt"
              onChange={(e) =>
                setInterview({
                  ...interview,
                  jobDescription: e.target.files[0],
                })
              }
            />
            <small>{fileName(interview.jobDescription)}</small>

            <button className="button-primary full">
              Continue to Material Selection →
            </button>
          </form>
        </main>
      )}

      {/* MATERIAL SELECTION */}
      {page === "material" && (
        <main className="page-container narrow-page">
          <span className="eyebrow">STEP 2 · MATERIAL</span>
          <h1>Choose Interview Material</h1>
          <p className="muted">
            Select how you want to prepare for this interview.
          </p>

          <div className="material-options">
            <button
              className={`material-card ${
                materialMode === "upload" ? "selected" : ""
              }`}
              onClick={() => setMaterialMode("upload")}
            >
              <span>📄</span>
              <h3>Upload your own material</h3>
              <p>Use your own PDF or DOCX study material.</p>
            </button>

            <button
              className={`material-card ${
                materialMode === "knowledge" ? "selected" : ""
              }`}
              onClick={() => setMaterialMode("knowledge")}
            >
              <span>📚</span>
              <h3>Built-in knowledge base</h3>
              <p>Continue without uploading material.</p>
            </button>
          </div>

          {materialMode === "upload" && (
            <div className="content-card">
              <label>Upload PDF / DOCX material</label>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) =>
                  setInterview({
                    ...interview,
                    material: e.target.files[0],
                  })
                }
              />
              <small>{fileName(interview.material)}</small>
            </div>
          )}

          <button
  className="button-primary full"
  onClick={startInterview}
  disabled={apiLoading}
>
  {apiLoading ? "Generating Questions..." : "Start Interview →"}
</button>

{apiError && (
  <p className="error-message">
    {apiError}
  </p>
)}

          <button
            className="text-button"
            onClick={() => go("setup")}
          >
            ← Back to Setup
          </button>
        </main>
      )}

      {/* INTERVIEW PAGE */}
      {page === "interview" && (
        <main className="page-container narrow-page">
          <span className="eyebrow">LIVE PRACTICE SESSION</span>
          <h1>{interview.role} Interview</h1>

          <div className="progress-track">
            <div
              style={{
                width: `${
                  ((questionIndex + 1) / questions.length) * 100
                }%`,
              }}
            />
          </div>

          <p className="muted">
            Question {questionIndex + 1} of {questions.length} ·{" "}
            {interview.difficulty}
          </p>

          <section className="content-card question-card">
            <h2>{questions[questionIndex]?.questionText}</h2>
            <label>Your answer</label>

            <textarea
              rows="8"
              placeholder="Type your answer here..."
              value={answers[questionIndex] || ""}
              onChange={(e) => saveAnswer(e.target.value)}
            />

            <button
  className="button-primary full"
  onClick={nextQuestion}
  disabled={apiLoading}
>
  {apiLoading
    ? "Evaluating Answer..."
    : questionIndex === questions.length - 1
      ? "Submit Interview"
      : "Next Question →"}
</button>

{apiError && (
  <p className="error-message">
    {apiError}
  </p>
)}
          </section>
        </main>
      )}


{/* RESULTS PAGE */}
{page === "results" && (
  <main className="page-container narrow-page">
    <span className="eyebrow">INTERVIEW COMPLETED</span>
    <h1>Your Interview Results</h1>

    <section className="content-card result-score">
      <div className="score-circle">
        {overallScore !== null ? `${overallScore}/10` : "--"}
      </div>
      <h2>Interview submitted!</h2>
      <p>Your AI evaluation has been completed.</p>
    </section>


<section className="content-card">
  <h3>Individual Answers</h3>

  {questions.map((q, i) => {
    const evaluation = evaluationResults.find(
      (item) => item.question?.questionId === q.questionId
    );

    const evaluatedQuestion = evaluation?.question;

    return (
      <div className="answer-result" key={q.questionId || i}>
        <b>
          Q{i + 1}. {q.questionText}
        </b>

        <p>
          {answers[i] || "No answer provided."}
        </p>

        <p>
          <strong>
            Score: {evaluatedQuestion?.score ?? "Not evaluated"}
            {evaluatedQuestion?.score != null ? "/10" : ""}
          </strong>
        </p>

        <small>
          <strong>AI Feedback:</strong>
        </small>

        <p>
          {evaluatedQuestion?.feedback ||
            "Evaluation feedback is not available."}
        </p>
      </div>
    );
  })}
</section>


    <section className="content-card">
      <h3>Strengths and Improvements</h3>
      <p>
        Review the individual AI feedback above to understand
        your performance and areas for improvement.
      </p>
    </section>

    <button
      className="button-primary"
      onClick={() => go("dashboard")}
    >
      Back to Dashboard
    </button>

    <button
      className="button-outline"
      onClick={() => go("setup")}
    >
      Practice Again
    </button>
  </main>
)}


      
{/* HISTORY PAGE */}
{page === "history" && (
  <main className="page-container narrow-page">
    <h1>Previous Interviews</h1>
    <p>
      Review your previous interview sessions and AI evaluation scores.
    </p>

    {historyLoading ? (
      <section className="content-card">
        <p>Loading interview history...</p>
      </section>
    ) : historyError ? (
      <section className="content-card">
        <p className="error-message">{historyError}</p>
        <button
          className="button-outline"
          onClick={() => go("dashboard")}
        >
          Back to Dashboard
        </button>
      </section>
    ) : interviewHistory.length === 0 ? (
      <section className="content-card">
        <p>No interviews found yet. Start your first interview!</p>
        <button
          className="button-primary"
          onClick={() => go("setup")}
        >
          Start an Interview
        </button>
      </section>
    ) : (
      <section className="content-card">
        <h3>All Interview Sessions</h3>

        <div className="history-list">
          {interviewHistory.map((item) => (
            <article
              className="answer-result"
              key={item._id}
            >
              <h3>{item.topic} - {item.role}</h3>

              <p>
                <strong>Difficulty:</strong> {item.difficulty}
              </p>

              <p>
                <strong>Status:</strong> {item.status}
              </p>

              <p>
                <strong>Score:</strong>{" "}
                {item.status === "Completed"
                  ? `${item.overallScore}/10`
                  : "Not completed"}
              </p>

              <p>
                <strong>Questions:</strong>{" "}
                {item.questions?.length || 0}
              </p>

              <small>
                {item.createdAt
                  ? new Date(item.createdAt).toLocaleString()
                  : ""}
              </small>
            </article>
          ))}
        </div>
      </section>
    )}

    <button
      className="button-outline"
      onClick={() => go("dashboard")}
    >
      Back to Dashboard
    </button>
  </main>
)}



{/* ABOUT PAGE */}
{page === "about" && (
  <main className="about-page">
    <section className="about-hero">
      <div className="about-hero-content">
        <span className="eyebrow">GET TO KNOW US</span>
        <h1>
          Empowering Your
          <span> Interview Journey.</span>
        </h1>
        <p>
          We help students and job seekers prepare smarter,
          practice confidently and take meaningful steps
          towards their dream careers.
        </p>
        <button
          className="button-white"
          onClick={() => go(user ? "dashboard" : "signup")}
        >
          Start Your Journey →
        </button>
      </div>

      <div className="about-hero-art">
        <div className="about-art-circle">AI</div>
        <div className="about-art-card">
          <span>✦</span>
          Practice. Improve. Succeed.
        </div>
      </div>
    </section>

    <section className="about-intro">
      <span className="eyebrow">WHO WE ARE</span>
      <h2>
        Preparation meets
        <span> intelligence.</span>
      </h2>
      <p>
        AI Mock Interview is an AI-powered interview practice
        platform built to make interview preparation more
        accessible, structured and effective.
        Our platform generates interview questions and
        evaluates your answers with scores and feedback,
        helping you understand where you can improve.
      </p>
    </section>

    <section className="about-mission-section">
      <article className="about-info-card">
        <div className="about-info-icon">🎯</div>
        <h3>Our Mission</h3>
        <p>
          To make quality interview preparation accessible
          to every student and job seeker through
          intelligent technology and meaningful feedback.
        </p>
      </article>

      <article className="about-info-card">
        <div className="about-info-icon">🌟</div>
        <h3>Our Vision</h3>
        <p>
          To help individuals become confident,
          well-prepared professionals who are ready
          to take on new career opportunities.
        </p>
      </article>
    </section>

    <section className="about-features">
      <span className="eyebrow">WHAT WE OFFER</span>
      <h2>
        Everything you need to
        <span> practice better.</span>
      </h2>

      <div className="about-feature-grid">
        <article>
          <span>🤖</span>
          <h3>AI-Generated Questions</h3>
          <p>
            Practice with questions generated according
            to your selected topic and job role.
          </p>
        </article>

        <article>
          <span>📊</span>
          <h3>Smart Evaluation</h3>
          <p>
            Receive scores and AI-powered feedback
            on your submitted answers.
          </p>
        </article>

        <article>
          <span>📈</span>
          <h3>Track Your Progress</h3>
          <p>
            Review your previous sessions and
            monitor your interview preparation.
          </p>
        </article>

        <article>
          <span>🎓</span>
          <h3>Flexible Practice</h3>
          <p>
            Choose different topics, roles and
            difficulty levels for your practice.
          </p>
        </article>
      </div>
    </section>

    <section className="about-process">
      <span className="eyebrow">HOW IT WORKS</span>
      <h2>Your preparation journey</h2>

      <div className="about-process-grid">
        <article>
          <b>01</b>
          <h3>Create Your Account</h3>
          <p>Join the platform and set up your profile.</p>
        </article>

        <article>
          <b>02</b>
          <h3>Choose Your Preferences</h3>
          <p>Select your topic, role and difficulty.</p>
        </article>

        <article>
          <b>03</b>
          <h3>Practice and Answer</h3>
          <p>Answer AI-generated interview questions.</p>
        </article>

        <article>
          <b>04</b>
          <h3>Review Your Results</h3>
          <p>Understand your scores and feedback.</p>
        </article>
      </div>
    </section>

    <section className="about-tech">
      <span className="eyebrow">POWERED BY TECHNOLOGY</span>
      <h2>Our Technology Stack</h2>
      <p>
        Built using modern web technologies and
        AI-powered services.
      </p>

      <div className="tech-list">
        {[
          "React.js",
          "Node.js",
          "Express.js",
          "Python",
          "FastAPI",
          "MongoDB",
          "Gemini AI",
          "RAG",
        ].map((technology) => (
          <span key={technology}>{technology}</span>
        ))}
      </div>
    </section>

    <section className="about-cta">
      <h2>Your next opportunity starts with preparation.</h2>
      <p>
        Take the first step towards becoming interview-ready.
      </p>
      <button
        className="button-white"
        onClick={() => go(user ? "dashboard" : "signup")}
      >
        Get Started Today →
      </button>
    </section>
  </main>
)}


{/* CONTACT PAGE */}
{page === "contact" && (
  <main className="contact-page">
    <section className="contact-hero">
      <span className="eyebrow">WE ARE HERE TO HELP</span>
      <h1>
        Let's Start a
        <span> Conversation.</span>
      </h1>
      <p>
        Have a question, suggestion or feedback?
        We'd love to hear from you.
      </p>
    </section>

    <section className="contact-layout">
      <div className="contact-information">
        <span className="eyebrow">CONTACT INFORMATION</span>
        <h2>Get in touch with us.</h2>
        <p>
          Reach out to us for platform-related questions,
          suggestions or general assistance.
        </p>

        <div className="contact-info-card">
          <div className="contact-info-icon">✉</div>
          <div>
            <h3>Email Support</h3>
            <a href="mailto:231xa04e67@gmail.com">
              231xa04e67@gmail.com
            </a>
          </div>
        </div>

        <div className="contact-info-card">
          <div className="contact-info-icon">💬</div>
          <div>
            <h3>Feedback</h3>
            <p>
              Share your ideas and suggestions
              to help us improve.
            </p>
          </div>
        </div>

        <div className="contact-info-card">
          <div className="contact-info-icon">🎯</div>
          <div>
            <h3>Our Purpose</h3>
            <p>
              Helping candidates prepare with
              confidence for their careers.
            </p>
          </div>
        </div>

        <div className="contact-decoration">
          AI MOCK INTERVIEW
          <span>Your Interview Practice Partner.</span>
        </div>
      </div>

      <div className="contact-form-card">
        <span className="eyebrow">SEND US A MESSAGE</span>
        <h2>We'd love to hear from you!</h2>
        <p>
          Fill in the details below.
        </p>

        <form onSubmit={submitContactForm}>
          <div className="contact-form-row">
            <div className="contact-field">
              <label htmlFor="contact-name">Your Name *</label>
              <input
                id="contact-name"
                name="name"
                type="text"
                placeholder="Enter your name"
                value={contactForm.name}
                onChange={updateContactForm}
                maxLength={100}
                required
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-email">Email Address *</label>
              <input
                id="contact-email"
                name="email"
                type="email"
                placeholder="Enter your email"
                value={contactForm.email}
                onChange={updateContactForm}
                maxLength={254}
                required
              />
            </div>
          </div>

          <div className="contact-field">
            <label htmlFor="contact-subject">Subject *</label>
            <input
              id="contact-subject"
              name="subject"
              type="text"
              placeholder="What is this about?"
              value={contactForm.subject}
              onChange={updateContactForm}
              maxLength={150}
              required
            />
          </div>

          <div className="contact-field">
            <label htmlFor="contact-message">Your Message *</label>
            <textarea
              id="contact-message"
              name="message"
              rows={6}
              placeholder="Write your message here..."
              value={contactForm.message}
              onChange={updateContactForm}
              maxLength={5000}
              required
            />
          </div>

          <button
            type="submit"
            className="button-primary contact-submit"
            disabled={contactLoading}
          >
            {contactLoading ? "Submitting..." : "Submit Message →"}
          </button>

          {contactStatus === "success" && (
            <p className="contact-success" role="status">
              ✓ Thank you! Your demo submission was successful.
              No email has been sent.
            </p>
          )}
        </form>

        <small className="contact-note">
          This is currently a demo contact form.
          Email delivery is not enabled yet.
        </small>
      </div>
    </section>
  </main>
)}



      <Footer />
    </div>
  );
}

export default App;
