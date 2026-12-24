
import { useState, useRef } from "react";

import { signInWithPopup, sendPasswordResetEmail, signOut } from "firebase/auth";

import { auth, googleProvider } from "./firebase";

import { registerUser, loginUser, startInterviewAPI, submitAnswerAPI, getInterviewHistoryAPI, getInterviewDetailsAPI } from "./api";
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

    const response = await startInterviewAPI({
      topic: interview.topic,
      role: interview.role,
      difficulty: interview.difficulty,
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
      <button className="brand" onClick={() => go("home")}>
        <span className="brand-icon">◉</span>
        <span>
          AI MOCK
          <strong>INTERVIEW</strong>
        </span>
      </button>

      <nav className="main-nav">
        <button onClick={() => go("home")}>Home</button>
        <button onClick={() => go("home")}>About</button>
        <button onClick={() => go("home")}>Contact</button>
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
          <button onClick={() => go("login")}>Login</button>
          <button onClick={() => go("signup")}>Sign Up</button>
        </div>

        <div>
          <h4>SUPPORT</h4>
          <a href="mailto:support@example.com">Contact Us</a>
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
              onClick={() => go("signup")}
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
              <strong>0</strong>
              <small>Completed interviews</small>
            </article>

            <article className="stat-card">
              <span>Average score</span>
              <strong>--</strong>
              <small>After your first interview</small>
            </article>

            <article className="stat-card">
              <span>Practice progress</span>
              <strong>0%</strong>
              <small>Your preparation journey</small>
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
              <h3>Previous interviews</h3>
              <p>
                Your completed interview sessions will appear here.
              </p>
              <button
                className="button-outline"
                onClick={() => go("history")}
              >
                View History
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
              accept=".pdf,.doc,.docx"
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

          <section className="content-card">
            <p>No completed interviews are saved yet.</p>
            <button
              className="button-primary"
              onClick={() => go("setup")}
            >
              Start an Interview
            </button>
          </section>
        </main>
      )}

      <Footer />
    </div>
  );
}

export default App;
