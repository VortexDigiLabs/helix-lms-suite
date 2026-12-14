export default function Loading() {
  return <div className="loading-screen" role="status" aria-label="Loading your learning workspace"><div className="loading-sidebar"><span /><span /><span /><span /><span /></div><div className="loading-main"><div className="skeleton skeleton-title" /><div className="skeleton skeleton-hero" /><div className="loading-stat-grid">{[0, 1, 2, 3].map((i) => <div className="skeleton skeleton-stat" key={i} />)}</div><div className="skeleton skeleton-chart" /><p>A little learning is on its way...</p></div></div>;
}
