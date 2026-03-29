import { SlotStatus } from '@/src/types';
import { cn } from '@/src/lib/utils';
import { isNightTime } from '@/src/utils/helpers';

interface TimeSlotProps {
  key?: string;
  time: string;
  status: SlotStatus;
  onClick: () => void;
}

export const TimeSlot = ({ time, status, onClick }: TimeSlotProps) => {
  const isNight = isNightTime(time);
  
  const baseStyles = "relative p-4 rounded-xl border-2 transition-all duration-200 text-center font-semibold cursor-pointer select-none overflow-hidden group h-full flex flex-col items-center justify-center";
  
  const statusStyles = {
    available: isNight 
      ? "bg-gray-900 border-gray-800 text-gray-300 hover:border-green-500 hover:bg-gray-800" 
      : "bg-white border-gray-100 text-gray-700 hover:border-green-500 hover:bg-green-50",
    booked: "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed",
    selected: "bg-green-600 border-green-600 text-white shadow-lg shadow-green-200 scale-105 z-10",
  };

  return (
    <div
      onClick={status !== 'booked' ? onClick : undefined}
      className={cn(baseStyles, statusStyles[status])}
    >
      <span className="text-sm md:text-base">{time}</span>
      <span className="text-[10px] opacity-50 uppercase tracking-tighter mt-1">
        {isNight ? 'Night' : 'Day'}
      </span>
      
      {status === 'booked' && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100/50">
          <span className="text-[10px] uppercase tracking-widest font-bold rotate-[-15deg] opacity-50">Booked</span>
        </div>
      )}
      
      {status === 'available' && (
        <div className="absolute bottom-1 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className={cn("w-1.5 h-1.5 rounded-full", isNight ? "bg-green-400" : "bg-green-500")} />
        </div>
      )}
    </div>
  );
};
