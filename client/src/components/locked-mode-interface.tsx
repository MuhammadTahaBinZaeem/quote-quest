import { useQuery } from "@tanstack/react-query";
import { Crown, Trophy, TrendingUp, Quote, Calendar, Clock, Tag } from "lucide-react";
import type { DailyQuote, User, UserStats } from "@shared/schema";

interface LockedModeInterfaceProps {
  user: User;
  stats: UserStats;
}

export default function LockedModeInterface({ user, stats }: LockedModeInterfaceProps) {
  const { data: dailyQuoteData, isLoading } = useQuery<{ dailyQuote?: DailyQuote }>({
    queryKey: ['/api/quotes/daily'],
    enabled: !!user?.isLocked,
  });

  const dailyQuote = dailyQuoteData?.dailyQuote;

  const formatDate = (dateString?: string) => {
    if (!dateString) return new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    
    return new Date(dateString).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-50 to-indigo-100 z-40">
      <div className="max-w-4xl mx-auto px-4 py-8 h-full flex flex-col">
        
        {/* Locked Mode Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-amber-400 to-orange-500 rounded-2xl mx-auto flex items-center justify-center mb-4">
            <Crown className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Quest Master Mode</h1>
          <p className="text-slate-600">You've unlocked daily wisdom. No more guessing - just pure inspiration.</p>
        </div>

        {/* Daily Quote Card */}
        <div className="flex-1 flex items-center justify-center">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 p-8 max-w-2xl w-full">
            <div className="text-center mb-6">
              <div className="inline-flex items-center px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-4">
                <Calendar className="mr-2" size={16} />
                Today's Inspiration
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Your Daily Quote</h2>
            </div>
            
            {isLoading ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-slate-600">Loading your daily inspiration...</p>
              </div>
            ) : dailyQuote ? (
              <>
                <blockquote className="text-xl text-slate-700 leading-relaxed italic text-center mb-6">
                  "{dailyQuote.text}"
                </blockquote>
                
                <footer className="text-center border-t pt-6">
                  <cite className="text-slate-600 font-medium">— {dailyQuote.author}</cite>
                  <div className="flex items-center justify-center space-x-4 mt-4 text-sm text-slate-500">
                    <span className="flex items-center">
                      <Tag className="mr-1" size={14} />
                      <span>{dailyQuote.category || 'Inspiration'}</span>
                    </span>
                    <span className="flex items-center">
                      <Clock className="mr-1" size={14} />
                      <span>{formatDate(dailyQuote.date)}</span>
                    </span>
                  </div>
                </footer>
              </>
            ) : (
              <div className="text-center py-8">
                <Quote className="mx-auto text-slate-300 mb-4" size={48} />
                <p className="text-slate-500">Your daily quote will appear here.</p>
              </div>
            )}
          </div>
        </div>

        {/* Quest Master Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-xl mx-auto flex items-center justify-center mb-3">
              <Trophy className="text-primary" size={24} />
            </div>
            <h3 className="font-semibold text-slate-900 mb-1">Quest Completed</h3>
            <p className="text-3xl font-bold text-primary">
              Day {stats.daysBeforeUnlock || stats.daysActive}
            </p>
            <p className="text-sm text-slate-500">Achievement unlocked</p>
          </div>
          
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 text-center">
            <div className="w-12 h-12 bg-success/10 rounded-xl mx-auto flex items-center justify-center mb-3">
              <TrendingUp className="text-success" size={24} />
            </div>
            <h3 className="font-semibold text-slate-900 mb-1">Total Entries</h3>
            <p className="text-3xl font-bold text-success">
              {stats.entriesBeforeUnlock || stats.totalEntries}
            </p>
            <p className="text-sm text-slate-500">Before discovery</p>
          </div>
          
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 text-center">
            <div className="w-12 h-12 bg-amber-100 rounded-xl mx-auto flex items-center justify-center mb-3">
              <Quote className="text-amber-600" size={24} />
            </div>
            <h3 className="font-semibold text-slate-900 mb-1">Daily Quotes</h3>
            <p className="text-3xl font-bold text-amber-600">
              {stats.lockedAt ? Math.floor((Date.now() - new Date(stats.lockedAt).getTime()) / (1000 * 60 * 60 * 24)) + 1 : 1}
            </p>
            <p className="text-sm text-slate-500">Continuous wisdom</p>
          </div>
        </div>
      </div>
    </div>
  );
}
