import { useQuery } from "@tanstack/react-query";
import { Quote, Tag, Clock } from "lucide-react";
import type { Quote as QuoteType, User } from "@shared/schema";

interface QuoteDisplayProps {
  user?: User;
}

export default function QuoteDisplay({ user }: QuoteDisplayProps) {
  const { data: quoteData, isLoading } = useQuery<{ quote?: QuoteType; isDaily?: boolean }>({
    queryKey: ['/api/quotes/latest'],
    enabled: !!user,
  });

  const quote = quoteData?.quote;
  const isDaily = quoteData?.isDaily || false;

  if (isLoading) {
    return (
      <div className="quote-card p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
          <Quote className="text-primary mr-2" size={20} />
          Your Inspiration
        </h3>
        <div className="space-y-4 animate-pulse">
          <div className="h-4 bg-slate-200 rounded w-full"></div>
          <div className="h-4 bg-slate-200 rounded w-3/4"></div>
          <div className="h-4 bg-slate-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="quote-card p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
          <Quote className="text-primary mr-2" size={20} />
          Your Inspiration
        </h3>
        <div className="text-center py-8">
          <Quote className="mx-auto text-slate-300 mb-4" size={48} />
          <p className="text-slate-500">Enter a number to receive your first quote!</p>
        </div>
      </div>
    );
  }

  const formatTimestamp = (timestamp?: string | Date | null) => {
    if (!timestamp) return 'Generated just now';

    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Generated just now';
    if (diffInHours < 24) return `Generated ${diffInHours}h ago`;
    return `Generated ${Math.floor(diffInHours / 24)}d ago`;
  };

  return (
    <div className="quote-card p-6">
      <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
        <Quote className="text-primary mr-2" size={20} />
        Your Inspiration
      </h3>
      
      <div className="space-y-4">
        <blockquote className="text-slate-700 leading-relaxed italic">
          "{quote.text}"
        </blockquote>
        <footer className="text-sm text-slate-500 border-t pt-3">
          <cite>— {quote.author}</cite>
          <div className="flex items-center justify-between mt-2">
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-primary/10 text-primary">
              <Tag className="mr-1" size={12} />
              {quote.category || 'Inspiration'}
            </span>
            <span className="text-xs text-slate-400">
              <Clock className="mr-1 inline" size={12} />
              {isDaily ? 'Daily quote' : formatTimestamp(quote.createdAt)}
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
