import React, { useState } from 'react';
import { AlertTriangle, CheckCircle, Clock, FileText, User, X } from 'lucide-react';
import { eisAlerts } from '../data/mockData';

export const EISPage = () => {
    const [alerts, setAlerts] = useState(eisAlerts);
    const [selectedAlert, setSelectedAlert] = useState(null);
    const [actionForm, setActionForm] = useState({
        checklist: {
            callParent: false,
            homeVisit: false,
            extraClasses: false,
            financialAid: false,
            counseling: false
        },
        notes: '',
        status: 'In Progress'
    });

    const handleActionClick = (alert) => {
        setSelectedAlert(alert);
        // Reset form or load existing history if we had backend
        setActionForm({
            checklist: {
                callParent: false,
                homeVisit: false,
                extraClasses: false,
                financialAid: false,
                counseling: false
            },
            notes: '',
            status: 'In Progress'
        });
    };

    const handleCheckboxChange = (field) => {
        setActionForm(prev => ({
            ...prev,
            checklist: {
                ...prev.checklist,
                [field]: !prev.checklist[field]
            }
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!selectedAlert) return;

        // Create action record
        const newAction = {
            date: new Date().toISOString(),
            checklist: actionForm.checklist,
            notes: actionForm.notes,
            status: actionForm.status
        };

        // Update local state
        setAlerts(prev => prev.map(a => {
            if (a.id === selectedAlert.id) {
                return {
                    ...a,
                    status: actionForm.status,
                    history: [...(a.history || []), newAction]
                };
            }
            return a;
        }));

        setSelectedAlert(null);
    };

    return (
        <div className="animate-fade-in" style={{ paddingTop: '100px', minHeight: '100vh', paddingBottom: '80px' }}>
            <div className="container">
                {/* Header */}
                <div className="text-center" style={{ marginBottom: '60px' }}>
                    <div className="caption" style={{ color: 'var(--brand-primary)', marginBottom: '16px' }}>
                        PROACTIVE INTERVENTION
                    </div>
                    <h1 className="heading-1" style={{ marginBottom: '24px' }}>
                        EARLY INTERVENTION SYSTEM
                    </h1>
                    <p className="body-large" style={{ color: 'var(--text-secondary)', maxWidth: '700px', margin: '0 auto' }}>
                        Identify at-risk students early and take timely preventive actions to support retention.
                    </p>
                </div>

                {/* Alerts List */}
                <div className="grid gap-6">
                    {alerts.map(alert => (
                        <div key={alert.id} className="feature-card" style={{
                            borderRadius: '16px',
                            padding: '24px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '20px',
                            borderLeft: `4px solid ${alert.riskScore > 80 ? '#ff4444' : alert.riskScore > 50 ? '#ffaa44' : 'var(--brand-primary)'}`
                        }}>
                            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                                <div className="flex items-start gap-4">
                                    <div style={{
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: '12px',
                                        backgroundColor: 'var(--bg-page)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                        <User size={24} color="var(--text-white)" />
                                    </div>
                                    <div>
                                        <h3 className="heading-4" style={{ marginBottom: '4px' }}>{alert.name}</h3>
                                        <div className="flex items-center gap-3">
                                            <span className="body-small" style={{ color: 'var(--text-secondary)' }}>{alert.class}</span>
                                            <span style={{
                                                padding: '2px 8px',
                                                borderRadius: '4px',
                                                fontSize: '0.75rem',
                                                backgroundColor: alert.status === 'Resolved' ? 'rgba(74, 222, 128, 0.2)' : 'rgba(255, 170, 68, 0.2)',
                                                color: alert.status === 'Resolved' ? '#4ade80' : '#ffaa44',
                                                border: `1px solid ${alert.status === 'Resolved' ? '#4ade80' : '#ffaa44'}`
                                            }}>
                                                {alert.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-6">
                                    <div className="text-right">
                                        <div className="caption" style={{ color: 'var(--text-secondary)', marginBottom: '4px' }}>RISK SCORE</div>
                                        <div className="heading-3" style={{ color: alert.riskScore > 80 ? '#ff4444' : '#ffaa44' }}>
                                            {alert.riskScore}%
                                        </div>
                                    </div>
                                    <div className="text-right hidden md:block">
                                        <div className="caption" style={{ color: 'var(--text-secondary)', marginBottom: '4px' }}>PRIMARY REASON</div>
                                        <div className="body-small" style={{ color: 'var(--text-white)' }}>
                                            {alert.reason}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => handleActionClick(alert)}
                                        className="btn-primary"
                                        style={{ padding: '10px 20px', fontSize: '0.9rem' }}
                                    >
                                        Take Action
                                    </button>
                                </div>
                            </div>

                            {/* History/Tracking Preview (if any) */}
                            {alert.history && alert.history.length > 0 && (
                                <div style={{ marginTop: '10px', paddingTop: '16px', borderTop: '1px solid var(--border-medium)' }}>
                                    <div className="caption" style={{ marginBottom: '8px', color: 'var(--brand-primary)' }}>LATEST ACTION</div>
                                    <div className="flex items-center gap-2">
                                        <CheckCircle size={14} color="var(--brand-primary)" />
                                        <span className="body-small" style={{ color: 'var(--text-secondary)' }}>
                                            {new Date(alert.history[alert.history.length - 1].date).toLocaleDateString()} - {alert.history[alert.history.length - 1].status}
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Take Action Modal */}
                {selectedAlert && (
                    <div style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.8)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000,
                        padding: '20px'
                    }}>
                        <div className="feature-card" style={{
                            borderRadius: '16px',
                            padding: '32px',
                            maxWidth: '600px',
                            width: '100%',
                            backgroundColor: 'var(--bg-card)',
                            position: 'relative',
                            maxHeight: '90vh',
                            overflowY: 'auto'
                        }}>
                            <button
                                onClick={() => setSelectedAlert(null)}
                                style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', cursor: 'pointer' }}
                            >
                                <X size={24} color="var(--text-secondary)" />
                            </button>

                            <h2 className="heading-3" style={{ marginBottom: '8px' }}>Intervention Action</h2>
                            <p className="body-medium" style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                                Taking action for <span style={{ color: 'var(--text-white)', fontWeight: 600 }}>{selectedAlert.name}</span>
                            </p>

                            <form onSubmit={handleSubmit}>
                                <div style={{ marginBottom: '24px' }}>
                                    <label className="caption" style={{ display: 'block', marginBottom: '12px', color: 'var(--brand-primary)' }}>INTERVENTION CHECKLIST</label>
                                    <div className="grid gap-3">
                                        {[
                                            { id: 'callParent', label: 'Call Parent' },
                                            { id: 'homeVisit', label: 'Home Visit' },
                                            { id: 'extraClasses', label: 'Extra Classes' },
                                            { id: 'financialAid', label: 'Financial Aid Information' },
                                            { id: 'counseling', label: 'Counseling Required' }
                                        ].map(item => (
                                            <label key={item.id} className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: 'var(--bg-page)', cursor: 'pointer' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={actionForm.checklist[item.id]}
                                                    onChange={() => handleCheckboxChange(item.id)}
                                                    style={{ width: '18px', height: '18px', accentColor: 'var(--brand-primary)' }}
                                                />
                                                <span className="body-small">{item.label}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div style={{ marginBottom: '24px' }}>
                                    <label className="caption" style={{ display: 'block', marginBottom: '12px', color: 'var(--brand-primary)' }}>OBSERVATIONS & NOTES</label>
                                    <textarea
                                        value={actionForm.notes}
                                        onChange={(e) => setActionForm(prev => ({ ...prev, notes: e.target.value }))}
                                        placeholder="E.g., Parent informed, student facing transport issue..."
                                        style={{
                                            width: '100%',
                                            minHeight: '100px',
                                            padding: '16px',
                                            backgroundColor: 'var(--bg-page)',
                                            border: '1px solid var(--border-medium)',
                                            borderRadius: '8px',
                                            color: 'var(--text-white)',
                                            fontFamily: 'inherit'
                                        }}
                                    />
                                </div>

                                <div style={{ marginBottom: '32px' }}>
                                    <label className="caption" style={{ display: 'block', marginBottom: '12px', color: 'var(--brand-primary)' }}>UPDATE STATUS</label>
                                    <div className="flex gap-4">
                                        {['In Progress', 'Resolved', 'Escalated'].map(status => (
                                            <button
                                                type="button"
                                                key={status}
                                                onClick={() => setActionForm(prev => ({ ...prev, status }))}
                                                style={{
                                                    flex: 1,
                                                    padding: '12px',
                                                    borderRadius: '8px',
                                                    border: `1px solid ${actionForm.status === status ? 'var(--brand-primary)' : 'var(--border-medium)'}`,
                                                    backgroundColor: actionForm.status === status ? 'rgba(217, 251, 6, 0.1)' : 'transparent',
                                                    color: actionForm.status === status ? 'var(--brand-primary)' : 'var(--text-secondary)',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                {status}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                                    Submit Action Record
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
