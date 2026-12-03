import { useState } from 'react';

function App() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(true);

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
      .then(data => setMessage(data.message))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  };



  return (
    <div>
      <h1>{isRegistering ? 'Create an Account' : 'Welcome Back'}</h1>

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



      <button onClick={sendData} disabled={loading}>
        {loading
          ? 'Processing...'
          : isRegistering
            ? 'Register'
            : 'Login'}
      </button>

      <p>
        {isRegistering
          ? 'Already have an account?'
          : "Don't have an account?"}
        <button
          onClick={() => {
            setIsRegistering(!isRegistering);
            setError('');
            setMessage('');
          }}
        >
          {isRegistering ? 'Login' : 'Register'}
        </button>
      </p>

      <p>{message}</p>
      <p>{error}</p>
    </div>
  );
}

export default App;