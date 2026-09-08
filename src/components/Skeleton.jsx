import React from 'react';

export function SkeletonList({ count = 4 }) {
  return (
    <div>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton-card" role="status" aria-label="Cargando contenido">
          <div style={{ padding: 15 }}>
            <div className="skeleton-line skeleton-pulse" style={{ width: '35%', height: 12 }} />
            <div className="skeleton-line skeleton-pulse" style={{ width: '70%', height: 14, marginTop: 8 }} />
            <div className="skeleton-line skeleton-pulse" style={{ width: '50%', height: 12, marginTop: 8 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonLine({ width = '100%', height = 14, style = {} }) {
  return <div className="skeleton-line skeleton-pulse" style={{ width, height, ...style }} />;
}

export function SkeletonGrid({ count = 4 }) {
  return (
    <div className="stat-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton-card" style={{ padding: 18, marginBottom: 0 }}>
          <div className="skeleton-line skeleton-pulse" style={{ width: '40%', height: 28 }} />
          <div className="skeleton-line skeleton-pulse" style={{ width: '70%', height: 12, marginTop: 10 }} />
        </div>
      ))}
    </div>
  );
}