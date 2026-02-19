import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  BookOpen, 
  Github, 
  Plus, 
  Trophy, 
  Clock, 
  Code2,
  Calendar,
  Flame,
  ArrowRight
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { format, startOfWeek, addDays, isToday } from 'date-fns';

const DevTrack = () => {
  const [activities, setActivities] = useState(() => {
    const saved = localStorage.getItem('devtrack_activities');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem('devtrack_notes');
    return saved ? JSON.parse(saved) : [];
  });

  const [githubUser, setGithubUser] = useState(() => {
    return localStorage.getItem('devtrack_github_user') || '';
  });

  const [newActivity, setNewActivity] = useState({
    hours: '',
    tech: '',
    description: ''
  });

  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    localStorage.setItem('devtrack_activities', JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem('devtrack_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('devtrack_github_user', githubUser);
  }, [githubUser]);

  const handleAddActivity = (e) => {
    e.preventDefault();
    if (!newActivity.hours || !newActivity.tech) return;

    const activity = {
      ...newActivity,
      id: Date.now(),
      date: new Date().toISOString(),
      hours: parseFloat(newActivity.hours)
    };

    setActivities([activity, ...activities]);
    setNewActivity({ hours: '', tech: '', description: '' });
  };

  const handleAddNote = () => {
    if (!newNote.trim()) return;
    const note = {
      id: Date.now(),
      content: newNote,
      date: new Date().toISOString()
    };
    setNotes([note, ...notes]);
    setNewNote('');
  };

  // Process data for charts
  const getChartData = () => {
    const last7Days = [...Array(7)].map((_, i) => {
      const date = addDays(startOfWeek(new Date(), { weekStartsOn: 1 }), i);
      const dayName = format(date, 'EEE');
      const dayTotal = activities
        .filter(a => format(new Date(a.date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd'))
        .reduce((sum, a) => sum + a.hours, 0);
      
      return { name: dayName, hours: dayTotal };
    });
    return last7Days;
  };

  const totalHours = activities.reduce((sum, a) => sum + a.hours, 0);
  const techUsed = [...new Set(activities.map(a => a.tech.split(',')).flat().map(t => t.trim().toLowerCase()))].filter(Boolean);
  const streak = 5; // Static for now, could be calculated

  return (
    <div className="min-h-screen p-6 md:p-12">
      {/* Header */}
      <header className="max-w-7xl mx-auto mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-5xl font-extrabold mb-2 gradient-text tracking-tighter">DevTrack</h1>
          <p className="text-gray-400 text-lg">Your personal development journey, visualized.</p>
        </div>
        
        <div className="flex items-center gap-4 bg-white/5 p-2 rounded-2xl border border-white/10 backdrop-blur-md">
          <input 
            type="text" 
            placeholder="GitHub Username"
            value={githubUser}
            onChange={(e) => setGithubUser(e.target.value)}
            className="bg-transparent border-none outline-none px-4 py-2 text-white w-40 md:w-60"
          />
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center">
            <Github size={20} className="text-white" />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column - Stats & Activity */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Stats Overview */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 flex flex-col items-center text-center group">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Clock className="text-indigo-400" />
              </div>
              <p className="text-gray-400 text-sm font-medium uppercase tracking-wider">Total Coding Hours</p>
              <h3 className="text-3xl font-bold mt-1">{totalHours.toFixed(1)}h</h3>
            </div>
            
            <div className="glass-card p-6 flex flex-col items-center text-center group">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Code2 className="text-purple-400" />
              </div>
              <p className="text-gray-400 text-sm font-medium uppercase tracking-wider">Technologies Used</p>
              <h3 className="text-3xl font-bold mt-1">{techUsed.length}</h3>
            </div>

            <div className="glass-card p-6 flex flex-col items-center text-center group">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Flame className="text-rose-400" />
              </div>
              <p className="text-gray-400 text-sm font-medium uppercase tracking-wider">Day Streak</p>
              <h3 className="text-3xl font-bold mt-1">{streak} Days</h3>
            </div>
          </section>

          {/* Weekly Chart */}
          <section className="glass-card p-8">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <BarChart3 size={20} className="text-indigo-400" />
                Weekly Progress
              </h2>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={getChartData()}>
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-slate-900 border border-white/10 p-3 rounded-xl shadow-2xl backdrop-blur-xl">
                            <p className="text-indigo-400 font-bold">{payload[0].value} Hours</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="hours" radius={[8, 8, 0, 0]}>
                    {getChartData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 6 ? '#6366f1' : '#475569'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Recent Activity Log */}
          <section className="glass-card p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Calendar size={20} className="text-indigo-400" />
                Recent Logs
              </h2>
            </div>
            <div className="space-y-4">
              {activities.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No activities logged yet.</p>
              ) : (
                activities.slice(0, 5).map(activity => (
                  <div key={activity.id} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-white/10 transition-colors">
                    <div>
                      <h4 className="font-bold flex items-center gap-2">
                        {activity.tech.split(',')[0]}
                        <span className="text-xs font-normal text-gray-400 bg-white/5 px-2 py-0.5 rounded-full">
                          {format(new Date(activity.date), 'MMM d')}
                        </span>
                      </h4>
                      <p className="text-sm text-gray-400 mt-1">{activity.description || 'No description provided'}</p>
                    </div>
                    <div className="text-right text-indigo-400 font-bold">
                      {activity.hours}h
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Right Column - Forms & Notes */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Add Activity Form */}
          <section className="glass-card p-8 bg-gradient-to-b from-white/[0.05] to-transparent">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Plus size={20} className="text-indigo-400" />
              Log Activity
            </h2>
            <form onSubmit={handleAddActivity} className="space-y-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs uppercase font-bold text-gray-500 ml-1">Hours Spent</label>
                <input 
                  type="number" 
                  step="0.5"
                  placeholder="2.5"
                  className="input-field"
                  value={newActivity.hours}
                  onChange={(e) => setNewActivity({...newActivity, hours: e.target.value})}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs uppercase font-bold text-gray-500 ml-1">Technologies</label>
                <input 
                  type="text" 
                  placeholder="React, Tailwind, Node"
                  className="input-field"
                  value={newActivity.tech}
                  onChange={(e) => setNewActivity({...newActivity, tech: e.target.value})}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs uppercase font-bold text-gray-500 ml-1">Notes (Optional)</label>
                <textarea 
                  placeholder="What did you build today?"
                  className="input-field min-h-[100px] resize-none"
                  value={newActivity.description}
                  onChange={(e) => setNewActivity({...newActivity, description: e.target.value})}
                />
              </div>
              <button type="submit" className="glow-button w-full mt-2 flex items-center justify-center gap-2">
                <Plus size={18} />
                Add Entry
              </button>
            </form>
          </section>

          {/* Daily Learning Notes */}
          <section className="glass-card p-8">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <BookOpen size={20} className="text-purple-400" />
              Learning Notes
            </h2>
            <div className="space-y-4">
              <div className="relative">
                <textarea 
                  placeholder="Quick thought or learning..."
                  className="input-field w-full min-h-[80px] pr-12 resize-none"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleAddNote();
                    }
                  }}
                />
                <button 
                  onClick={handleAddNote}
                  className="absolute right-3 bottom-3 text-indigo-400 p-2 hover:bg-white/5 rounded-lg transition-colors"
                >
                  <ArrowRight size={20} />
                </button>
              </div>
              
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {notes.map(note => (
                  <div key={note.id} className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                    <p className="text-sm leading-relaxed">{note.content}</p>
                    <p className="text-[10px] text-gray-500 mt-2 flex items-center gap-1">
                      <Clock size={10} />
                      {format(new Date(note.date), 'MMM d, h:mm a')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* GitHub Integration Preview */}
          <section className="glass-card p-6 bg-slate-900/50 flex flex-col items-center justify-center text-center">
            {githubUser ? (
              <div className="w-full space-y-4">
                <div className="flex items-center gap-4 justify-center">
                  <img 
                    src={`https://github.com/${githubUser}.png`} 
                    alt="avatar" 
                    className="w-12 h-12 rounded-full ring-2 ring-indigo-500/50"
                  />
                  <div className="text-left">
                    <h3 className="font-bold">@{githubUser}</h3>
                    <p className="text-xs text-gray-500">Connected</p>
                  </div>
                </div>
                <div className="flex gap-2 justify-center">
                  <img 
                    src={`https://github-readme-stats.vercel.app/api?username=${githubUser}&show_icons=true&theme=dark&bg_color=00000000&hide_border=true&title_color=6366f1&icon_color=6366f1&text_color=94a3b8`} 
                    alt="GitHub Stats"
                    className="max-w-full"
                  />
                </div>
              </div>
            ) : (
              <>
                <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-3">
                  <Github size={24} className="text-gray-500" />
                </div>
                <p className="text-sm text-gray-500 mb-2">Connect GitHub to see your stats</p>
                <p className="text-xs text-slate-600">Enter your username above</p>
              </>
            )}
          </section>
        </div>
      </main>

      <footer className="mt-20 text-center text-gray-500 text-sm pb-10">
        <p>© 2026 DevTrack • Built with passion for developers.</p>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}} />
    </div>
  );
};

export default DevTrack;
