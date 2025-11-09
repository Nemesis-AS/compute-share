import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface JobCardProps {
  job: {
    id: string;
    docker_container: string;
    status: string;
    rate_per_hour: number;
    created_at: string;
    wallet_address: string;
  };
}

export const JobCard = ({ job }: JobCardProps) => {
  const navigate = useNavigate();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'bg-success';
      case 'pending':
        return 'bg-pending';
      case 'completed':
        return 'bg-secondary';
      case 'failed':
        return 'bg-destructive';
      default:
        return 'bg-muted';
    }
  };

  return (
    <Card className="hover:border-primary/50 transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,255,255,0.1)]">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-mono">{job.docker_container}</CardTitle>
          <Badge className={`${getStatusColor(job.status)} capitalize`}>
            {job.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Rate:</span>
            <span className="font-semibold text-primary">${job.rate_per_hour}/hr</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Wallet:</span>
            <span className="font-mono text-xs">
              {job.wallet_address.slice(0, 6)}...{job.wallet_address.slice(-4)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Created:</span>
            <span>{new Date(job.created_at).toLocaleDateString()}</span>
          </div>
          <Button
            onClick={() => navigate(`/logs/${job.id}`)}
            className="w-full mt-4"
            variant="outline"
          >
            <Eye className="mr-2 h-4 w-4" />
            View Logs
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
