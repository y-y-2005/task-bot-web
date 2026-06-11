'use client';

import React, { useState, useEffect } from 'react';
import { CalendarPlus, MessageSquare, ExternalLink, Calendar as CalendarIcon, Clock } from 'lucide-react';
import * as ics from 'ics';
import tasksData from '../data/tasks.json';

type Task = {
  id: string;
  title: string;
  deadline: string;
  channel: string;
  source: 'discord' | 'manaba';
  urgent: boolean;
};

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    fetch('/api/tasks')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setTasks(data);
        }
      })
      .catch(err => console.error('Failed to fetch tasks:', err));
  }, []);

  const handleAddToCalendar = (task: Task) => {
    const [year, month, day] = task.deadline.split('-').map(Number);
    const event: ics.EventAttributes = {
      start: [year, month, day, 9, 0],
      duration: { hours: 1 },
      title: `[課題] ${task.title}`,
      description: `ソース: ${task.source} / チャンネル: ${task.channel}`,
      url: task.source === 'manaba' ? 'https://cit.manaba.jp/ct/home_report' : undefined,
      alarms: [{ action: 'display', description: 'Reminder', trigger: { hours: 24, minutes: 0, before: true } }]
    };

    ics.createEvent(event, (error, value) => {
      if (error) {
        console.error(error);
        return;
      }
      const blob = new Blob([value], { type: 'text/calendar;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${task.title}.ics`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  };

  const handleLINEConnect = () => {
    // This is a placeholder for LINE connection (OAuth or LINE Notify)
    alert("LINEアカウントと連携して、締切通知を受け取れるようにします。（デモ用）");
  };

  return (
    <div className="container">
      <header className="header">
        <h1>課題一括管理ダッシュボード</h1>
        <div className="actions">
          <button className="btn btn-line" onClick={handleLINEConnect}>
            <MessageSquare size={16} />
            LINEと連携
          </button>
        </div>
      </header>

      <main className="task-list">
        {tasks.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime()).map(task => (
          <div key={task.id} className={`task-card ${task.urgent ? 'urgent' : ''}`}>
            <div className="task-info">
              <h2 className="task-title">{task.title}</h2>
              <div className="task-meta">
                <span className="flex items-center gap-1">
                  <Clock size={14} />
                  {task.deadline}
                </span>
                <span className="flex items-center gap-1">
                  <ExternalLink size={14} />
                  {task.channel}
                </span>
                <span className={`badge badge-${task.source}`}>
                  {task.source}
                </span>
                {task.urgent && (
                  <span className="badge" style={{ background: 'rgba(239,68,68,0.2)', color: '#ef4444' }}>
                    急ぎ
                  </span>
                )}
              </div>
            </div>
            <div className="task-actions">
              <button 
                className="calendar-btn" 
                title="カレンダーに追加 (.ics)"
                onClick={() => handleAddToCalendar(task)}
              >
                <CalendarPlus size={20} />
              </button>
            </div>
          </div>
        ))}

        {tasks.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
            <CalendarIcon size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <p>現在登録されている課題はありません</p>
          </div>
        )}
      </main>
    </div>
  );
}
