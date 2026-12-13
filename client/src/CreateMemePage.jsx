
import { useState } from 'react';

function CreateMemePage() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');

  const [textBoxes, setTextBoxes] = useState([
    {
      id: 1,
      text: '',
      top: 10,
      left: 50,
      fontSize: 32,
      color: '#ffffff'
    }
  ]);

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (file) {
      setSelectedFile(file);

      const fileUrl = URL.createObjectURL(file);
      setPreviewUrl(fileUrl);
    }
  };

  const updateTextBox = (id, property, value) => {
    setTextBoxes((currentBoxes) =>
      currentBoxes.map((box) =>
        box.id === id
          ? { ...box, [property]: value }
          : box
      )
    );
  };

  return (
    <div className="create-meme-page">

      <div className="create-meme-header">
        <h1>Create Your Own Meme</h1>
        <p>Turn your imagination into a meme!</p>
      </div>

      <div className="meme-editor">

        {/* Left section: Upload media */}
        <div className="editor-upload">
          <h2>Upload Your Media</h2>
          <p>Choose an image or video to get started.</p>

          <input
            className="upload-input"
            type="file"
            accept="image/*,video/*"
            onChange={handleFileChange}
          />
          {selectedFile && (
            <button
              className="remove-button"
              onClick={() => {
                setSelectedFile(null);
                setPreviewUrl('');
              }}
            >
              Remove Media
            </button>
          )}
        </div>

        {/* Middle section: Meme preview */}
        <div className="editor-preview">
          <h2>Preview</h2>

          <div className="preview-area">
            {previewUrl && selectedFile ? (
              <div className="media-canvas">

                {selectedFile.type.startsWith('image/') ? (
                  <img
                    src={previewUrl}
                    alt="Meme preview"
                    className="media-preview"
                  />
                ) : (
                  <video
                    src={previewUrl}
                    controls
                    className="media-preview"
                  />
                )}

                {textBoxes.map((box) =>
                  box.text && (
                    <div
                      key={box.id}
                      className="meme-text-overlay"
                      style={{
                        top: `${box.top}%`,
                        left: `${box.left}%`,
                        fontSize: `${box.fontSize}px`,
                        color: box.color
                      }}
                    >
                      {box.text}
                    </div>
                  )
                )}

              </div>
            ) : (
              <p>Your meme will appear here.</p>
            )}
          </div>
        </div>

        {/* Right section: Text customization */}
        <div className="editor-tools">
          <h2>Customize Text</h2>
          <p>Add and customize text on your meme.</p>

          {textBoxes.map((box , index) => (
            <div className="text-box-editor" key={box.id}>

              <h3>Text Box {index + 1}</h3>

              <textarea
                placeholder="Enter your meme text..."
                value={box.text}
                onChange={(event) =>
                  updateTextBox(box.id, 'text', event.target.value)
                }
              />

              <div className="text-position-controls">

                <label>
                  Vertical Position: {box.top}%
                </label>

                <input
                  type="range"
                  min="0"
                  max="90"
                  value={box.top}
                  onChange={(event) =>
                    updateTextBox(
                      box.id,
                      'top',
                      Number(event.target.value)
                    )
                  }
                />

                <label>
                  Horizontal Position: {box.left}%
                </label>

                <input
                  type="range"
                  min="0"
                  max="100"
                  value={box.left}
                  onChange={(event) =>
                    updateTextBox(
                      box.id,
                      'left',
                      Number(event.target.value)
                    )
                  }
                />

                <label>
                  Font Size: {box.fontSize}px
                </label>

                <input
                  type="range"
                  min="12"
                  max="72"
                  value={box.fontSize}
                  onChange={(event) =>
                    updateTextBox(
                      box.id,
                      'fontSize',
                      Number(event.target.value)
                    )
                  }
                />

                <label>Text Colour</label>

                <input
                  type="color"
                  value={box.color}
                  onChange={(event) =>
                    updateTextBox(
                      box.id,
                      'color',
                      event.target.value
                    )
                  }
                />

              </div>

              <button
                className="remove-button"
                onClick={() => {
                  setTextBoxes((currentBoxes) =>
                    currentBoxes.filter((currentBox) => currentBox.id !== box.id)
                  );
                }}
              >
                Remove Text
              </button>
            </div>
          ))}

          <button
            className="add-text-button"
            onClick={() => {
              setTextBoxes((currentBoxes) => [
                ...currentBoxes,
                {
                  id: currentBoxes.length + 1,
                  text: '',
                  top: 10,
                  left: 50,
                  fontSize: 32,
                  color: '#ffffff'
                }
              ]);
            }}
          >
            + Add Text
          </button>

        </div>

      </div>
    </div>
  );
}

export default CreateMemePage;
