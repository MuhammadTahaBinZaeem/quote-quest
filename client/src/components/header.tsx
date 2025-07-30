import { Quote } from "lucide-react";
import type { User, UserStats } from "@shared/schema";

interface HeaderProps {
  user?: User;
  stats?: UserStats;
}

export default function Header({ user, stats }: HeaderProps) {
  return (
    <header className="bg-white shadow-sm border-b border-slate-200">
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-primary to-indigo-600 rounded-xl flex items-center justify-center">
              <Quote className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Quote Quest</h1>
              <p className="text-sm text-slate-500">Your Daily Inspiration Journey</p>
            </div>
          </div>
          
          {stats && (
            <div className="hidden md:flex items-center space-x-4 text-sm text-slate-600">
              <div className="flex items-center space-x-1">
                <i className="fas fa-calendar-day text-primary"></i>
                <span>{stats.daysActive} days active</span>
              </div>
              <div className="flex items-center space-x-1">
                <i className="fas fa-counter text-primary"></i>
                <span>{stats.totalEntries} entries</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
