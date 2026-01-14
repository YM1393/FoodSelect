
import React from 'react';
import { CalendarEvent, DayData } from '../types';

interface CalendarGridProps {
  currentDate: Date;
  events: CalendarEvent[];
}

const CalendarGrid: React.FC<CalendarGridProps> = ({ currentDate, events }) => {
  const getDaysInMonth = (date: Date): DayData[] => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    const days: DayData[] = [];
    
    const firstDayIdx = firstDay.getDay();
    for (let i = firstDayIdx; i > 0; i--) {
      const d = new Date(year, month, 1 - i);
      days.push({
        date: d,
        isCurrentMonth: false,
        isToday: false,
        events: events.filter(e => e.date === d.toISOString().split('T')[0])
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const d = new Date(year, month, i);
      const isToday = d.getTime() === today.getTime();
      days.push({
        date: d,
        isCurrentMonth: true,
        isToday,
        events: events.filter(e => e.date === d.toISOString().split('T')[0])
      });
    }

    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(year, month + 1, i);
      days.push({
        date: d,
        isCurrentMonth: false,
        isToday: false,
        events: events.filter(e => e.date === d.toISOString().split('T')[0])
      });
    }

    return days;
  };

  const days = getDaysInMonth(currentDate);
  const weekDays = ['일', '월', '화', '수', '목', '금', '토'];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/30">
        {weekDays.map(day => (
          <div key={day} className={`py-3 text-center text-xs font-bold uppercase tracking-wider ${day === '일' ? 'text-red-500' : day === '토' ? 'text-blue-500' : 'text-slate-500'}`}>
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((day, idx) => (
          <div 
            key={idx} 
            className={`min-h-[110px] p-2 border-r border-b border-slate-50 last:border-r-0 relative transition-colors ${
              day.isCurrentMonth ? 'bg-white' : 'bg-slate-50/50'
            } ${day.isToday ? 'ring-2 ring-blue-500 ring-inset z-10' : ''}`}
          >
            <span className={`text-sm font-semibold ${
              !day.isCurrentMonth ? 'text-slate-300' : 
              day.date.getDay() === 0 ? 'text-red-500' : 
              day.date.getDay() === 6 ? 'text-blue-500' : 'text-slate-900'
            }`}>
              {day.date.getDate()}
            </span>
            
            <div className="mt-1 space-y-1">
              {day.events.map(event => (
                <div 
                  key={event.id}
                  className="px-2 py-1 text-[11px] font-bold rounded bg-blue-50 text-blue-700 border border-blue-100 truncate shadow-sm"
                  title={`${event.title} (${event.votes}표)`}
                >
                  🏆 {event.title}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CalendarGrid;
