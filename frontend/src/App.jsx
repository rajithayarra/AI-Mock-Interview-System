
{page === 'home' && (
  <>
    <nav className="home-navbar">
      <h2 className="home-logo">INTERVIEW<span>AI</span></h2>

      <div className="home-nav-links">
        <a href="#usecases">Use Cases⌄</a>
        <a href="#resources">Resources⌄</a>
        <a href="#pricing">Pricing</a>
        <a href="#contact">Contact Us</a>
      </div>

      <div className="home-auth">
        <button className="university-btn">University Login</button>
        <button className="signup-btn"
          onClick={() => openAuth('signup')}>Sign Up</button>
        <button className="login-btn-home"
          onClick={() => openAuth('login')}>Login</button>
      </div>
    </nav>

    <main className="home-page">
      <section className="home-hero">
        <span className="home-tag">AI POWERED INTERVIEW PREPARATION</span>

        <h1>
          Your preparation.<br />
          <span>Your opportunity.</span>
        </h1>

        <p>
          Practice real interview scenarios, improve your communication
          and get ready for your next career opportunity.
        </p>

        <button className="hero-start"
          onClick={() => openAuth('signup')}>
          Start Practicing →
        </button>

        <div className="hero-art">
          <div className="float-card card-left">
            <span>✦ Your Resume</span>
            <h4>Make your experience count</h4>
            <p>Skills · Projects · Experience</p>
          </div>

          <div className="float-card card-right">
            <span>🎤 Interview Practice</span>
            <h4>AI Interview Session</h4>
            <p>Real-time interview preparation</p>
          </div>

          <div className="person-image">
            <img
              src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=750&q=85"
              alt="Student working with laptop"
            />
          </div>

          <div className="float-card card-bottom">
            <span>✦ AI Feedback</span>
            <h4>Improve your answers</h4>
            <p>Practice · Feedback · Growth</p>
          </div>
        </div>
      </section>

      <section className="home-intro" id="usecases">
        <span className="home-tag">YOUR PERSONAL INTERVIEW COACH</span>
        <h2>AI Practice Studio for<br />
          <span>Job Interviews.</span>
        </h2>
        <p>
          Practice real scenarios, improve confidence and get
          interview-ready with intelligent AI assistance.
        </p>

        <div className="intro-preview">
          <div className="preview-top">
            <span>INTERVIEWAI</span>
            <span>Practice Dashboard</span>
          </div>
          <div className="preview-content">
            <div className="preview-circle">AI</div>
            <div>
              <h3>Your next interview starts here.</h3>
              <p>Personalized interview preparation</p>
              <button onClick={() => openAuth('signup')}>
                Get Started →
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="home-features" id="resources">
        <span className="home-tag">EXPLORE THE PLATFORM</span>
        <h2>Get ready for your <span>next step.</span></h2>

        <div className="home-feature-grid">
          <div className="home-feature">
            <div>🎓</div>
            <h3>Interview Practice</h3>
            <p>Prepare for technical and HR interviews.</p>
          </div>

          <div className="home-feature">
            <div>💬</div>
            <h3>Communication</h3>
            <p>Build confidence in your interview answers.</p>
          </div>

          <div className="home-feature">
            <div>🤖</div>
            <h3>AI Assistance</h3>
            <p>Get intelligent feedback on your responses.</p>
          </div>

          <div className="home-feature">
            <div>📈</div>
            <h3>Career Preparation</h3>
            <p>Track your preparation and improvement.</p>
          </div>
        </div>
      </section>

      <section className="home-stats" id="pricing">
        <div>
          <h2>01</h2>
          <h3>Practice</h3>
          <p>Prepare with interview scenarios.</p>
        </div>
        <div>
          <h2>02</h2>
          <h3>Improve</h3>
          <p>Learn from your practice sessions.</p>
        </div>
        <div>
          <h2>03</h2>
          <h3>Succeed</h3>
          <p>Build confidence for your next opportunity.</p>
        </div>
      </section>

      <section className="home-cta">
        <h2>Ready for your next interview?</h2>
        <p>Start preparing for your dream career today.</p>
        <button onClick={() => openAuth('signup')}>
          Create Free Account →
        </button>
      </section>
    </main>

    <footer className="home-footer" id="contact">
      <div className="footer-brand">
        <h2>INTERVIEW<span>AI</span></h2>
        <p>Your personal AI-powered interview preparation platform.</p>
      </div>

      <div className="footer-column">
        <h4>PLATFORM</h4>
        <a href="#usecases">Use Cases</a>
        <a href="#resources">Resources</a>
        <a href="#pricing">Pricing</a>
      </div>

      <div className="footer-column">
        <h4>ACCOUNT</h4>
        <a href="#home" onClick={() => openAuth('login')}>Login</a>
        <a href="#home" onClick={() => openAuth('signup')}>Sign Up</a>
      </div>

      <div className="footer-column">
        <h4>SUPPORT</h4>
        <a href="mailto:support@example.com">Contact Us</a>
        <a href="#contact">Help Center</a>
      </div>

      <div className="footer-bottom">
        © 2026 InterviewAI. All rights reserved.
      </div>
    </footer>
  </>
)}
