import React, { forwardRef } from 'react';
import './SearchBar.css';

const SearchBar = forwardRef(function SearchBar({ value, onChange, resultCount }, ref) {
  return (
    <div className="search-wrapper">
      <div className="search-inner">
        <span className="search-icon">🔍</span>
        <input
          ref={ref}
          type="text"
          placeholder="Search tasks..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        {value && (
          <button className="search-clear" onClick={() => onChange('')}>✕</button>
        )}
      </div>
      {value && (
        <span className="search-count">{resultCount} found</span>
      )}
    </div>
  );
});

export default SearchBar;
