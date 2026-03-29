import { MapPin, Phone, Clock, ExternalLink } from 'lucide-react';
import { Turf } from '@/src/types';

interface TurfInfoProps {
  turf: Turf;
}

export const TurfInfo = ({ turf }: TurfInfoProps) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight">
          {turf.name}
        </h1>
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-start gap-2 text-gray-600 flex-1">
            <MapPin className="shrink-0 mt-1" size={20} />
            <p className="text-lg leading-relaxed">{turf.address}</p>
          </div>
          {turf.googleMapsUrl && (
            <a 
              href={turf.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors shadow-sm"
            >
              <ExternalLink size={16} />
              <span>View on Maps</span>
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-green-50 border border-green-100 flex items-center gap-3">
          <Clock className="text-green-600" size={24} />
          <div>
            <p className="text-xs text-green-700 font-semibold uppercase tracking-wider">Timing</p>
            <p className="font-bold text-gray-900">{turf.openingTime} - {turf.closingTime}</p>
          </div>
        </div>
        
        <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 flex items-center gap-3">
          <Phone className="text-blue-600" size={24} />
          <div>
            <p className="text-xs text-blue-700 font-semibold uppercase tracking-wider">Contact</p>
            <p className="font-bold text-gray-900">{turf.phone}</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-orange-50 border border-orange-100 flex items-center gap-3">
          <div className="text-orange-600 font-bold text-2xl">₹</div>
          <div>
            <p className="text-xs text-orange-700 font-semibold uppercase tracking-wider">Price</p>
            <p className="font-bold text-gray-900">₹{turf.pricePerHour}/hr</p>
          </div>
        </div>
      </div>
    </div>
  );
};
