
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

function ClipsPage({ memes }) {
  const [activeTab, setActiveTab] = useState('Images');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [languages, setLanguages] = useState([]);
  const [searchParams] = useSearchParams();
  const selectedCategory = searchParams.get('category') || '';
  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const response = await fetch(
          'http://localhost:5000/api/memes/filters'
        );

        const data = await response.json();

        setLanguages(data.languages);

      } catch (error) {
        console.error('Could not fetch languages:', error);
      }
    };

    fetchLanguages();
  }, []);


  const [selectedLanguage, setSelectedLanguage] = useState('');

  const mediaTypeMap = {
    Images: 'Image',
    GIFs: 'GIF',
    Clips: 'Clip'
  };

  const memesToDisplay = searchResults ?? memes;

  const filteredMemes = memesToDisplay.filter((meme) => {
    const matchesMediaType = meme.media_type === mediaTypeMap[activeTab];

    const matchesLanguage =
      selectedLanguage === '' || meme.language === selectedLanguage;

    const matchesCategory =
      selectedCategory === '' ||
      meme.categories?.includes(selectedCategory);

    return matchesMediaType && matchesLanguage && matchesCategory;
  });

  const handleSearch = async (event) => {

    if (event.key === 'Enter') {
      if (!searchQuery.trim()) {
        return;
      }
      try {
        const response = await fetch(
          `http://localhost:5000/api/memes/search?q=${encodeURIComponent(searchQuery)}`
        );

        const data = await response.json();

        setSearchResults(data.memes);
      } catch (error) {
        console.error('Search failed:', error);
      }
    }
  };

  return (
    <div className="clips-page">

      {/* Search bar */}
      <section className="clips-search">
        <input
          type="text"
          placeholder="Describe the situation to find a meme..."
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          onKeyDown={handleSearch}
        />
        {searchResults !== null && (
          <button
            onClick={() => {
              setSearchQuery('');
              setSearchResults(null);
            }}
          >
            Clear Search
          </button>
        )}
      </section>


      {/* Media tabs */}
      <section className="media-tabs">
        <button
          className={activeTab === 'Images' ? 'active' : ''}
          onClick={() => setActiveTab('Images')}
        >
          Images
        </button>

        <button
          className={activeTab === 'GIFs' ? 'active' : ''}
          onClick={() => setActiveTab('GIFs')}
        >
          GIFs
        </button>

        <button
          className={activeTab === 'Clips' ? 'active' : ''}
          onClick={() => setActiveTab('Clips')}
        >
          Clips
        </button>
      </section>

      {/* Filters */}

      <section className="filters-section">
        <select
          value={selectedLanguage}
          onChange={(event) => setSelectedLanguage(event.target.value)}
        >
          <option value="">All Languages</option>

          {languages.map((language) => (
            <option key={language} value={language}>
              {language}
            </option>
          ))}
        </select>
      </section>


      {/* Media grid */}
      <section className="clips-grid">
        {filteredMemes.length > 0 ? (
          filteredMemes.map((meme) => (
            <div className="clip-card" key={meme.id}>
              <img
                src={`http://localhost:5000/memes/${meme.file_path}`}
                alt="Meme"
              />

              <a
                href={`http://localhost:5000/memes/${meme.file_path}`}
                download
              >
                Download
              </a>
            </div>
          ))
        ) : (
          <p>
            {searchResults !== null
              ? 'No memes found for your search.'
              : `No ${activeTab.toLowerCase()} available yet.`}
          </p>
        )}
      </section>

    </div>
  );
}

export default ClipsPage;
