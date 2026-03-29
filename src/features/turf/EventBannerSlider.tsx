import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { Event } from '@/src/types';
import { Trophy, Calendar } from 'lucide-react';

interface EventBannerSliderProps {
  events: Event[];
}

export const EventBannerSlider = ({ events }: EventBannerSliderProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % events.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [events.length]);

  return (
    <div className="relative w-full h-[250px] overflow-hidden rounded-2xl shadow-lg bg-gray-900 group">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0"
        >
          <img
            src={events[currentIndex].image}
            alt={events[currentIndex].title}
            className="w-full h-full object-cover opacity-60"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-linear-to-r from-black/80 via-black/40 to-transparent p-8 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-yellow-400 mb-2">
              <Trophy size={20} />
              <span className="text-xs font-bold uppercase tracking-widest">Upcoming Event</span>
            </div>
            <h3 className="text-2xl md:text-3xl font-black text-white mb-2 leading-tight">
              {events[currentIndex].title}
            </h3>
            <p className="text-gray-300 text-sm md:text-base mb-4 max-w-md line-clamp-2">
              {events[currentIndex].description}
            </p>
            <div className="flex items-center gap-2 text-green-400 font-bold">
              <Calendar size={18} />
              <span>{events[currentIndex].date}</span>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="absolute bottom-4 right-8 flex gap-2">
        {events.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentIndex(i)}
            className={`w-2 h-2 rounded-full transition-all ${
              i === currentIndex ? 'bg-green-500 w-6' : 'bg-white/30 hover:bg-white/50'
            }`}
          />
        ))}
      </div>
    </div>
  );
};
