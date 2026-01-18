import './Skeleton.css';

export function SkeletonCard() {
    return (
        <div className="skeleton-card">
            <div className="skeleton skeleton-icon"></div>
            <div className="skeleton-content">
                <div className="skeleton skeleton-title"></div>
                <div className="skeleton skeleton-text"></div>
            </div>
        </div>
    );
}

export function SkeletonTable({ rows = 5 }) {
    return (
        <div className="skeleton-table">
            <div className="skeleton skeleton-header"></div>
            {[...Array(rows)].map((_, i) => (
                <div key={i} className="skeleton-row">
                    <div className="skeleton skeleton-cell" style={{ width: '30%' }}></div>
                    <div className="skeleton skeleton-cell" style={{ width: '20%' }}></div>
                    <div className="skeleton skeleton-cell" style={{ width: '25%' }}></div>
                    <div className="skeleton skeleton-cell" style={{ width: '15%' }}></div>
                </div>
            ))}
        </div>
    );
}

export function SkeletonDashboard() {
    return (
        <div className="skeleton-dashboard">
            <div className="skeleton skeleton-page-title"></div>
            <div className="skeleton-grid">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
            </div>
            <div className="skeleton skeleton-section-title"></div>
            <SkeletonTable rows={4} />
        </div>
    );
}

export default SkeletonDashboard;
