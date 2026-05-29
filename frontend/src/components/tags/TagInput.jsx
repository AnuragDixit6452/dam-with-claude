import { useState, useRef } from 'react';
import { useLazyQuery, useMutation } from '@apollo/client';
import { Plus } from 'lucide-react';
import { TAG_SUGGESTIONS } from '../../graphql/queries/tags.queries.js';
import { ADD_TAG_TO_ASSET, REMOVE_TAG_FROM_ASSET } from '../../graphql/mutations/tags.mutations.js';
import { CREATE_TAG } from '../../graphql/mutations/tags.mutations.js';
import { GET_ASSET } from '../../graphql/queries/assets.queries.js';
import { TagPill } from './TagPill.jsx';

export function TagInput({ assetId, currentTags = [] }) {
  const [inputValue, setInputValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);

  const [getSuggestions, { data: suggestData }] = useLazyQuery(TAG_SUGGESTIONS);
  const [addTag] = useMutation(ADD_TAG_TO_ASSET, { refetchQueries: [{ query: GET_ASSET, variables: { id: assetId } }] });
  const [removeTag] = useMutation(REMOVE_TAG_FROM_ASSET, { refetchQueries: [{ query: GET_ASSET, variables: { id: assetId } }] });
  const [createTag] = useMutation(CREATE_TAG);

  const suggestions = (suggestData?.tagSuggestions ?? []).filter(
    (s) => !currentTags.some((t) => t.id === s.id),
  );

  const handleInput = (val) => {
    setInputValue(val);
    if (val.trim().length > 0) {
      getSuggestions({ variables: { query: val, limit: 6 } });
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const attach = async (tag) => {
    await addTag({ variables: { assetId, tagId: tag.id } });
    setInputValue('');
    setShowSuggestions(false);
  };

  const createAndAttach = async () => {
    if (!inputValue.trim()) return;
    try {
      const { data } = await createTag({ variables: { input: { label: inputValue.trim() } } });
      await addTag({ variables: { assetId, tagId: data.createTag.id } });
    } catch {
      // Tag might already exist — try to find in suggestions
    }
    setInputValue('');
    setShowSuggestions(false);
  };

  const detach = async (tag) => {
    await removeTag({ variables: { assetId, tagId: tag.id } });
  };

  return (
    <div className="space-y-2">
      {/* Current tags */}
      <div className="flex flex-wrap gap-1">
        {currentTags.map((t) => (
          <TagPill key={t.id} tag={t} onRemove={() => detach(t)} />
        ))}
      </div>

      {/* Input */}
      <div className="relative">
        <div className="flex items-center border-2 border-[var(--color-border)] bg-[var(--color-bg-secondary)]">
          <input
            ref={inputRef}
            value={inputValue}
            onChange={(e) => handleInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); createAndAttach(); }
              if (e.key === 'Escape') { setShowSuggestions(false); }
            }}
            onFocus={() => inputValue && setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            placeholder="Add tag..."
            className="flex-1 px-2 py-1.5 bg-transparent outline-none font-mono text-[11px] uppercase tracking-wider placeholder:text-[var(--color-text-meta)]"
          />
          <button onClick={createAndAttach} className="px-2 py-1.5 border-l-2 border-[var(--color-border)] hover:bg-cyan hover:text-black transition-colors">
            <Plus size={12} />
          </button>
        </div>

        {/* Suggestions dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div
            className="absolute top-full left-0 right-0 z-20 border-2 border-[var(--color-border)] border-t-0 bg-[var(--color-bg-card)]"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            {suggestions.map((s) => (
              <button
                key={s.id}
                onMouseDown={() => attach(s)}
                className="w-full text-left px-3 py-2 flex items-center justify-between hover:bg-[var(--color-bg-secondary)] transition-colors border-b border-[var(--color-border)] last:border-b-0"
              >
                <span className="font-mono text-[11px] uppercase tracking-wider">{s.label}</span>
                <span className="font-mono text-[9px] text-[var(--color-text-meta)]">{s.assetCount}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
