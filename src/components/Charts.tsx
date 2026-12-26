import React from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, ArcElement, RadialLinearScale, PointElement, LineElement, Filler } from 'chart.js';
import { Bar, Doughnut, Radar } from 'react-chartjs-2';
import { LADDER, LOOK, STRONG, SYSTEMS, type View } from '../adapter';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, ArcElement, RadialLinearScale, PointElement, LineElement, Filler);
ChartJS.defaults.font.family = "'Plus Jakarta Sans Variable', system-ui, sans-serif";
ChartJS.defaults.color = '#4A4A4A';

/** Breaks a long name into lines, so it stays readable on a phone. */
const lines = (name: string) => name.split(' ').reduce<string[]>((all, w) => { const last = all.at(-1); if (last !== undefined && last.length + w.length < 16) all[all.length - 1] = `${last} ${w}`; else all.push(w); return all; }, []);

/** Loaded only when a result has something to draw. */
const Charts: React.FC<{ view: View }> = ({ view }) => {
  const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1000;
  const { fits, systems, level } = view, most = Math.max(3, ...systems), at = LADDER.indexOf(level as typeof LADDER[number]);
  const cares = LADDER.filter((l) => fits.some((f) => f.match.condition.care === l));
  return (
    <div className="charts">
      {fits.length > 0 && <div className="card chart-bars">
        <h3>How Closely Each Condition Fits</h3>
        <div className="chart-box bars" style={{ minHeight: 60 + fits.length * 46 }}>
          <Bar role="img" aria-label={fits.map((f) => `${f.match.condition.name}: ${f.words.toLowerCase()}`).join('. ')}
            data={{ labels: fits.map((f) => lines(f.match.condition.name)), datasets: [{ data: fits.map((f) => f.length), backgroundColor: fits.map((f) => LOOK[f.match.condition.care].color), borderRadius: 4, maxBarThickness: 34 }] }}
            options={{ indexAxis: 'y', maintainAspectRatio: false, animation: { duration }, plugins: { legend: { display: false }, tooltip: { callbacks: { title: (i) => fits[i[0]!.dataIndex]!.match.condition.name, label: (i) => { const f = fits[i.dataIndex]!; return `${f.words}: ${f.have} of ${f.of} typical signs`; } } } },
              scales: { x: { min: 0, max: 1, afterBuildTicks: (axis) => { axis.ticks = [{ value: 0 }, { value: STRONG }, { value: 1 }]; }, ticks: { autoSkip: false, maxRotation: 0, callback: (v) => v === STRONG ? 'Fits well' : '' } }, y: { ticks: { autoSkip: false } } } }} />
        </div>
        <p className="chart-note">Bar length shows how much of the typical pattern you described. It is not the chance that you have it. {cares.length > 0 && <>Colour shows the care it usually needs: {cares.map((c) => <span key={c} className="key"><i style={{ background: LOOK[c].color }} />{LOOK[c].short.toLowerCase()}</span>)}</>}</p>
      </div>}
      <div className="chart-pair">
        <div className="card">
          <h3>Affected Systems</h3>
          <div className="chart-box square">
            <Radar role="img" aria-label={`Number of your symptoms in each body system. ${SYSTEMS.map((s, i) => systems[i] ? `${s}: ${systems[i]}` : '').filter(Boolean).join(', ')}`}
              data={{ labels: SYSTEMS.map((s) => s.includes(' & ') ? s.replace(' & ', ' &|').split('|') : s), datasets: [{ data: systems, backgroundColor: 'rgba(250, 218, 221, 0.6)', borderColor: '#E85A5A', borderWidth: 2, pointBackgroundColor: '#E85A5A' }] }}
              options={{ maintainAspectRatio: false, animation: { duration }, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (i) => `${i.raw} symptom${i.raw === 1 ? '' : 's'}` } } }, scales: { r: { min: 0, max: most, ticks: { display: false, stepSize: 1 } } } }} />
          </div>
          <p className="chart-note">Counts the symptoms you entered in each part of the body.</p>
        </div>
        <div className="card">
          <h3>How Soon</h3>
          <div className="chart-box gauge">
            <Doughnut role="img" aria-label={`Urgency: ${LOOK[level].short}`}
              data={{ labels: LADDER.map((l) => LOOK[l].short), datasets: [{ data: [1, 1, 1, 1], backgroundColor: LADDER.map((l, i) => i === at ? LOOK[l].color : `${LOOK[l].color}33`), borderWidth: 3, borderColor: '#fff' }] }}
              options={{ maintainAspectRatio: false, animation: { duration }, cutout: '76%', rotation: -90, circumference: 180, plugins: { legend: { display: false }, tooltip: { enabled: false } } }} />
            <div className="gauge-word" aria-hidden="true">{LOOK[level].short}</div>
          </div>
          <ol className="gauge-steps" aria-hidden="true">{LADDER.map((l, i) => <li key={l} className={i === at ? 'on' : ''}><i style={{ background: LOOK[l].color }} />{LOOK[l].short}</li>)}</ol>
        </div>
      </div>
    </div>
  );
};

export default Charts;
