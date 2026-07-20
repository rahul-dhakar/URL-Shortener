import { useCallback, useEffect, useState } from "react";
import "./App.css";

const API_BASE =
  process.env.REACT_APP_API_BASE_URL ||
  (window.location.port === "3000" ? "http://localhost:8000" : "");

function App() {
  const [originalUrl, setOriginalUrl] = useState("");
  const [shortened, setShortened] = useState(null);
  const [urls, setUrls] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });

  const fetchUrls = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/all`);
      if (!response.ok) {
        throw new Error("Failed to load URLs.");
      }

      const data = await response.json();
      setUrls(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError("Failed to load URLs.");
    }
  }, []);

  useEffect(() => {
    fetchUrls();
  }, [fetchUrls]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setShortened(null);
    const trimmedUrl = originalUrl.trim();
    if (!trimmedUrl) {
      setError("Please enter a URL to shorten.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/shorten`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ original_url: trimmedUrl }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || "Failed to shorten URL.");
      }

      const data = await response.json();
      setShortened(data);
      setOriginalUrl("");
      await fetchUrls();
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to shorten URL.");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "success" }), 2500);
  };

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copied to clipboard!", "success");
    } catch (err) {
      console.error(err);
      setError("Unable to copy URL.");
    }
  };

  const handleDelete = async (shortCode) => {
    try {
      const response = await fetch(`${API_BASE}/delete/${shortCode}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || "Failed to delete URL.");
      }

      setUrls((prev) => prev.filter((url) => url.short_code !== shortCode));
      setShortened((prev) => (prev?.short_code === shortCode ? null : prev));
      showToast("URL deleted successfully.", "success");
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to delete URL.");
      showToast("Failed to delete URL.", "error");
    }
  };

  return (
    <div className="app-container">
      <header>
        <h1>URL Shortener</h1>
        <p>Paste a link and create a short URL instantly.</p>
      </header>

      <main>
        <section className="form-section">
          <form onSubmit={handleSubmit}>
            <label htmlFor="original-url">Original URL</label>
            <input
              id="original-url"
              type="url"
              value={originalUrl}
              onChange={(e) => setOriginalUrl(e.target.value)}
              placeholder="https://example.com"
              required
            />
            <button type="submit" disabled={loading}>
              {loading ? "Shortening..." : "Shorten URL"}
            </button>
          </form>
          {error && <div className="error">{error}</div>}
          {shortened && (
            <div className="result-card">
              <div className="result-header">
                <h2>Shortened URL</h2>
                <button
                  type="button"
                  className="copy-button"
                  onClick={() => handleCopy(shortened.short_url)}
                >
                  Copy
                </button>
              </div>
              <a href={shortened.short_url} target="_blank" rel="noreferrer">
                {shortened.short_url}
              </a>
              <p>Original: {shortened.original_url}</p>
            </div>
          )}
        </section>

        <section className="list-section">
          <div className="list-header">
            <h2>Saved URLs</h2>
            <button type="button" onClick={fetchUrls}>
              Refresh
            </button>
          </div>
          <div className="url-list">
            {urls.length === 0 ? (
              <p>No saved URLs yet.</p>
            ) : (
              urls.map((url) => (
                <div key={url.short_code} className="url-item">
                  <div className="url-item-content">
                    <a href={url.short_url} target="_blank" rel="noreferrer">
                      {url.short_url}
                    </a>
                    <p>{url.original_url}</p>
                  </div>
                  <div className="button-group">
                    <button
                      type="button"
                      className="copy-button"
                      onClick={() => handleCopy(url.short_url)}
                    >
                      Copy
                    </button>
                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => handleDelete(url.short_code)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
          {toast.message && (
            <div className={`toast ${toast.type}`}>{toast.message}</div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
