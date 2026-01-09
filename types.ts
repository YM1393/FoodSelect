
export interface CalendarEvent {
  id: string;
  date: string; // ISO format (YYYY-MM-DD)
  title: string;
  votes: number;
  type: 'vote-result' | 'manual';
}

export interface VoteOption {
  id: string;
  label: string;
  count: number;
}

export interface DayData {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  events: CalendarEvent[];
}
