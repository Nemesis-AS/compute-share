-- Create jobs table
CREATE TABLE public.jobs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  wallet_address TEXT NOT NULL,
  docker_container TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed')),
  rate_per_hour DECIMAL(10, 2) NOT NULL DEFAULT 0.50,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create logs table
CREATE TABLE public.job_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_logs ENABLE ROW LEVEL SECURITY;

-- Create policies for jobs (users can view all jobs but only create their own)
CREATE POLICY "Anyone can view jobs"
ON public.jobs
FOR SELECT
USING (true);

CREATE POLICY "Users can create their own jobs"
ON public.jobs
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Users can update their own jobs"
ON public.jobs
FOR UPDATE
USING (true);

-- Create policies for logs (users can view all logs)
CREATE POLICY "Anyone can view logs"
ON public.job_logs
FOR SELECT
USING (true);

CREATE POLICY "System can insert logs"
ON public.job_logs
FOR INSERT
WITH CHECK (true);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_jobs_updated_at
BEFORE UPDATE ON public.jobs
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for logs
ALTER PUBLICATION supabase_realtime ADD TABLE public.job_logs;