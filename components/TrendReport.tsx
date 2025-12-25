
import React, { useMemo, useState } from 'react';
import { AnalysisReport, TopicFrequency } from '../types';
import { format, eachDayOfInterval } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';

interface Props {
  report: AnalysisReport;
}

const TrendReport: React.FC<Props> = ({ report }) => {
  const [selectedTopic, setSelectedTopic] = useState<TopicFrequency | null>(null);

  const dates = useMemo(() => {
    const target = new Date(report.targetDate);
    target.setHours(0, 0, 0, 0);
    
    const start = new Date(target);
    start.setDate(target.getDate() - 14);

    return eachDayOfInterval({
      start: start,
      end: target
    }).reverse();
  }, [report.targetDate]);

  const sentimentData = useMemo(() => {
    const counts = { positive: 0, negative: 0, neutral: 0 };
    report.trends.forEach(t => {
      counts[t.sentiment]++;
    });
    return [
      { name: 'Positive', value: counts.positive, color: '#22c55e' },
      { name: 'Negative', value: counts.negative, color: '#ef4444' },
      { name: 'Neutral', value: counts.neutral, color: '#94a3b8' },
    ].filter(d => d.value > 0);
  }, [report.trends]);

  const chartData = useMemo(() => {
    return dates.map(d => {
      const dateStr = format(d, 'MMM d');
      const isoStr = format(d, 'yyyy-MM-dd');
      let total = 0;
      report.trends.forEach(t => { total += t.counts[isoStr] || 0; });
      return { date: dateStr, total };
    }).reverse();
  }, [dates, report.trends]);

  // CSV Export Logic
  const handleExportCSV = () => {
    const header = ['Topic', 'Sentiment', ...dates.map(d => format(d, 'yyyy-MM-dd'))];
    const rows = report.trends.map(row => {
      const rowData = [
        `"${row.topic.replace(/"/g, '""')}"`,
        row.sentiment.toUpperCase(),
        ...dates.map(d => row.counts[format(d, 'yyyy-MM-dd')] || 0)
      ];
      return rowData.join(',');
    });

    const csvContent = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `pulse_trend_analysis_${report.targetDate}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Volume Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Volume Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="total" radius={[6, 6, 0, 0]} fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sentiment Mix */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Sentiment Mix</h3>
          <div className="h-64 flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={sentimentData} 
                  innerRadius={60} 
                  outerRadius={80} 
                  paddingAngle={5} 
                  dataKey="value"
                >
                  {sentimentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-gray-800">{report.trends.length}</span>
              <span className="text-[10px] text-gray-400 font-medium">TOPICS</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
          <h3 className="font-bold text-gray-800">Review Intelligence Table</h3>
          <div className="flex items-center gap-4">
            <button 
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-bold text-gray-600 hover:bg-gray-50 hover:text-blue-600 transition-all shadow-sm active:scale-95"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
              Export CSV
            </button>
            <div className="hidden sm:flex gap-2">
              <span className="flex items-center gap-1 text-[10px] font-bold text-gray-400 uppercase"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Volume</span>
              <span className="flex items-center gap-1 text-[10px] font-bold text-gray-400 uppercase"><div className="w-2 h-2 rounded-full bg-green-500"></div> Positive</span>
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white">
                <th className="sticky left-0 bg-white z-20 px-6 py-4 text-xs font-bold text-gray-400 uppercase border-b min-w-[220px]">Topic Entity</th>
                {dates.map(date => (
                  <th key={date.toISOString()} className="px-4 py-4 text-[10px] font-bold text-gray-400 uppercase border-b text-center">
                    {format(date, 'MMM d')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report.trends.map((row) => (
                <tr key={row.topic} 
                    onClick={() => setSelectedTopic(row)}
                    className="hover:bg-blue-50/40 cursor-pointer transition-colors group">
                  <td className="sticky left-0 bg-white group-hover:bg-blue-50/40 z-20 px-6 py-4 border-b">
                    <div className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full ${
                        row.sentiment === 'positive' ? 'bg-green-500' : 
                        row.sentiment === 'negative' ? 'bg-red-500' : 'bg-gray-400'
                      }`} />
                      <span className="text-sm font-semibold text-gray-700">{row.topic}</span>
                    </div>
                  </td>
                  {dates.map(date => {
                    const dStr = format(date, 'yyyy-MM-dd');
                    const count = row.counts[dStr] || 0;
                    return (
                      <td key={dStr} className={`px-4 py-4 text-sm border-b text-center ${count > 0 ? 'text-gray-900 font-medium' : 'text-gray-300'}`}>
                        {count || '-'}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review Explorer Modal */}
      {selectedTopic && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedTopic(null)}>
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100 flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    selectedTopic.sentiment === 'positive' ? 'bg-green-100 text-green-700' : 
                    selectedTopic.sentiment === 'negative' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                  }`}>{selectedTopic.sentiment}</span>
                  <h4 className="text-xl font-bold text-gray-900">{selectedTopic.topic}</h4>
                </div>
                <p className="text-sm text-gray-500">Representative feedback extracted by AI Agent</p>
              </div>
              <button onClick={() => setSelectedTopic(null)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
              {selectedTopic.samples.map((sample, i) => (
                <div key={i} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 relative">
                  <svg className="absolute top-3 left-2 w-4 h-4 text-gray-200" fill="currentColor" viewBox="0 0 24 24"><path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C19.5693 16 20.017 15.5523 20.017 15V9C20.017 8.44772 19.5693 8 19.017 8H15.017C14.4647 8 14.017 7.55228 14.017 7V4C14.017 3.44772 14.4647 3 15.017 3H20.017C21.1216 3 22.017 3.89543 22.017 5V15C22.017 17.2091 20.2261 19 18.017 19H17.017L14.017 21ZM2.017 21L2.017 18C2.017 16.8954 2.9124 16 4.017 16H7.017C7.56928 16 8.017 15.5523 8.017 15V9C8.017 8.44772 7.56928 8 7.017 8H3.017C2.46472 8 2.017 7.55228 2.017 7V4C2.017 3.44772 2.46472 3 3.017 3H8.017C9.12157 3 10.017 3.89543 10.017 5V15C10.017 17.2091 8.22588 19 6.017 19H5.017L2.017 21Z" /></svg>
                  <p className="text-gray-700 text-sm italic pl-6 leading-relaxed">"{sample}"</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrendReport;
