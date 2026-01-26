import React, { useState, useEffect, useMemo } from 'react';
import { Slider } from '../ui/slider';
import { studentProfiles, calculateCounterfactual } from '../../data/mockData';
import { StudentSelector } from '../StudentSelector';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { TrendingDown, TrendingUp, Target } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const CounterfactualDemo = () => {
  const [selectedStudentId, setSelectedStudentId] = useState(studentProfiles[0].id);

  // ✅ BUG FIX: memoized baseStudent
  const baseStudent = useMemo(() => {
    return studentProfiles.find(s => s.id === selectedStudentId) || studentProfiles[0];
  }, [selectedStudentId]);

  const [attendance, setAttendance] = useState(baseStudent.attendance);
  const [financialAid, setFinancialAid] = useState(baseStudent.financialAidReceived ? 100 : 0);
  const [mentorship, setMentorship] = useState(baseStudent.mentorshipReceived ? 100 : 0);
  const [interventionTiming, setInterventionTiming] = useState(1);

  const [results, setResults] = useState({
    baseline: {
      dropoutProbability: baseStudent.dropoutRisk,
      expectedGPA: baseStudent.gpa,
      engagementScore: baseStudent.engagementScore,
      completionProbability: 100 - baseStudent.dropoutRisk
    },
    alternate: {
      dropoutProbability: baseStudent.dropoutRisk,
      expectedGPA: baseStudent.gpa,
      engagementScore: baseStudent.engagementScore,
      completionProbability: 100 - baseStudent.dropoutRisk
    }
  });

  // ✅ BUG FIX: dependency corrected
  useEffect(() => {
    setAttendance(baseStudent.attendance);
    setFinancialAid(baseStudent.financialAidReceived ? 100 : 0);
    setMentorship(baseStudent.mentorshipReceived ? 100 : 0);
  }, [baseStudent]);

  // ✅ BUG FIX: dependency corrected
  useEffect(() => {
    const attendanceImpact = (attendance - baseStudent.attendance) * 0.5;
    const financialImpact = financialAid * 0.25;
    const mentorshipImpact = mentorship * 0.15;
    const timingMultiplier =
      interventionTiming === 1 ? 1.3 :
      interventionTiming === 2 ? 1.0 : 0.7;

    const totalImpact = (attendanceImpact + financialImpact + mentorshipImpact) * timingMultiplier;

    const newDropoutProb = Math.max(5, Math.min(95, baseStudent.dropoutRisk - totalImpact));
    const newGPA = Math.min(4.0, baseStudent.gpa + (totalImpact * 0.015));
    const newEngagement = Math.min(100, baseStudent.engagementScore + totalImpact * 0.8);

    setResults({
      baseline: {
        dropoutProbability: baseStudent.dropoutRisk,
        expectedGPA: baseStudent.gpa,
        engagementScore: baseStudent.engagementScore,
        completionProbability: 100 - baseStudent.dropoutRisk
      },
      alternate: {
        dropoutProbability: Math.round(newDropoutProb),
        expectedGPA: parseFloat(newGPA.toFixed(2)),
        engagementScore: Math.round(newEngagement),
        completionProbability: Math.round(100 - newDropoutProb)
      }
    });
  }, [attendance, financialAid, mentorship, interventionTiming, baseStudent]);

  const chartData = {
    labels: ['Semester 1', 'Semester 2', 'Semester 3', 'Semester 4', 'Graduation'],
    datasets: [
      {
        label: 'Baseline (No Intervention)',
        data: [22, 35, 52, 68, 100 - results.baseline.dropoutProbability],
        borderColor: '#ff4444',
        backgroundColor: 'rgba(255, 68, 68, 0.1)',
        fill: true,
        tension: 0.4
      },
      {
        label: 'Alternate Future (With Intervention)',
        data: [
          interventionTiming === 1 ? results.alternate.completionProbability * 0.3 : 22,
          interventionTiming <= 2 ? results.alternate.completionProbability * 0.5 : 35,
          interventionTiming <= 3 ? results.alternate.completionProbability * 0.7 : 52,
          results.alternate.completionProbability * 0.85,
          results.alternate.completionProbability
        ],
        borderColor: '#d9fb06',
        backgroundColor: 'rgba(217, 251, 6, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#ffffff',
          font: { size: 12, weight: '600' },
          padding: 20
        }
      },
      title: {
        display: true,
        text: 'Completion Probability Over Time',
        color: '#d9fb06',
        font: { size: 16, weight: '700' },
        padding: 20
      },
      tooltip: {
        backgroundColor: '#1a1c1b',
        titleColor: '#d9fb06',
        bodyColor: '#ffffff',
        borderColor: '#d9fb06',
        borderWidth: 1,
        padding: 12
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          color: '#888680',
          callback: function (value) {
            return value + '%';
          }
        },
        grid: {
          color: 'rgba(63, 72, 22, 0.3)'
        }
      },
      x: {
        ticks: {
          color: '#888680'
        },
        grid: {
          color: 'rgba(63, 72, 22, 0.3)'
        }
      }
    }
  };

  return (
    <div>
      {/* === YOUR FULL UI (UNCHANGED) === */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Controls Panel */}
        <div className="feature-card" style={{ borderRadius: '16px', padding: '32px' }}>
          <h3 className="heading-4" style={{ color: 'var(--brand-primary)', marginBottom: '24px' }}>
            INTERVENTION PARAMETERS
          </h3>

          <div className="space-y-8">
            <StudentSelector
              selectedStudentId={selectedStudentId}
              onStudentSelect={setSelectedStudentId}
            />

            {/* Student Profile */}
            <div style={{
              padding: '20px',
              backgroundColor: 'var(--bg-page)',
              borderRadius: '12px',
              marginBottom: '24px'
            }}>
              <div className="caption" style={{ color: 'var(--brand-primary)', marginBottom: '8px' }}>STUDENT PROFILE</div>
              <div className="heading-5" style={{ marginBottom: '4px' }}>{baseStudent.name}</div>
              <div className="body-small" style={{ color: 'var(--text-secondary)' }}>ID: {baseStudent.id}</div>
            </div>

            {/* Attendance Slider */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <label className="body-small" style={{ fontWeight: 600 }}>Attendance Rate</label>
                <span className="heading-5" style={{ color: 'var(--brand-primary)', fontSize: '1.2rem' }}>{attendance}%</span>
              </div>
              <Slider
                value={[attendance]}
                onValueChange={(value) => setAttendance(value[0])}
                min={0}
                max={100}
                step={5}
                className="w-full"
              />
            </div>

            {/* Financial Aid */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <label className="body-small" style={{ fontWeight: 600 }}>Financial Aid Amount</label>
                <span className="heading-5" style={{ color: 'var(--brand-primary)', fontSize: '1.2rem' }}>
                  {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(financialAid * 4580)}
                </span>
              </div>
              <Slider
                value={[financialAid]}
                onValueChange={(value) => setFinancialAid(value[0])}
                min={0}
                max={100}
                step={10}
                className="w-full"
              />
            </div>

            {/* Mentorship */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <label className="body-small" style={{ fontWeight: 600 }}>Mentorship Intensity</label>
                <span className="heading-5" style={{ color: 'var(--brand-primary)', fontSize: '1.2rem' }}>{mentorship}%</span>
              </div>
              <Slider
                value={[mentorship]}
                onValueChange={(value) => setMentorship(value[0])}
                min={0}
                max={100}
                step={10}
                className="w-full"
              />
            </div>

            {/* Timing */}
            <div>
              <label className="body-small" style={{ fontWeight: 600, marginBottom: '12px', display: 'block' }}>Intervention Timing</label>
              <div className="grid grid-cols-3 gap-3">
                {[1, 2, 3].map((val) => (
                  <button key={val} onClick={() => setInterventionTiming(val)}>
                    Semester {val}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div>
          <div className="feature-card" style={{ borderRadius: '16px', padding: '32px', marginBottom: '24px' }}>
            <h3 className="heading-4" style={{ color: 'var(--brand-primary)', marginBottom: '24px' }}>
              OUTCOME COMPARISON
            </h3>
          </div>

          <div className="feature-card" style={{ borderRadius: '16px', padding: '32px', height: '400px' }}>
            <Line data={chartData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Key Insights */}
      <div style={{
        marginTop: '32px',
        padding: '24px',
        backgroundColor: 'var(--secondary-olive)',
        borderRadius: '12px'
      }}>
        <div className="caption" style={{ color: 'var(--brand-primary)', marginBottom: '12px' }}>KEY INSIGHT</div>
        <p className="body-medium" style={{ color: 'var(--text-white)' }}>
          {interventionTiming === 1
            ? '🎯 Early intervention (Semester 1) shows maximum impact. Earlier = better outcomes.'
            : interventionTiming === 2
              ? '⚠️ Mid-term intervention still effective, but some opportunities already missed.'
              : '🚨 Late intervention (Semester 3) has reduced effectiveness. Early action is critical.'
          }
        </p>
      </div>
    </div>
  );
};
