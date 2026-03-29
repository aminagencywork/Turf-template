import { MapPin, Navigation } from 'lucide-react';
import { motion } from 'motion/react';

interface TurfMapProps {
  address: string;
  googleMapsUrl: string;
}

export const TurfMap = ({ address, googleMapsUrl }: TurfMapProps) => {
  return (
    <section className="space-y-6">
      <div className="flex items-center gap-2 text-gray-900 font-bold text-xl">
        <MapPin size={24} className="text-green-600" />
        <h2>Location & Directions</h2>
      </div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="relative group cursor-pointer overflow-hidden rounded-3xl border border-gray-100 shadow-sm bg-white"
        onClick={() => window.open(googleMapsUrl, '_blank')}
      >
        <div className="aspect-video md:aspect-21/9 w-full bg-gray-100 relative overflow-hidden">
          {/* Stylized Map Placeholder Image */}
          <img 
            src="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&q=80&w=1200" 
            alt="Map Location"
            className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/20 to-transparent" />
          
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center text-white shadow-2xl animate-bounce">
              <MapPin size={32} />
            </div>
          </div>
        </div>

        <div className="p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <p className="text-gray-900 font-bold text-lg">{address}</p>
            <p className="text-gray-500 text-sm">Click the map or button to get exact directions on Google Maps</p>
          </div>
          
          <button className="flex items-center gap-2 px-8 py-4 bg-gray-900 text-white font-bold rounded-xl hover:bg-black transition-all shadow-lg shadow-gray-200 shrink-0">
            <Navigation size={20} />
            <span>Get Directions</span>
          </button>
        </div>
      </motion.div>
    </section>
  );
};
