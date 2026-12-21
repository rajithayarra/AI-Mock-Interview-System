
.login-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 30px 20px;
  background: linear-gradient(135deg, #101827, #1e3a5f, #172554);
  font-family: Arial, sans-serif;
}

.login-card {
  width: 100%;
  max-width: 420px;
  padding: 40px;
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 10px 35px rgba(0, 0, 0, 0.25);
}

.login-card h1 {
  text-align: center;
  color: #172554;
  margin-bottom: 10px;
}

.login-card p {
  text-align: center;
  color: #64748b;
  margin-bottom: 25px;
}

.login-card form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.login-card label {
  color: #334155;
  font-weight: 600;
}

.login-card input {
  padding: 13px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 15px;
  outline: none;
}

.login-card input:focus {
  border-color: #2563eb;
}

.login-card form button,
.google-button {
  padding: 13px;
  border: none;
  border-radius: 8px;
  background: #2563eb;
  color: white;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
}

.login-card form button:hover {
  background: #1d4ed8;
}

.forgot-link {
  text-align: right !important;
  margin-top: 15px;
}

.login-card a {
  color: #2563eb;
  text-decoration: none;
}

.login-divider {
  text-align: center;
  margin: 20px 0;
  color: #94a3b8;
}

.google-button {
  width: 100%;
  background: white;
  color: #334155;
  border: 1px solid #cbd5e1;
}

.google-button:hover {
  background: #f1f5f9;
}

.signup-link {
  margin-top: 25px;
}
