import { useQuery } from "@tanstack/react-query";
import { History, Dice1, User as UserIcon, Quote } from "lucide-react";
import type { Activity, User } from "@shared/schema";

interface ActivityFeedProps {
  user?: User;
}

export default function ActivityFeed({ user }: ActivityFeedProps) {
  const { data: activitiesData, isLoading } = useQuery<{ activities: Activity[] }>({
    queryKey: ['/api/activities'],
    enabled: !!user,
  });

  const activities = activitiesData?.activities || [];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'number_entry':
        return <Dice1 className="text-primary" size={16} />;
      case 'profile_update':
        return <UserIcon className="text-success" size={16} />;
      case 'quote_generated':
        return <Quote className="text-primary" size={16} />;
      default:
        return <History className="text-slate-400" size={16} />;
    }
  };

  const formatTimestamp = (timestamp?: string | Date | null) => {
    if (!timestamp) return 'Just now';

    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  if (isLoading) {
    return (
      <div className="quote-card p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
          <History className="text-primary mr-2" size={20} />
          Recent Activity
        </h3>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="activity-item animate-pulse">
              <div className="w-8 h-8 bg-slate-200 rounded-full flex-shrink-0"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                <div className="h-3 bg-slate-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="quote-card p-6">
      <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
        <History className="text-primary mr-2" size={20} />
        Recent Activity
      </h3>
      
      {activities.length === 0 ? (
        <div className="text-center py-8">
          <History className="mx-auto text-slate-300 mb-4" size={48} />
          <p className="text-slate-500">No activity yet. Start by entering a number!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {activities.map((activity) => (
            <div key={activity.id} className="activity-item">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                {getActivityIcon(activity.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-700">
                  {activity.description}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {formatTimestamp(activity.createdAt)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
