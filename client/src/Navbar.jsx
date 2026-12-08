
import { Link } from 'react-router-dom';

function Navbar({
  token,
  showProfile,
  setShowProfile,
  setShowAuth,
  handleLogout
}) {
  return (
    <nav className="main-navigation">
      <Link to="/" className="brand-link">
        <h1 className="brand-name">MEMEify it</h1>
      </Link>

      <div className="navigation-links">
        <Link to="/clips">Clips</Link>
        <Link to="/audios">Audios</Link>
        <Link to="/create">Create</Link>

        <div className="profile-container">
          <button
            className="profile-button"
            onClick={() => setShowProfile(!showProfile)}
          >
            Profile
          </button>

          {showProfile && (
            <div className="profile-dropdown">
              {!token ? (
                <>
                  <p>You are not logged in.</p>
                  <button onClick={() => {
                    setShowAuth(true);
                    setShowProfile(false);
                  }}>
                    Login / Register
                  </button>
                </>
              ) : (
                <>
                  <p>You are logged in!</p>
                  <button onClick={handleLogout}>
                    Logout
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
