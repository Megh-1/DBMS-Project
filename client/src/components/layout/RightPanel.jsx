import { ArrowUpRight, Calendar, CheckCircle2, ChevronRight, FileText, GraduationCap, Radar, ShieldCheck } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FadeUp } from '../ui/Motion';

const routeMeta = {
    student: {
        title: 'Student cockpit',
        description: 'Your shortlist, applications, and academic milestones are surfaced here before they become blockers.',
        badge: 'Applications open',
        stats: [
            { value: '04', label: 'Priority tasks' },
            { value: '92%', label: 'Profile readiness' },
        ],
        checklist: [
            'Review high-fit openings',
            'Confirm resume version',
            'Track pending application outcomes',
        ],
        actions: [
            { label: 'Browse opportunities', time: '09:00', to: '/student/opportunities' },
            { label: 'Track applications', time: '14:30', to: '/student/applications' },
        ],
    },
    faculty: {
        title: 'Faculty oversight',
        description: 'Station performance, student status, and weekly reporting sit in one place with the next review already queued.',
        badge: 'Evaluation cycle',
        stats: [
            { value: '11', label: 'Assigned students' },
            { value: '03', label: 'Pending reviews' },
        ],
        checklist: [
            'Open the next evaluation batch',
            'Review submitted progress updates',
            'Flag stations requiring intervention',
        ],
        actions: [
            { label: 'Review students', time: '10:00', to: '/faculty/students' },
            { label: 'Open evaluations', time: '16:00', to: '/faculty/evaluations' },
        ],
    },
    station: {
        title: 'Station command',
        description: 'Stay close to hiring demand, shortlist quality, and active student progress without losing operational context.',
        badge: 'Hiring window',
        stats: [
            { value: '06', label: 'Open roles' },
            { value: '18', label: 'Active applicants' },
        ],
        checklist: [
            'Refresh role requirements',
            'Review newest applications',
            'Prepare weekly student notes',
        ],
        actions: [
            { label: 'Manage opportunities', time: '11:00', to: '/station/opportunities' },
            { label: 'Review applications', time: '15:00', to: '/station/applications' },
        ],
    },
    admin: {
        title: 'Admin control',
        description: 'Approvals, timelines, and reporting are grouped into a single operational rail so bottlenecks are visible early.',
        badge: 'Cycle monitoring',
        stats: [
            { value: '07', label: 'Live workflows' },
            { value: '02', label: 'Approvals due' },
        ],
        checklist: [
            'Check pending station approvals',
            'Validate current timelines',
            'Prepare reporting exports',
        ],
        actions: [
            { label: 'Review timelines', time: '09:30', to: '/admin/timelines' },
            { label: 'Open reports', time: '17:00', to: '/admin/reports' },
        ],
    },
};

function buildCalendar(date) {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const totalDays = new Date(year, month + 1, 0).getDate();
    const offset = (firstDay.getDay() + 6) % 7;
    const cells = [];

    for (let index = 0; index < offset; index += 1) {
        cells.push(null);
    }

    for (let day = 1; day <= totalDays; day += 1) {
        cells.push(day);
    }

    while (cells.length % 7 !== 0) {
        cells.push(null);
    }

    return cells;
}

function getSectionFromPath(pathname) {
    if (pathname.startsWith('/student')) return 'student';
    if (pathname.startsWith('/faculty')) return 'faculty';
    if (pathname.startsWith('/station')) return 'station';
    if (pathname.startsWith('/admin')) return 'admin';
    return 'student';
}

function RightPanel() {
    const { user } = useAuth();
    const location = useLocation();
    const today = new Date();
    const calendar = buildCalendar(today);
    const section = getSectionFromPath(location.pathname);
    const currentMeta = routeMeta[section];
    const userName = user?.profile?.name || user?.email?.split('@')[0] || 'Portal user';
    const initials = userName
        .split(' ')
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');

    return (
        <aside className="detail-panel">
            <FadeUp className="detail-hero-card" delay={0.08}>
                <div className="detail-hero-top">
                    <span className="detail-badge">{currentMeta.badge}</span>
                    <div className="detail-avatar-large">{initials || 'PS'}</div>
                </div>

                <div className="detail-illustration" aria-hidden="true">
                    <div className="detail-illustration-orb detail-illustration-orb-primary" />
                    <div className="detail-illustration-orb detail-illustration-orb-secondary" />
                    <div className="detail-illustration-card">
                        <GraduationCap size={18} />
                    </div>
                </div>

                <h3>{currentMeta.title}</h3>
                <p>{currentMeta.description}</p>

                <div className="detail-stat-grid">
                    {currentMeta.stats.map((item) => (
                        <div key={item.label} className="detail-stat-card">
                            <strong>{item.value}</strong>
                            <span>{item.label}</span>
                        </div>
                    ))}
                </div>
            </FadeUp>

            <FadeUp className="milestone-card" delay={0.12}>
                <div className="milestone-copy">
                    <span className="milestone-label">Focus lane</span>
                    <h4>Keep today’s critical actions visible</h4>
                    <p>Small operational wins matter more when the cycle is moving across multiple stakeholders.</p>
                </div>
                <Link to={currentMeta.actions[0].to} className="btn btn-secondary btn-sm milestone-action">
                    Open task
                    <ArrowUpRight size={14} />
                </Link>
            </FadeUp>

            <FadeUp className="detail-checklist-card" delay={0.16}>
                <div className="detail-task-header">
                    <h4>Checklist</h4>
                    <span>Daily priorities</span>
                </div>
                <div className="detail-checklist">
                    {currentMeta.checklist.map((item) => (
                        <div key={item} className="detail-checklist-item">
                            <CheckCircle2 size={15} />
                            <span>{item}</span>
                        </div>
                    ))}
                </div>
            </FadeUp>

            <FadeUp className="calendar-card" delay={0.2}>
                <div className="calendar-card-header">
                    <div>
                        <p className="calendar-card-label">Calendar</p>
                        <h4>{today.toLocaleString('default', { month: 'long', year: 'numeric' })}</h4>
                    </div>
                    <Calendar size={18} />
                </div>

                <div className="calendar-grid calendar-grid-head">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                        <span key={day}>{day}</span>
                    ))}
                </div>

                <div className="calendar-grid calendar-grid-days">
                    {calendar.map((day, index) => (
                        <span
                            key={`${day ?? 'empty'}-${index}`}
                            className={`calendar-day${day === today.getDate() ? ' active' : ''}${day ? '' : ' empty'}`}
                        >
                            {day || ''}
                        </span>
                    ))}
                </div>
            </FadeUp>

            <FadeUp className="detail-status-card" delay={0.24}>
                <div className="detail-status-head">
                    <div>
                        <span className="detail-status-label">Signal</span>
                        <h4>Workspace health</h4>
                    </div>
                    <ShieldCheck size={18} />
                </div>
                <div className="detail-status-row">
                    <div>
                        <span>Data sync</span>
                        <strong>Healthy</strong>
                    </div>
                    <Radar size={16} />
                </div>
                <div className="detail-status-row">
                    <div>
                        <span>Review cadence</span>
                        <strong>On track</strong>
                    </div>
                    <FileText size={16} />
                </div>
            </FadeUp>

            <FadeUp className="detail-task-group" delay={0.28}>
                <div className="detail-task-header">
                    <h4>Upcoming</h4>
                    <span>{currentMeta.actions.length} items</span>
                </div>

                {currentMeta.actions.map((item) => (
                    <Link key={item.to} to={item.to} className="detail-task-card">
                        <div className="detail-task-icon">
                            <FileText size={16} />
                        </div>
                        <div className="detail-task-copy">
                            <span>{item.time}</span>
                            <strong>{item.label}</strong>
                        </div>
                        <ChevronRight size={16} />
                    </Link>
                ))}
            </FadeUp>
        </aside>
    );
}

export default RightPanel;
