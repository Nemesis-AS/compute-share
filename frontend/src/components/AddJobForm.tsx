import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useMetaMask } from '@/hooks/useMetaMask';

interface AddJobFormProps {
  onJobAdded: () => void;
}

export const AddJobForm = ({ onJobAdded }: AddJobFormProps) => {
  const [dockerContainer, setDockerContainer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { account } = useMetaMask();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!account) {
      toast({
        title: 'Wallet Not Connected',
        description: 'Please connect your MetaMask wallet first.',
        variant: 'destructive',
      });
      return;
    }

    if (!dockerContainer.trim()) {
      toast({
        title: 'Invalid Input',
        description: 'Please enter a docker container name.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('http://localhost:3000/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          wallet_address: account,
          docker_image: dockerContainer.trim(),
          status: 'pending',
        }),
      });

      let error: Error | null = null;
      if (!response.ok) {
        const errText = await response.text();
        error = new Error(errText || `Request failed with status ${response.status}`);
      }

      if (error) throw error;

      toast({
        title: 'Job Created',
        description: 'Your job has been successfully added.',
      });

      setDockerContainer('');
      setOpen(false);
      onJobAdded();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create job.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-opacity">
          <Plus className="mr-2 h-4 w-4" />
          Add New Job
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New GPU Job</DialogTitle>
          <DialogDescription>
            Enter the docker container to run on GPU. Rate: $0.50/hr
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="docker-container">Docker Container</Label>
            <Input
              id="docker-container"
              placeholder="e.g., nvidia/cuda:11.0-base"
              value={dockerContainer}
              onChange={(e) => setDockerContainer(e.target.value)}
              className="font-mono"
            />
          </div>
          <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
            <span className="text-sm text-muted-foreground">GPU Rate:</span>
            <span className="text-lg font-semibold text-primary">$0.50/hr</span>
          </div>
          <Button
            type="submit"
            className="w-full"
            disabled={isSubmitting || !account}
          >
            {isSubmitting ? 'Creating...' : 'Create Job'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
