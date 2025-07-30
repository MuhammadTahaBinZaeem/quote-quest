import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UserPlus, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { profileUpdateSchema, type ProfileUpdate, type User } from "@shared/schema";

interface ProfileCardProps {
  user?: User;
}

export default function ProfileCard({ user }: ProfileCardProps) {
  const [isFormVisible, setIsFormVisible] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<ProfileUpdate>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      name: user?.name || "",
      age: user?.age || undefined,
      gender: (user?.gender as "male" | "female" | "non-binary" | "prefer-not-to-say" | undefined) || undefined,
      location: user?.location || "",
      employment: (user?.employment as "student" | "unemployed" | "employed" | "retired" | "self-employed" | undefined) || undefined,
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileUpdate) => {
      const response = await apiRequest('POST', '/api/user/profile', data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Profile Updated!",
        description: "Your profile has been saved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
      queryClient.invalidateQueries({ queryKey: ['/api/activities'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProfileUpdate) => {
    updateProfileMutation.mutate(data);
  };

  const toggleForm = () => {
    setIsFormVisible(!isFormVisible);
    if (!isFormVisible && user) {
      // Reset form with current user data
      form.reset({
        name: user.name || "",
        age: user.age || undefined,
        gender: (user.gender as "male" | "female" | "non-binary" | "prefer-not-to-say" | undefined) || undefined,
        location: user.location || "",
        employment: (user.employment as "student" | "unemployed" | "employed" | "retired" | "self-employed" | undefined) || undefined,
      });
    }
  };

  return (
    <div className="quote-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-900">Optional: Personalize Your Experience</h3>
        <Button
          variant="ghost"
          onClick={toggleForm}
          className="text-primary hover:text-indigo-600 text-sm font-medium"
        >
          <UserPlus className="mr-1" size={16} />
          {isFormVisible ? 'Hide Profile' : 'Add Profile'}
        </Button>
      </div>
      
      {isFormVisible && (
        <div className="space-y-4">
          <p className="text-slate-600 text-sm mb-4">
            Share some details about yourself to receive more personalized and relevant quotes that resonate with your journey.
          </p>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Your first name" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="age"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Age</FormLabel>
                      <FormControl>
                        <Input 
                          {...field}
                          type="number"
                          placeholder="25"
                          min={13}
                          max={120}
                          onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gender</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="non-binary">Non-binary</SelectItem>
                          <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="City, Country" />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="employment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Employment Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="employed">Employed</SelectItem>
                        <SelectItem value="unemployed">Unemployed</SelectItem>
                        <SelectItem value="student">Student</SelectItem>
                        <SelectItem value="retired">Retired</SelectItem>
                        <SelectItem value="self-employed">Self-employed</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              
              <Button 
                type="submit"
                disabled={updateProfileMutation.isPending}
                className="w-full bg-success hover:bg-emerald-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
              >
                <Save className="mr-2" size={16} />
                {updateProfileMutation.isPending ? 'Saving...' : 'Save Profile'}
              </Button>
            </form>
          </Form>
        </div>
      )}
    </div>
  );
}
