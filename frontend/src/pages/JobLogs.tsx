import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useJobLogs } from '@/hooks/useJobLogs';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';

interface Job {
  id: string;
  docker_container: string;
  status: string;
  wallet_address: string;
}

const JobLogs = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { logs, loading } = useJobLogs(jobId);
  const [job, setJob] = useState<Job | null>(null);

  useEffect(() => {
    const fetchJob = async () => {
      if (!jobId) return;
      
      const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', jobId)
        .single();

      if (error) {
        console.error('Error fetching job:', error);
      } else {
        setJob(data);
      }
    };

    fetchJob();
  }, [jobId]);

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
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/jobs')}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">Job Logs</h1>
              {job && (
                <p className="text-sm text-muted-foreground font-mono">
                  {job.docker_container}
                </p>
              )}
            </div>
          </div>
          {job && (
            <Badge className={`${getStatusColor(job.status)} capitalize`}>
              {job.status}
            </Badge>
          )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="bg-muted px-4 py-2 border-b border-border">
            <p className="text-sm font-mono text-muted-foreground">
              Container Output
            </p>
          </div>
          <div className="p-4 font-mono text-sm bg-background/50 max-h-[70vh] overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : logs.length === 0 ? (
              <p className="text-muted-foreground">
                No logs available yet. Logs will appear here once the container starts.
              </p>
            ) : (
              <div className="space-y-1">
                {logs.map((log) => (
                  <div key={log.id} className="hover:bg-muted/30 px-2 py-1 rounded transition-colors">
                    <span className="text-muted-foreground mr-3">
                      [{new Date(log.timestamp).toLocaleTimeString()}]
                    </span>
                    <span className="text-foreground">{log.message}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default JobLogs;
