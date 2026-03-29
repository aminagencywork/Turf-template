import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';

interface DateSelectorProps {
  selectedDate: Date;
  onDateChange: (date: Date) => void;
}

export const DateSelector = ({ selectedDate, onDateChange }: DateSelectorProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const dates = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 300;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-gray-900 font-bold text-xl">
          <Calendar size={24} className="text-green-600" />
          <h2>Select Date</h2>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => scroll('left')}
            className="p-2 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <button 
            onClick={() => scroll('right')}
            className="p-2 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
      
      <div 
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto pb-4 no-scrollbar scroll-smooth"
      >
        {dates.map((date) => {
          const isSelected = date.toDateString() === selectedDate.toDateString();
          const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
          const monthName = date.toLocaleDateString('en-US', { month: 'short' });
          const dayNum = date.getDate();

          return (
            <button
              key={date.toISOString()}
              onClick={() => onDateChange(date)}
              className={`flex flex-col items-center min-w-[80px] p-4 rounded-2xl border-2 transition-all ${
                isSelected
                  ? 'bg-green-600 border-green-600 text-white shadow-lg shadow-green-200'
                  : 'bg-white border-gray-100 text-gray-600 hover:border-green-200'
              }`}
            >
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isSelected ? 'text-green-100' : 'text-gray-400'}`}>
                {monthName}
              </span>
              <span className="text-2xl font-black mt-0.5 leading-none">{dayNum}</span>
              <span className={`text-[10px] font-bold uppercase tracking-wider mt-1 ${isSelected ? 'text-green-100' : 'text-gray-400'}`}>
                {dayName}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
