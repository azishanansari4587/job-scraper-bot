import React, { useState, useEffect } from 'react';
import { fetchSchedules, createSchedule, updateSchedule, deleteSchedule } from '../services/api';
import { Clock, Plus, Trash2, Power, Edit3, Mail, Search, MapPin, X, Calendar, Zap } from 'lucide-react';

const DAYS = [
    { key: 'mon', label: 'Mon' },
    { key: 'tue', label: 'Tue' },
    { key: 'wed', label: 'Wed' },
    { key: 'thu', label: 'Thu' },
    { key: 'fri', label: 'Fri' },
    { key: 'sat', label: 'Sat' },
    { key: 'sun', label: 'Sun' },
];

const PLATFORMS = ['all', 'Bayt', 'GulfTalent', 'NaukriGulf', 'GulfJobFair', 'Indeed', 'Dubizzle', 'MonsterGulf', 'Laimoon', 'Akhtaboot', 'LinkedIn', 'Glassdoor'];

export default function ScheduleManager({ showToast }) {
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({
        keyword: '', location: 'Remote', platform: 'all',
        cronTime: '09:00', cronDays: 'mon,tue,wed,thu,fri', email: '',
    });
    const [selectedDays, setSelectedDays] = useState(['mon', 'tue', 'wed', 'thu', 'fri']);

    useEffect(() => { loadSchedules(); }, []);

    const loadSchedules = async () => {
        setLoading(true);
        try {
            const res = await fetchSchedules();
            setSchedules(res.data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setForm({ keyword: '', location: 'Remote', platform: 'all', cronTime: '09:00', cronDays: 'mon,tue,wed,thu,fri', email: '' });
        setSelectedDays(['mon', 'tue', 'wed', 'thu', 'fri']);
        setEditing(null);
        setShowForm(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.keyword || !form.cronTime || !form.email) {
            showToast('❌ Keyword, Time, and Email are required!');
            return;
        }
        try {
            const payload = { ...form, cronDays: selectedDays.join(',') };
            if (editing) {
                await updateSchedule(editing, payload);
                showToast('✅ Schedule updated!');
            } else {
                await createSchedule(payload);
                showToast('✅ Schedule created!');
            }
            resetForm();
            loadSchedules();
        } catch (err) {
            showToast('❌ Failed to save schedule');
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteSchedule(id);
            showToast('🗑️ Schedule deleted');
            loadSchedules();
        } catch (err) {
            showToast('❌ Failed to delete');
        }
    };

    const handleToggle = async (schedule) => {
        try {
            await updateSchedule(schedule.id, { isActive: !schedule.isActive });
            showToast(schedule.isActive ? '⏸️ Schedule paused' : '▶️ Schedule activated');
            loadSchedules();
        } catch (err) {
            showToast('❌ Failed to toggle');
        }
    };

    const handleEdit = (s) => {
        setForm({
            keyword: s.keyword, location: s.location || 'Remote',
            platform: s.platform || 'all', cronTime: s.cronTime,
            cronDays: s.cronDays, email: s.email,
        });
        setSelectedDays(s.cronDays.split(','));
        setEditing(s.id);
        setShowForm(true);
    };

    const toggleDay = (day) => {
        setSelectedDays(prev =>
            prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
        );
    };

    const formatDays = (daysStr) => {
        const days = daysStr.split(',');
        if (days.length === 7) return 'Every day';
        if (days.length === 5 && !days.includes('sat') && !days.includes('sun')) return 'Weekdays';
        if (days.length === 2 && days.includes('sat') && days.includes('sun')) return 'Weekends';
        return days.map(d => d.charAt(0).toUpperCase() + d.slice(1)).join(', ');
    };

    const sty = {
        card: {
            background: 'var(--bg-glass)', backdropFilter: 'blur(12px)',
            border: '1px solid var(--border-glass)', borderRadius: 'var(--radius)',
            padding: '20px', transition: 'var(--transition)',
        },
        input: {
            background: 'var(--bg-card)', border: '1px solid var(--border-glass)',
            borderRadius: 'var(--radius-sm)', padding: '10px 14px',
            color: 'var(--text-primary)', fontSize: '13px', fontFamily: 'var(--font)',
            outline: 'none', width: '100%',
        },
        label: { fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' },
        btn: {
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            padding: '10px 20px', border: 'none', borderRadius: 'var(--radius-sm)',
            fontFamily: 'var(--font)', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
        },
    };

    return (
        <div>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                    <h2 style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '-0.5px', color: 'var(--text-primary)' }}>⏰ Scheduled Scrapes</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>Set up automatic Gulf job scraping & digest emails (Asia/Dubai time)</p>
                </div>
                <button
                    onClick={() => { resetForm(); setShowForm(true); }}
                    style={{ ...sty.btn, background: 'linear-gradient(135deg, var(--accent), var(--accent-secondary))', color: 'white', boxShadow: '0 4px 16px var(--accent-glow)' }}
                >
                    <Plus size={16} /> New Schedule
                </button>
            </div>

            {/* Create / Edit Form Modal */}
            {showForm && (
                <div style={{ ...sty.card, marginBottom: '24px', position: 'relative' }}>
                    <button onClick={resetForm} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                        <X size={18} />
                    </button>
                    <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '20px' }}>
                        {editing ? '✏️ Edit Schedule' : '➕ Create New Schedule'}
                    </h3>
                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                            <div>
                                <label style={sty.label}><Search size={14} /> Keyword *</label>
                                <input style={sty.input} placeholder="React, Node.js, Python..."
                                    value={form.keyword} onChange={e => setForm({ ...form, keyword: e.target.value })} required />
                            </div>
                            <div>
                                <label style={sty.label}><MapPin size={14} /> Location</label>
                                <input style={sty.input} placeholder="Remote, Delhi, NYC..."
                                    value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
                            </div>
                            <div>
                                <label style={sty.label}><Zap size={14} /> Platform</label>
                                <select style={{ ...sty.input, cursor: 'pointer', appearance: 'none' }}
                                    value={form.platform} onChange={e => setForm({ ...form, platform: e.target.value })}>
                                    {PLATFORMS.map(p => <option key={p} value={p}>{p === 'all' ? '🌐 All Platforms' : p}</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={sty.label}><Clock size={14} /> Time *</label>
                                <input type="time" style={sty.input}
                                    value={form.cronTime} onChange={e => setForm({ ...form, cronTime: e.target.value })} required />
                            </div>
                            <div style={{ gridColumn: 'span 2' }}>
                                <label style={sty.label}><Mail size={14} /> Email (results sent here) *</label>
                                <input type="email" style={sty.input} placeholder="your@email.com"
                                    value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                            </div>
                        </div>

                        {/* Day Selector */}
                        <div style={{ marginBottom: '20px' }}>
                            <label style={sty.label}><Calendar size={14} /> Days</label>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                {DAYS.map(d => (
                                    <button key={d.key} type="button" onClick={() => toggleDay(d.key)}
                                        style={{
                                            ...sty.btn, padding: '6px 14px', fontSize: '12px',
                                            background: selectedDays.includes(d.key) ? 'rgba(108, 99, 255, 0.18)' : 'var(--bg-card)',
                                            color: selectedDays.includes(d.key) ? 'var(--accent)' : 'var(--text-secondary)',
                                            border: `1px solid ${selectedDays.includes(d.key) ? 'var(--accent)' : 'var(--border-glass)'}`,
                                            boxShadow: selectedDays.includes(d.key) ? '0 0 8px rgba(108,99,255,0.15)' : 'none',
                                        }}>
                                        {d.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button type="submit" style={{
                            ...sty.btn, background: 'linear-gradient(135deg, var(--accent), var(--accent-secondary))',
                            color: 'white', boxShadow: '0 4px 16px var(--accent-glow)', width: '100%',
                        }}>
                            {editing ? '💾 Update Schedule' : '🚀 Create Schedule'}
                        </button>
                    </form>
                </div>
            )}

            {/* Schedule Cards */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                    <div className="spinner" style={{ margin: '0 auto 16px' }}></div>
                    <p>Loading schedules...</p>
                </div>
            ) : schedules.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                    <p style={{ fontSize: '48px', marginBottom: '8px' }}>📅</p>
                    <p>No schedules yet. Create one to automate your job search!</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px' }}>
                    {schedules.map(s => (
                        <div key={s.id} style={{
                            ...sty.card,
                            opacity: s.isActive ? 1 : 0.6,
                            borderLeft: `3px solid ${s.isActive ? 'var(--accent)' : 'var(--text-muted)'}`,
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                                <div>
                                    <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                                        🔍 {s.keyword}
                                    </h4>
                                    <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                        📍 {s.location || 'Remote'} • {s.platform === 'all' ? '🌐 All' : s.platform}
                                    </p>
                                </div>
                                <span style={{
                                    fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px',
                                    padding: '4px 10px', borderRadius: '20px',
                                    background: s.isActive ? 'var(--green-dim)' : 'var(--red-dim)',
                                    color: s.isActive ? 'var(--green)' : 'var(--red)',
                                }}>
                                    {s.isActive ? 'Active' : 'Paused'}
                                </span>
                            </div>

                            <div style={{ display: 'flex', gap: '16px', marginBottom: '12px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <Clock size={14} color="var(--accent)" /> {s.cronTime}
                                </span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <Calendar size={14} color="var(--accent)" /> {formatDays(s.cronDays)}
                                </span>
                            </div>

                            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <Mail size={12} /> {s.email}
                                {s.lastRun && <span style={{ marginLeft: '12px' }}>• Last run: {new Date(s.lastRun).toLocaleString('en-IN')}</span>}
                            </div>

                            {/* Actions */}
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button onClick={() => handleToggle(s)} title={s.isActive ? 'Pause' : 'Activate'}
                                    style={{ ...sty.btn, padding: '6px 12px', fontSize: '12px', background: 'var(--bg-card)', color: s.isActive ? 'var(--orange)' : 'var(--green)', border: '1px solid var(--border-glass)' }}>
                                    <Power size={14} /> {s.isActive ? 'Pause' : 'Start'}
                                </button>
                                <button onClick={() => handleEdit(s)} title="Edit"
                                    style={{ ...sty.btn, padding: '6px 12px', fontSize: '12px', background: 'var(--bg-card)', color: 'var(--accent)', border: '1px solid var(--border-glass)' }}>
                                    <Edit3 size={14} /> Edit
                                </button>
                                <button onClick={() => handleDelete(s.id)} title="Delete"
                                    style={{ ...sty.btn, padding: '6px 12px', fontSize: '12px', background: 'var(--bg-card)', color: 'var(--red)', border: '1px solid var(--border-glass)' }}>
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
