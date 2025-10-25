import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type Item = { name: string; path: string };

const SearchBar: React.FC<{ items: Item[] }> = ({ items }) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<Item[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!query) {
      setResults([]);
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    const q = query.trim().toLowerCase();
    const filtered = items.filter(i => i.name.toLowerCase().includes(q));
    setResults(filtered.slice(0, 6));
    setOpen(filtered.length > 0);
    setActiveIndex(0);
  }, [query, items]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(i => Math.min(i + 1, results.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(i => Math.max(i - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const sel = results[activeIndex];
        if (sel) {
          navigate(sel.path);
          setOpen(false);
          setQuery('');
        }
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, results, activeIndex, navigate]);

  useEffect(() => {
    const onClick = (ev: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(ev.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('click', onClick);
    return () => window.removeEventListener('click', onClick);
  }, []);

  const handleSelect = (item: Item) => {
    navigate(item.path);
    setQuery('');
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative hidden lg:block w-[320px]">
      <div className="flex items-center bg-card border border-border rounded-lg px-3 py-2 shadow-card transition-colors">
        <Search className="w-5 h-5 text-muted-foreground mr-2" />
        <input
          aria-label="Site search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query && setOpen(results.length > 0)}
          className="w-full bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
          placeholder="Search pages, events, teams..."
        />
        {query && (
          <button
            onClick={() => { setQuery(''); setOpen(false); }}
            className="text-muted-foreground ml-2"
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>

      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.ul
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="absolute mt-2 left-0 right-0 bg-background border border-border rounded-lg shadow-lg overflow-hidden z-50"
            role="listbox"
          >
            {results.map((r, i) => (
              <li
                key={r.path}
                role="option"
                aria-selected={i === activeIndex}
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => handleSelect(r)}
                className={`px-4 py-3 cursor-pointer transition-colors ${i === activeIndex ? 'bg-club-teal/5 text-club-teal' : 'text-foreground hover:bg-muted'}`}
              >
                {r.name}
              </li>
            ))}
            {results.length === 0 && (
              <li className="px-4 py-3 text-muted-foreground">No results</li>
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchBar;
