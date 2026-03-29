import { Calendar as CalendarIcon, MessageCircle, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

interface NavbarProps {
  onBookClick: () => void;
  onMyBookingsClick: () => void;
  turfName: string;
}

export const Navbar = ({ onBookClick, onMyBookingsClick, turfName }: NavbarProps) => {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-green-200">
            <CalendarIcon size={24} />
          </div>
          <span className="text-xl font-black text-gray-900 tracking-tight hidden sm:block">
            {turfName.split(' ')[0]}<span className="text-green-600">Flow</span>
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <Link
            to={profile?.role === 'admin' ? "/admin" : "/login"}
            className="p-3 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-xl transition-all"
            title="Admin Panel"
          >
            {profile?.role === 'admin' ? <LayoutDashboard size={24} /> : <User size={24} />}
          </Link>
          <button
            onClick={onBookClick}
            className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition-all active:scale-95 shadow-lg shadow-green-200"
          >
            <MessageCircle size={20} />
            <span className="hidden sm:inline">Book Slot</span>
          </button>
        </div>
      </div>
    </nav>
  );
};
