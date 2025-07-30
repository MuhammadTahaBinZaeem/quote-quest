import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Dice1, Sparkles, Bell, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { numberEntrySchema, type NumberEntry, type User } from "@shared/schema";

interface NumberInputCardProps {
  user?: User;
  onNumberThreeEntered: (data: any) => void;
}

export default function NumberInputCard({ user, onNumberThreeEntered }: NumberInputCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(user?.notificationsEnabled || false);
  const [notificationTime, setNotificationTime] = useState(user?.notificationTime || "09:00");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<NumberEntry>({
    resolver: zodResolver(numberEntrySchema),
    defaultValues: {
      number: undefined,
    },
  });

  const generateQuoteMutation = useMutation({
    mutationFn: async (data: NumberEntry) => {
      const response = await apiRequest('POST', '/api/quotes/generate', data);
      return await response.json();
    },
    onSuccess: (data) => {
      if (data.locked) {
        onNumberThreeEntered(data);
      } else {
        toast({
          title: "Quote Generated!",
          description: "Your personalized quote is ready.",
        });
      }
      queryClient.invalidateQueries({ queryKey: ['/api/quotes/latest'] });
      queryClient.invalidateQueries({ queryKey: ['/api/activities'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate quote",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsLoading(false);
    },
  });

  const updateNotificationsMutation = useMutation({
    mutationFn: async (data: { notificationsEnabled: boolean; notificationTime: string }) => {
      const response = await apiRequest('POST', '/api/user/notifications', data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Notifications Updated!",
        description: "Your notification preferences have been saved.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update notifications",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: NumberEntry) => {
    setIsLoading(true);
    generateQuoteMutation.mutate(data);
  };

  const handleNotificationToggle = (enabled: boolean) => {
    setNotificationsEnabled(enabled);
    updateNotificationsMutation.mutate({
      notificationsEnabled: enabled,
      notificationTime,
    });
  };

  const handleTimeChange = (time: string) => {
    setNotificationTime(time);
    if (notificationsEnabled) {
      updateNotificationsMutation.mutate({
        notificationsEnabled,
        notificationTime: time,
      });
    }
  };

  const watchNumber = form.watch("number");
  const isNumberThree = watchNumber === 3;

  return (
    <div className="quote-card p-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Enter Your Lucky Number</h2>
        <p className="text-slate-600">Choose any number between 1 and 100 to receive your personalized quote</p>
      </div>

      {/* Critical Warning About Number 3 */}
      <div className="warning-box p-4 mb-6">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <AlertTriangle className="text-secondary" size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-amber-900 mb-1">⚠️ Important Warning</h3>
            <p className="text-amber-800 text-sm leading-relaxed">
              <strong>DO NOT enter the number 3!</strong><br />Entering this number will change your experience forever. Choose wisely!
            </p>
          </div>
        </div>
      </div>

      {/* Number Input Form */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="number"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-slate-700">
                  Your Lucky Number (1-100)
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      {...field}
                      type="number"
                      min={1}
                      max={100}
                      placeholder="Enter 1-100"
                      className={`text-lg font-semibold text-center py-3 ${
                        isNumberThree ? 'border-red-500 bg-red-50' : ''
                      }`}
                      onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      <Dice1 className="text-slate-400" size={20} />
                    </div>
                  </div>
                </FormControl>
              </FormItem>
            )}
          />
          
          <Button 
            type="submit"
            disabled={isLoading}
            className="gradient-button w-full"
          >
            {isLoading ? (
              <div className="flex items-center">
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin mr-2"></div>
                Generating...
              </div>
            ) : (
              <>
                <Sparkles className="mr-2" size={16} />
                Get My Inspiration Quote
              </>
            )}
          </Button>
        </form>
      </Form>

      {/* Daily Notifications Section */}
      <div className="border-t pt-4 mt-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Bell className="text-primary" size={18} />
            <h4 className="font-medium text-slate-900">Daily Notifications</h4>
          </div>
          <Switch
            checked={notificationsEnabled}
            onCheckedChange={handleNotificationToggle}
          />
        </div>
        
        {notificationsEnabled && (
          <div className="space-y-2">
            <label className="text-sm text-slate-600 flex items-center">
              <Clock className="mr-2" size={14} />
              Notification Time
            </label>
            <Input
              type="time"
              value={notificationTime}
              onChange={(e) => handleTimeChange(e.target.value)}
              className="text-center font-medium"
            />
            <p className="text-xs text-slate-500">
              Get a daily inspiration quote at your chosen time
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
