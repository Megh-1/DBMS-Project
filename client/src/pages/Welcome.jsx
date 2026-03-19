import { Link } from 'react-router-dom';
import {
    ArrowRight,
    BadgeCheck,
    BarChart3,
    Briefcase,
    Building2,
    CalendarClock,
    GraduationCap,
    ShieldCheck,
    Sparkles,
    Users,
} from 'lucide-react';
import { AnimatedPage, FadeUp } from '../components/ui/Motion';

const stats = [
    { value: '480+', label: 'Students tracked in one workspace' },
    { value: '95%', label: 'Cycle visibility across roles' },
    { value: '72h', label: 'Average turnaround for key decisions' },
];

const roleCards = [
    {
        title: 'Students',
        description: 'Discover stations, manage applications, and track grades from one control surface.',
        icon: GraduationCap,
    },
    {
        title: 'Faculty',
        description: 'Review reports, monitor allocations, and keep evaluations moving without spreadsheet drift.',
        icon: Users,
    },
    {
        title: 'Stations',
        description: 'Manage live openings, application flow, and student engagement with cleaner operations.',
        icon: Building2,
    },
    {
        title: 'Admin',
        description: 'Own timelines, approvals, allocations, and reporting through a single high-contrast console.',
        icon: ShieldCheck,
    },
];

const milestones = [
    {
        date: 'April 2, 2026',
        title: 'Student preference window opens',
        description: 'Students begin ranking PS-1, PS-2, and internship opportunities in the live cycle.',
    },
    {
        date: 'April 14, 2026',
        title: 'Station review checkpoint',
        description: 'Faculty and station teams validate openings, eligibility rules, and final seat counts.',
    },
    {
        date: 'April 28, 2026',
        title: 'Allocation readiness review',
        description: 'Admin confirms downstream dependencies before final allocation runs start.',
    },
];

const stations = [
    { initials: 'TC', name: 'Tech Corp', role: 'Platform Engineering', location: 'Bengaluru', focus: 'Distributed systems and product scale' },
    { initials: 'GF', name: 'Global Fin', role: 'Quant Analytics', location: 'Mumbai', focus: 'Data-heavy finance workflows' },
    { initials: 'NX', name: 'Nexus AI', role: 'ML Research', location: 'Remote', focus: 'Model evaluation and experimentation' },
    { initials: 'ST', name: 'Stellar Tech', role: 'Cloud Reliability', location: 'Hyderabad', focus: 'Infrastructure automation and SRE' },
];

function Welcome() {
    return (
        <AnimatedPage className="welcome-page">
            <div className="welcome-shell">
                <FadeUp className="welcome-topbar">
                    <div className="welcome-brand-block">
                        <span className="welcome-brand-mark">
                            <GraduationCap size={18} />
                        </span>
                        <div className="welcome-brand-copy">
                            <strong>PS Portal</strong>
                            <small>Practice school operations, redesigned</small>
                        </div>
                    </div>

                    <div className="welcome-topnav-links">
                        <a href="#roles">Roles</a>
                        <a href="#timeline">Timeline</a>
                        <a href="#stations">Stations</a>
                    </div>

                    <div className="welcome-topbar-actions">
                        <Link to="/login" className="btn btn-secondary btn-sm">Sign in</Link>
                        <Link to="/register" className="btn btn-primary btn-sm">Create account</Link>
                    </div>
                </FadeUp>

                <section className="welcome-hero">
                    <div className="welcome-hero-orb welcome-hero-orb-one" />
                    <div className="welcome-hero-orb welcome-hero-orb-two" />

                    <FadeUp className="welcome-hero-copy" delay={0.05}>
                        <div className="welcome-hero-kicker">
                            <Sparkles size={14} />
                            Dark-mode control center for the full PS cycle
                        </div>
                        <h1>Manage allocations, approvals, and academic progress without the chaos.</h1>
                        <p>
                            A modern practice school workspace for students, faculty, station mentors, and admins.
                            High signal, low noise, and built to make the next action obvious.
                        </p>

                        <div className="welcome-hero-actions">
                            <Link to="/login" className="btn btn-primary">
                                Enter workspace
                                <ArrowRight size={16} />
                            </Link>
                            <Link to="/register" className="btn btn-secondary">Launch a new account</Link>
                        </div>

                        <div className="welcome-stat-grid">
                            {stats.map((stat) => (
                                <div key={stat.label} className="welcome-stat-card">
                                    <strong>{stat.value}</strong>
                                    <span>{stat.label}</span>
                                </div>
                            ))}
                        </div>
                    </FadeUp>

                    <FadeUp className="welcome-hero-panel" delay={0.12}>
                        <div className="welcome-panel-chip">
                            <BadgeCheck size={14} />
                            Cycle health is stable
                        </div>
                        <h2>What the interface should feel like</h2>
                        <p>Calm under pressure, consistent across roles, and sharp enough to support real operational work.</p>

                        <div className="welcome-signal-list">
                            <div className="welcome-signal-card">
                                <Briefcase size={16} />
                                <div>
                                    <span>Opportunity flow</span>
                                    <strong>Open and searchable</strong>
                                </div>
                            </div>
                            <div className="welcome-signal-card">
                                <CalendarClock size={16} />
                                <div>
                                    <span>Review cadence</span>
                                    <strong>Next checkpoint in 4 days</strong>
                                </div>
                            </div>
                            <div className="welcome-signal-card">
                                <BarChart3 size={16} />
                                <div>
                                    <span>Reporting</span>
                                    <strong>Centralized and export-ready</strong>
                                </div>
                            </div>
                        </div>
                    </FadeUp>
                </section>

                <section id="roles" className="welcome-section-grid">
                    <FadeUp className="welcome-section-card">
                        <div className="welcome-section-head">
                            <div>
                                <span className="welcome-section-label">Built for every role</span>
                                <h2>One visual system, four focused workspaces</h2>
                            </div>
                        </div>

                        <div className="welcome-role-grid">
                            {roleCards.map((role) => (
                                <div key={role.title} className="welcome-role-card">
                                    <span className="welcome-role-icon">
                                        <role.icon size={18} />
                                    </span>
                                    <h3>{role.title}</h3>
                                    <p>{role.description}</p>
                                </div>
                            ))}
                        </div>
                    </FadeUp>

                    <FadeUp id="timeline" className="welcome-section-card" delay={0.08}>
                        <div className="welcome-section-head">
                            <div>
                                <span className="welcome-section-label">Timeline intelligence</span>
                                <h2>Key dates stay visible and specific</h2>
                            </div>
                        </div>

                        <div className="welcome-timeline">
                            {milestones.map((item) => (
                                <div key={item.date} className="welcome-timeline-item">
                                    <span>{item.date}</span>
                                    <strong>{item.title}</strong>
                                    <p>{item.description}</p>
                                </div>
                            ))}
                        </div>
                    </FadeUp>
                </section>

                <FadeUp id="stations" className="welcome-section-card" delay={0.12}>
                    <div className="welcome-section-head">
                        <div>
                            <span className="welcome-section-label">Station discovery</span>
                            <h2>Opportunities can look premium without losing clarity</h2>
                        </div>
                        <Link to="/login" className="btn btn-secondary btn-sm">View full dashboard</Link>
                    </div>

                    <div className="welcome-station-grid">
                        {stations.map((station) => (
                            <div key={station.initials} className="welcome-station-card">
                                <div className="welcome-station-top">
                                    <span className="welcome-station-badge">{station.initials}</span>
                                    <span className="welcome-station-location">{station.location}</span>
                                </div>
                                <h3>{station.name}</h3>
                                <p>{station.role}</p>
                                <span>{station.focus}</span>
                            </div>
                        ))}
                    </div>
                </FadeUp>

                <FadeUp className="welcome-cta-card" delay={0.16}>
                    <div>
                        <span className="welcome-section-label">Ready to switch on the new frontend</span>
                        <h2>Sign in and work from a darker, cleaner, more modern portal.</h2>
                    </div>
                    <div className="welcome-cta-actions">
                        <Link to="/login" className="btn btn-primary">Sign in</Link>
                        <Link to="/register" className="btn btn-secondary">Create account</Link>
                    </div>
                </FadeUp>
            </div>
        </AnimatedPage>
    );
}

export default Welcome;
