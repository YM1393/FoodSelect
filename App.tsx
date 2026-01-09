
import React, { useState, useEffect, useCallback } from 'react';
import CalendarGrid from './components/CalendarGrid';
import VoteSystem from './components/VoteSystem';
import { getDailySuggestions } from './services/geminiService';
import { CalendarEvent, VoteOption } from './types';

const STORAGE_KEY_EVENTS = 'smart_vote_calendar_events';
const STORAGE_KEY_VOTES = 'smart_vote_current_votes';
const STORAGE_KEY_LAST_FINALIZED = 'smart_vote_last_finalized_date';

const App: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [voteOptions, setVoteOptions] = useState<VoteOption[]>([]);
  const [isFinalized, setIsFinalized] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const savedEvents = localStorage.getItem(STORAGE_KEY_EVENTS);
    if (savedEvents) setEvents(JSON.parse(savedEvents));

    const savedVotes = localStorage.getItem(STORAGE_KEY_VOTES);
    if (savedVotes && JSON.parse(savedVotes).length > 0) {
      setVoteOptions(JSON.parse(savedVotes));
    } else {
      loadInitialSuggestions();
    }
    
    const lastFinalized = localStorage.getItem(STORAGE_KEY_LAST_FINALIZED);
    const todayStr = new Date().toISOString().split('T')[0];
    if (lastFinalized === todayStr) {
      setIsFinalized(true);
    }

    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadInitialSuggestions = async () => {
    setIsLoadingSuggestions(true);
    try {
      const suggestions = await getDailySuggestions();
      const newOptions = suggestions.map((label: string, idx: number) => ({
        id: `opt-${idx}-${Date.now()}`,
        label,
        count: 0
      }));
      setVoteOptions(newOptions);
      localStorage.setItem(STORAGE_KEY_VOTES, JSON.stringify(newOptions));
    } catch (error) {
      console.error("추천 로드 실패", error);
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  useEffect(() => {
    const checkFinalization = () => {
      const now = new Date();
      const hour = now.getHours();
      const todayStr = now.toISOString().split('T')[0];
      const lastFinalized = localStorage.getItem(STORAGE_KEY_LAST_FINALIZED);

      // Rule: 정오(12:00)가 넘으면 투표를 마감하고 캘린더에 반영
      if (hour >= 12 && lastFinalized !== todayStr && voteOptions.length > 0) {
        const sorted = [...voteOptions].sort((a, b) => b.count - a.count);
        const winner = sorted[0];
        
        if (winner) {
          const newEvent: CalendarEvent = {
            id: `event-${Date.now()}`,
            date: todayStr,
            title: winner.label,
            votes: winner.count,
            type: 'vote-result'
          };
          
          const updatedEvents = [...events, newEvent];
          setEvents(updatedEvents);
          localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(updatedEvents));
          localStorage.setItem(STORAGE_KEY_LAST_FINALIZED, todayStr);
          setIsFinalized(true);
        }
      }
    };

    checkFinalization();
    const interval = setInterval(checkFinalization, 30000);
    return () => clearInterval(interval);
  }, [voteOptions, events]);

  const handleVote = (id: string) => {
    const updatedOptions = voteOptions.map(opt => 
      opt.id === id ? { ...opt, count: opt.count + 1 } : opt
    );
    setVoteOptions(updatedOptions);
    localStorage.setItem(STORAGE_KEY_VOTES, JSON.stringify(updatedOptions));
  };

  const handleAddOption = (label: string) => {
    const newOpt: VoteOption = {
      id: `custom-${Date.now()}`,
      label,
      count: 0
    };
    const updated = [...voteOptions, newOpt];
    setVoteOptions(updated);
    localStorage.setItem(STORAGE_KEY_VOTES, JSON.stringify(updated));
  };

  const handleDeleteOption = (id: string) => {
    const updated = voteOptions.filter(opt => opt.id !== id);
    setVoteOptions(updated);
    localStorage.setItem(STORAGE_KEY_VOTES, JSON.stringify(updated));
  };

  const handleUpdateOption = (id: string, label: string) => {
    const updated = voteOptions.map(opt => 
      opt.id === id ? { ...opt, label } : opt
    );
    setVoteOptions(updated);
    localStorage.setItem(STORAGE_KEY_VOTES, JSON.stringify(updated));
  };

  const handleRefreshSuggestions = async () => {
    if (isFinalized) return;
    await loadInitialSuggestions();
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('ko-KR', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });
  };

  return (
    <div className="min-h-screen pb-20 px-4 md:px-8 max-w-6xl mx-auto">
      <header className="py-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span className="text-blue-600">팀</span> 캘린더
          </h1>
          <p className="text-slate-500 font-bold mt-1">
            우리 팀의 하루를 투표로 결정하세요
          </p>
        </div>
        
        <div className="flex flex-col items-end">
          <div className={`text-xs font-black px-4 py-1.5 rounded-full border mb-2 transition-all shadow-sm ${
            isFinalized ? "bg-red-50 text-red-600 border-red-100" : "bg-blue-50 text-blue-600 border-blue-100 animate-pulse"
          }`}>
            {isFinalized ? "● 투표 마감" : "● 투표 진행 중"}
          </div>
          <div className="text-3xl font-mono text-slate-800 font-black tabular-nums tracking-tighter">
            {formatTime(currentTime)}
          </div>
          <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mt-1">
            매일 오후 12:00 자동 마감
          </p>
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-2xl font-black text-slate-800">
              {currentDate.getFullYear()}년 {currentDate.getMonth() + 1}월
            </h2>
            <div className="flex gap-2">
              <button 
                onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}
                className="p-2.5 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 transition-all shadow-sm active:scale-95"
              >
                <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7"/></svg>
              </button>
              <button 
                onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}
                className="p-2.5 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 transition-all shadow-sm active:scale-95"
              >
                <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7"/></svg>
              </button>
            </div>
          </div>
          <CalendarGrid currentDate={currentDate} events={events} />
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-10 space-y-8">
            <VoteSystem 
              options={voteOptions} 
              onVote={handleVote} 
              onAddOption={handleAddOption}
              onDeleteOption={handleDeleteOption}
              onUpdateOption={handleUpdateOption}
              isFinalized={isFinalized}
              onRefreshSuggestions={handleRefreshSuggestions}
              isLoadingSuggestions={isLoadingSuggestions}
            />
            
            <div className="p-6 rounded-3xl bg-slate-900 text-white shadow-2xl relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-500/20 rounded-full blur-2xl group-hover:bg-blue-500/30 transition-all duration-700"></div>
              <h3 className="text-lg font-black mb-3">사용 방법</h3>
              <ul className="text-sm text-slate-300 space-y-3 font-medium">
                <li className="flex items-start gap-2">
                  <span className="bg-blue-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">1</span>
                  AI 추천이나 직접 추가한 옵션 중 하나를 선택하세요.
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-blue-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">2</span>
                  매일 오후 12:00가 되면 가장 많은 표를 얻은 항목이 확정됩니다.
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-blue-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">3</span>
                  확정된 결과는 캘린더에 자동으로 등록됩니다!
                </li>
              </ul>
              <button 
                onClick={() => {
                  if(confirm("모든 데이터를 초기화하시겠습니까?")) {
                    localStorage.clear();
                    window.location.reload();
                  }
                }}
                className="mt-8 w-full py-3 px-4 bg-white/10 hover:bg-red-500/20 border border-white/10 hover:border-red-500/40 rounded-2xl text-[11px] font-bold transition-all"
              >
                데이터 초기화 (데모용)
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-20 pt-10 border-t border-slate-200 text-center">
        <p className="text-slate-400 text-xs font-bold tracking-widest uppercase">
          &copy; 2024 Smart Team Vote Calendar &bull; Design by World-class Engineer
        </p>
      </footer>
    </div>
  );
};

export default App;
