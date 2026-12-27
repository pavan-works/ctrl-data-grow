import { useState } from 'react';
import { Image as ImageIcon, Loader2, Search, Sparkles, X } from 'lucide-react';

export interface SearchableItem {
  id: string;
  text: string;
}

export interface SemanticMatch {
  id: string;
  score: number;
  percent: number;
}

interface SemanticSearchBarProps {
  items: SearchableItem[];
  placeholder?: string;
  label?: string;
  onMatches: (matches: SemanticMatch[] | null) => void;
}

export function SemanticSearchBar({
  items,
  placeholder = 'Ask naturally (e.g., "hands-on distributed caching workshop for 3rd-year students")',
  label = 'Smart Semantic Match',
  onMatches,
}: SemanticSearchBarProps) {
  const [query, setQuery] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeQuery, setActiveQuery] = useState<string | null>(null);

  const handleImagePick = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const picked = ev.target.files?.[0] || null;
    if (!picked) {
      setImageFile(null);
      return;
    }
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(picked.type)) {
      setError('Use a PNG, JPEG, or WebP reference image.');
      return;
    }
    if (picked.size > 8 * 1024 * 1024) {
      setError('Reference image must be 8 MB or smaller.');
      return;
    }
    setError(null);
    setImageFile(picked);
  };

  const handleClear = () => {
    setQuery('');
    setImageFile(null);
    setActiveQuery(null);
    setError(null);
    onMatches(null);
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!query.trim() && !imageFile) {
      setError('Type a concept or attach an image to find the closest matches.');
      return;
    }
    setLoading(true);
    setError(null);

    try {
      let imageData = '';
      let imageMime = '';
      if (imageFile) {
        imageData = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('Could not read the selected image.'));
          reader.readAsDataURL(imageFile);
        });
        imageMime = imageFile.type;
      }

      const res = await fetch('/api/semantic-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: query.trim(),
          imageData,
          imageMime,
          items,
        }),
      });

      const payload = (await res.json()) as {
        ok?: boolean;
        matches?: SemanticMatch[];
        error?: string;
      };
      if (!res.ok || !payload.ok || !payload.matches) {
        setError(payload.error || 'Semantic search failed.');
        onMatches(null);
        return;
      }

      setActiveQuery(query.trim() || imageFile?.name || 'Reference image');
      onMatches(payload.matches);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error during smart search.');
      onMatches(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cdg-smart-search">
      <form className="cdg-smart-search__form" onSubmit={handleSubmit}>
        <div className="cdg-smart-search__input-wrap">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            aria-label={label}
          />
          <label className="cdg-smart-search__img-btn" title="Attach optional reference image for multimodal match">
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImagePick}
              className="sr-only"
            />
            <ImageIcon size={16} />
            <span>{imageFile ? '1 img' : 'Image'}</span>
          </label>
        </div>
        <button type="submit" className="btn" disabled={loading || (!query.trim() && !imageFile)}>
          {loading ? (
            <>
              <Loader2 size={15} className="cdg-spin" />
              Matching
            </>
          ) : (
            <>
              <Sparkles size={15} />
              Smart Match
            </>
          )}
        </button>
        {(activeQuery || imageFile) && (
          <button
            type="button"
            className="cdg-icon-btn"
            onClick={handleClear}
            aria-label="Clear smart search"
            title="Clear match results"
          >
            <X size={16} />
          </button>
        )}
      </form>

      {error && (
        <p className="cdg-ai-inline-err" role="alert">
          {error}
        </p>
      )}
      {activeQuery && !error && (
        <p className="cdg-smart-search__meta mono">
          Ranked by similarity for &ldquo;{activeQuery}&rdquo;
        </p>
      )}
    </div>
  );
}
