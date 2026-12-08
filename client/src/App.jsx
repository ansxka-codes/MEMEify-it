import { useState, useEffect } from 'react';
import './App.css';
import HomePage from './HomePage-final.jsx';
import { Routes, Route } from 'react-router-dom';
import ClipsPage from './ClipsPage.jsx';
import AudiosPage from './AudiosPage.jsx';
import CreateMemePage from './CreateMemePage.jsx';
import Navbar from './Navbar.jsx';

function App() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(true);
  const [token, setToken] = useState('');
  const [memes, setMemes] = useState([]);
  const [memesLoading, setMemesLoading] = useState(true);
  const [memesError, setMemesError] = useState('');
  const [showProfile, setShowProfile] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  

  useEffect(() => {
    fetch('http://localhost:5000/api/memes')
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch memes!');
        }

        return response.json();
      })
      .then(data => {
        setMemes(data.memes);
      })
      .catch(error => {
        setMemesError(error.message);
      })
      .finally(() => {
        setMemesLoading(false);
      });
  }, []);

  const sendData = () => {
    setLoading(true);
    setError('');
    setMessage('');

    if (isRegistering && password !== confirmPassword) {
      setError('Passwords do not match!');
      setLoading(false);
      return;
    }

    const endpoint = isRegistering
      ? '/api/register'
      : '/api/login';

    const requestBody = isRegistering
      ? { username, email, password }
      : { email, password };

    fetch(`http://localhost:5000${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    })
      .then(async response => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Something went wrong!');
        }

        return data;
      })
      .then(data => {
        setMessage(data.message);

        if (!isRegistering) {
          setToken(data.token);
        }
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  };

  const getProtectedData = () => {
    fetch('http://localhost:5000/api/protected', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(response => response.json())
      .then(data => {
        setMessage(data.message);
      })
      .catch(err => setError(err.message));
  };
  const handleLogout = () => {
    setToken('');
    setMessage('You have been logged out successfully!');
    setError('');
  };
  return (
    <div>
      <Navbar
        token={token}
        showProfile={showProfile}
        setShowProfile={setShowProfile}
        setShowAuth={setShowAuth}
        handleLogout={handleLogout}
      />
      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              token={token}
              showProfile={showProfile}
              setShowProfile={setShowProfile}
              setShowAuth={setShowAuth}
              handleLogout={handleLogout}
              memes={memes}
            />

          }
        />
        <Route
          path="/clips"
          element={<ClipsPage memes={memes} />}
        />

        <Route
          path="/audios"
          element={<AudiosPage />}
        />

        <Route path="/create" element={<CreateMemePage />} />
      </Routes>


      {showAuth && (<>
        <div className="auth-overlay">

          <div className="auth-modal">
            <button
              className="close-auth"
              onClick={() => setShowAuth(false)}
            >
              ×
            </button>

            <h2 className="auth-brand">MEMEify it</h2>

            <h1>
              {isRegistering ? 'Create an Account' : 'Welcome Back!'}
            </h1>

            <p className="auth-subtitle">
              {isRegistering
                ? 'Join us and find your perfect meme.'
                : "Let's get you meme-ing."}
            </p>

            <div className="auth-tabs">
              <button
                className={!isRegistering ? 'active' : ''}
                onClick={() => {
                  setIsRegistering(false);
                  setError('');
                  setMessage('');
                }}
              >
                Login
              </button>

              <button
                className={isRegistering ? 'active' : ''}
                onClick={() => {
                  setIsRegistering(true);
                  setError('');
                  setMessage('');
                }}
              >
                Register
              </button>
            </div>

            {isRegistering && (
              <input
                type="text"
                placeholder="Enter your name"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            )}

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {isRegistering && (
              <input
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            )}

            <button
              className="auth-submit"
              onClick={sendData}
              disabled={loading}
            >
              {loading
                ? 'Processing...'
                : isRegistering
                  ? 'Create Account'
                  : 'Login'}
            </button>



            {token && (
              <button className="auth-secondary" onClick={handleLogout}>
                Logout
              </button>
            )}

            <p className="auth-message">{message}</p>
            <p className="auth-error">{error}</p>
          </div>

        </div>
      </>)}


    </div>
  );
}

export default App;