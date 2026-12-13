import { Link } from 'react-router-dom';


function HomePage({
  token,
  showProfile,
  setShowProfile,
  setShowAuth,
  handleLogout,
  memes
}) {
  const categories = [
    { name: 'Trending', image: 'mirzapur.jpg' },
    { name: 'Savage', image: 'divaa.jpg' },
    { name: 'Funny', image: 'overacting.jpg' },
    { name: 'Emotional', image: 'trust.jpg' },
    { name: 'Friends', image: 'tmkoc.jpg' },
    { name: 'Family', image: 'zubaan.jpg' }
  ];
  return (
    <main className="homepage">


      {/* Hero */}
      <section className="hero-section">
        <p className="hero-eyebrow">YOUR DAILY DOSE OF HUMOUR</p>

        <h2>
          Every situation deserves
          <span> a meme.</span>
        </h2>

        <p className="hero-description">
          Because sometimes, a meme says it better than words.
        </p>

        <div className="search-container">
          <input
            type="text"
            placeholder="Describe the situation to memeify it..."
          />
          <button>Search</button>
        </div>
      </section>

      {/* Categories */}
      <section className="categories-section">
        <div className="section-heading">
          <p>FIND YOUR MOOD</p>
          <h2>Search by categories</h2>
        </div>

        <div className="category-grid">
          {categories.map(category => {
            const featuredMeme = memes.find(
              meme => meme.file_path.toLowerCase() === category.image.toLowerCase()
            );

            return (
              <Link
                to={`/clips?category=${encodeURIComponent(category.name)}`}
                className={`category-card category-${category.name.toLowerCase()}`}
                key={category.name}
              >
                <div className="category-image">
                  {featuredMeme ? (
                    <img
                      src={`http://localhost:5000/memes/${encodeURIComponent(featuredMeme.file_path)}`}
                      alt={category.name}
                    />
                  ) : (
                    <p>More memes coming soon!</p>
                  )}
                </div>

                <h3>{category.name}</h3>
              </Link>
            );
          })}
        </div>
      </section>

    </main>
  );
}

export default HomePage;
