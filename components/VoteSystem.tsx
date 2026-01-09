
import React, { useState } from 'react';
import { VoteOption } from '../types';

interface VoteSystemProps {
  options: VoteOption[];
  onVote: (id: string) => void;
  onAddOption: (label: string) => void;
  onDeleteOption: (id: string) => void;
  onUpdateOption: (id: string, label: string) => void;
  isFinalized: boolean;
  onRefreshSuggestions: () => void;
  isLoadingSuggestions: boolean;
}

const VoteSystem: React.FC<VoteSystemProps> = ({ 
  options, 
  onVote, 
  onAddOption,
  onDeleteOption,
  onUpdateOption,
  isFinalized, 
  onRefreshSuggestions,
  isLoadingSuggestions
}) => {
  const [hasVoted, setHasVoted] = useState(false);
  const [newOptionLabel, setNewOptionLabel] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  const totalVotes = options.reduce((acc, opt) => acc + opt.count, 0);

  const handleVote = (id: string) => {
    if (isFinalized || hasVoted) return;
    onVote(id);
    setHasVoted(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOptionLabel.trim()) return;
    onAddOption(newOptionLabel.trim());
    setNewOptionLabel('');
  };

  const startEditing = (opt: VoteOption) => {
    setEditingId(opt.id);
    setEditingText(opt.label);
  };

  const saveEditing = () => {
    if (editingId && editingText.trim()) {
      onUpdateOption(editingId, editingText.trim());
    }
    setEditingId(null);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">오늘의 투표</h2>
          <p className="text-sm text-slate-500 mt-1">
            {isFinalized 
              ? "오늘의 투표가 마감되었습니다 (오후 12:00 경과)." 
              : "오늘의 활동을 선택해주세요! 결과는 12:00에 반영됩니다."}
          </p>
        </div>
        {!isFinalized && (
          <button 
            onClick={onRefreshSuggestions}
            disabled={isLoadingSuggestions}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 disabled:opacity-50 transition-all flex items-center gap-1 bg-blue-50 px-2 py-1 rounded-lg"
          >
            {isLoadingSuggestions ? '생성 중...' : '✨ AI 추천'}
          </button>
        )}
      </div>

      <div className="space-y-3 mb-6">
        {options.map((option) => {
          const percentage = totalVotes === 0 ? 0 : Math.round((option.count / totalVotes) * 100);
          return (
            <div key={option.id} className="relative group">
              {editingId === option.id ? (
                <div className="flex gap-2 w-full p-2 border border-blue-400 rounded-xl bg-blue-50/30">
                  <input 
                    autoFocus
                    className="flex-1 bg-transparent border-none outline-none text-sm font-semibold"
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    onBlur={saveEditing}
                    onKeyDown={(e) => e.key === 'Enter' && saveEditing()}
                  />
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleVote(option.id)}
                    disabled={isFinalized || hasVoted}
                    className={`flex-1 relative flex flex-col items-start p-4 rounded-xl border transition-all ${
                      isFinalized || hasVoted 
                        ? 'border-slate-100 bg-slate-50 cursor-default' 
                        : 'border-slate-200 hover:border-blue-300 hover:bg-blue-50/30 active:scale-[0.98]'
                    }`}
                  >
                    <div className="flex justify-between w-full mb-2 z-10">
                      <span className="font-bold text-slate-700">{option.label}</span>
                      <span className="text-xs font-bold text-slate-400">{option.count}표 ({percentage}%)</span>
                    </div>
                    
                    <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden z-10">
                      <div 
                        className={`h-full transition-all duration-700 ease-out ${
                          isFinalized ? 'bg-slate-400' : 'bg-blue-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    
                    {hasVoted && !isFinalized && (
                       <div className="absolute top-1/2 right-4 -translate-y-1/2 text-blue-500 text-xs font-bold">
                          선택됨
                       </div>
                    )}
                  </button>
                  
                  {!isFinalized && (
                    <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => startEditing(option)}
                        className="p-1.5 text-slate-400 hover:text-blue-500 bg-slate-50 hover:bg-blue-50 rounded-lg transition-colors"
                        title="수정"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
                      </button>
                      <button 
                        onClick={() => onDeleteOption(option.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 bg-slate-50 hover:bg-red-50 rounded-lg transition-colors"
                        title="삭제"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!isFinalized && (
        <form onSubmit={handleAddSubmit} className="flex gap-2">
          <input
            type="text"
            placeholder="직접 옵션 추가하기..."
            className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
            value={newOptionLabel}
            onChange={(e) => setNewOptionLabel(e.target.value)}
          />
          <button 
            type="submit"
            className="bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-800 transition-colors"
          >
            추가
          </button>
        </form>
      )}

      {hasVoted && !isFinalized && (
        <p className="mt-4 text-center text-xs text-blue-600 font-bold">
          투표해주셔서 감사합니다! 😊
        </p>
      )}
    </div>
  );
};

export default VoteSystem;
