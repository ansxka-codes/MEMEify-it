
import { useState, useEffect } from 'react';

function AudiosPage() {
  // Stores audio records fetched from the backend
  const [audios, setAudios] = useState([]);

  // Stores the search text
  const [searchQuery, setSearchQuery] = useState('');

  // Stores the selected category
  const [selectedCategory, setSelectedCategory] = useState('');

  // Fetch audio records when the page loads
  useEffect(() => {
    const fetchAudios = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/audios');

        if (!response.ok) {
          throw new Error('Failed to fetch audios!');
        }

        const data = await response.json();
        setAudios(data.audios);
      } catch (error) {
        console.error('Could not fetch audios:', error);
      }
    };

    fetchAudios();
  }, []);

  // Filter audios using search text and selected category
  const filteredAudios = audios.filter((audio) => {
    const matchesSearch =
      audio.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      audio.category.some((category) =>
        category.toLowerCase().includes(searchQuery.toLowerCase())
      );

    const matchesCategory =
      selectedCategory === '' ||
      audio.category.includes(selectedCategory);

    return matchesSearch && matchesCategory;
  });

  // Get unique categories from the audio records
  const categories = [
    ...new Set(audios.flatMap((audio) => audio.category))
  ];

  return (
    <div className="audios-page">

      <div className="audios-header">
        <h1>Audios</h1>
        <p>Find the perfect audio for your meme!</p>
      </div>

      {/* Search and category controls */}
      <div className="audio-controls">

        <input
          type="text"
          placeholder="Search for an audio..."
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
        />

        <select
          value={selectedCategory}
          onChange={(event) => setSelectedCategory(event.target.value)}
        >
          <option value="">All Categories</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

      </div>

      {/* Audio list */}
      <div className="audios-list">
        {filteredAudios.length > 0 ? (
          filteredAudios.map((audio) => (
            <div className="audio-row" key={audio.id}>

              <h3 className="audio-title">{audio.title}</h3>

              <audio controls>
                <source
                  src={`http://localhost:5000/audios/${audio.file_path}`}
                  type="audio/mpeg"
                />
                Your browser does not support audio playback.
              </audio>

              {audio.downloadable && (
                <a
                  className="audio-download"
                  href={`http://localhost:5000/audios/${audio.file_path}`}
                  download
                >
                  Download
                </a>
              )}

            </div>
          ))
        ) : (
          <p>No audios found.</p>
        )}
      </div>

    </div>
  );
}

export default AudiosPage;
