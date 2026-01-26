import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { studentProfiles } from '../data/mockData';

export const StudentSelector = ({ selectedStudentId, onStudentSelect }) => {
    return (
        <div style={{ marginBottom: '24px' }}>
            <label className="caption" style={{ display: 'block', marginBottom: '8px', color: 'var(--brand-primary)' }}>
                SELECT STUDENT
            </label>
            <Select
                value={selectedStudentId}
                onValueChange={onStudentSelect}
            >
                <SelectTrigger className="w-full" style={{
                    backgroundColor: 'var(--bg-page)',
                    borderColor: 'var(--border-medium)',
                    color: 'var(--text-white)',
                    height: '56px'
                }}>
                    <SelectValue placeholder="Select a student" />
                </SelectTrigger>
                <SelectContent style={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-medium)',
                    color: 'var(--text-white)'
                }}>
                    {studentProfiles.map((student) => (
                        <SelectItem
                            key={student.id}
                            value={student.id}
                            style={{
                                cursor: 'pointer',
                                color: 'var(--text-white)',
                                // Hover styles are handled by className usually, but we can ensure text is visible
                            }}
                            className="hover:bg-gray-800 focus:bg-gray-800"
                        >
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                                <span style={{ fontWeight: 600, color: 'inherit' }}>{student.name}</span>
                                <span style={{ fontSize: '0.75rem', opacity: 0.7, color: 'inherit' }}>{student.id}</span>
                            </div>
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
};
