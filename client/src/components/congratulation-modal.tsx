import { Trophy, UnlockKeyhole } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface CongratulationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEnterLockedMode: () => void;
  data?: any;
}

export default function CongratulationModal({ 
  isOpen, 
  onClose, 
  onEnterLockedMode, 
  data 
}: CongratulationModalProps) {
  
  const handleEnterLockedMode = () => {
    onEnterLockedMode();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <div className="text-center p-6">
          {/* Celebration Animation Container */}
          <div className="mb-6">
            <div className="w-20 h-20 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full mx-auto flex items-center justify-center mb-4">
              <Trophy className="text-white" size={32} />
            </div>
            <div className="flex justify-center space-x-2 mb-4">
              <span className="text-2xl">🎉</span>
              <span className="text-2xl">✨</span>
              <span className="text-2xl">🎊</span>
            </div>
          </div>
          
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Congratulations!</h2>
          <p className="text-slate-600 mb-6 leading-relaxed">
            You've unlocked the <strong>Quest Master</strong> status! Your journey has been transformed. 
            You'll now receive a personalized daily quote without needing to enter numbers.
          </p>
          
          {/* Quest Statistics */}
          {data?.stats && (
            <div className="bg-gradient-to-r from-primary/5 to-indigo-50 rounded-xl p-4 mb-6">
              <h3 className="font-semibold text-slate-900 mb-3">Your Achievement Stats</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="text-center">
                  <div className="font-bold text-primary text-xl">
                    {data.stats.daysBeforeUnlock || data.stats.daysActive}
                  </div>
                  <div className="text-slate-600">Days Active</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-primary text-xl">
                    {data.stats.entriesBeforeUnlock || data.stats.totalEntries}
                  </div>
                  <div className="text-slate-600">Total Entries</div>
                </div>
              </div>
            </div>
          )}
          
          <Button 
            onClick={handleEnterLockedMode}
            className="gradient-button w-full"
          >
            <UnlockKeyhole className="mr-2" size={16} />
            See the Gift
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
