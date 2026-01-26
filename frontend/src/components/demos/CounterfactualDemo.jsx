import React, { useState, useEffect } from 'react';
import { Slider } from '../ui/slider';
import { studentProfiles } from '../../data/mockData';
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
import { TrendingDown, TrendingUp } from 'lucide-react';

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
  const baseStudent =
    studentProfiles.find((s) => s.id === selectedStudentId) || studentProfiles[0];

  const [attendance, setAttendance] = useState(baseStudent.attendance);
  const [financialAid, setFinancialAid] = useState(
    baseStudent.financialAidReceived ? 100 : 0
  );
  const [mentorship, setMentorship] = useState(
    baseStudent.mentorshipReceived ? 100 : 0
  );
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

  // Reset sliders when student changes
  useEffect(() => {
    setAttendance(baseStudent.attendance);
    setFinancialAid(baseStudent.financialAidReceived ? 100 : 0);
    setMentorship(baseStudent.mentorshipReceived ? 100 : 0);
  }, [
    selectedStudentId,
    baseStudent.attendance,
    baseStudent.financialAidReceived,
    baseStudent.mentorshipReceived
  ]);

  // Calculate alternate scenario
  useEffect(() => {
    const attendanceImpact = (attendance - baseStudent.attendance) * 0.5;
    const financialImpact = financialAid * 0.25;
    const mentorshipImpact = mentorship * 0.15;
    const timingMultiplier =
      interventionTiming === 1 ? 1.3 : interventionTiming === 2 ? 1.0 : 0.7;

    const totalImpact =
      (attendanceImpact + financialImpact + mentorshipImpact) * timingMultiplier;

    const newDropoutProb = Math.max(
      5,
      Math.min(95, baseStudent.dropoutRisk - totalImpact)
    );
    const newGPA = Math.min(4.0, baseStudent.gpa + totalImpact * 0.015);
    const newEngagement = Math.min(
      100,
      baseStudent.engagementScore + totalImpact * 0.8
    );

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
  }, [
    attendance,
    financialAid,
    mentorship,
    interventionTiming,
    baseStudent.attendance,
    baseStudent.dropoutRisk,
    baseStudent.engagementScore,
    baseStudent.gpa
  ]);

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
        }
      },
      x: {
        ticks: { color: '#888680' }
      }
    }
  };

  return (
    <div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="feature-card" style={{ borderRadius: '16px', padding: '32px' }}>
          <StudentSelector
            selectedStudentId={selectedStudentId}
            onStudentSelect={setSelectedStudentId}
          />

          <Slider value={[attendance]} onValueChange={(v) => setAttendance(v[0])} />
          <Slider value={[financialAid]} onValueChange={(v) => setFinancialAid(v[0])} />
          <Slider value={[mentorship]} onValueChange={(v) => setMentorship(v[0])} />
        </div>

        <div className="feature-card" style={{ borderRadius: '16px', padding: '32px' }}>
          <Line data={chartData} options={chartOptions} />

          <div>
            <h3>Baseline</h3>
            <p>{results.baseline.dropoutProbability}%</p>

            <h3>Alternate</h3>
            <p>{results.alternate.dropoutProbability}%</p>
            {results.alternate.dropoutProbability <
              results.baseline.dropoutProbability && (
              <TrendingDown color="green" />
            )}
            {results.alternate.dropoutProbability >
              results.baseline.dropoutProbability && <TrendingUp color="green" />}
          </div>
        </div>
      </div>
    </div>
  );
};
