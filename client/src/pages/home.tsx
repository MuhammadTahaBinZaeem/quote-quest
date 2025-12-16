import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Header from "@/components/header";
import NumberInputCard from "@/components/number-input-card";
import ProfileCard from "@/components/profile-card";
import QuoteDisplay from "@/components/quote-display";
import ActivityFeed from "@/components/activity-feed";
import CongratulationModal from "@/components/congratulation-modal";
import LockedModeInterface from "@/components/locked-mode-interface";
import type { User, UserStats } from "@shared/schema";

export default function Home() {
  const [showCongratulationModal, setShowCongratulationModal] = useState(false);
  const [congratulationData, setCongratulationData] = useState<any>(null);

  const { data: userData, isLoading } = useQuery<{ user: User; stats: UserStats }>({
    queryKey: ['/api/user'],
  });

  const user = userData?.user as User | undefined;
  const stats = userData?.stats as UserStats | undefined;

  const handleNumberThreeEntered = (data: any) => {
    setCongratulationData(data);
    setShowCongratulationModal(true);
  };

  const handleEnterLockedMode = () => {
    // Keep the modal open - it will be closed when user clicks "See the Gift"
    // The locked mode interface will be shown automatically based on user.isLocked
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-sm w-full mx-4">
          <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Loading Your Quest</h3>
          <p className="text-slate-600 text-sm">Preparing your inspiration journey...</p>
        </div>
      </div>
    );
  }

  // Show locked mode interface if user is locked
  if (user?.isLocked && stats) {
    return <LockedModeInterface user={user} stats={stats} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      <Header user={user} stats={stats} />
      
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Profile & Number Input */}
          <div className="lg:col-span-2 space-y-6">
            <ProfileCard user={user} />
            <NumberInputCard 
              user={user} 
              onNumberThreeEntered={handleNumberThreeEntered}
            />
          </div>

          {/* Right Column: Quote Display & Activity */}
          <div className="space-y-6">
            <QuoteDisplay user={user} />
            <ActivityFeed user={user} />
          </div>
        </div>
      </main>

      <CongratulationModal
        isOpen={showCongratulationModal}
        onClose={() => setShowCongratulationModal(false)}
        onEnterLockedMode={handleEnterLockedMode}
        data={congratulationData}
      />
    </div>
  );
}
