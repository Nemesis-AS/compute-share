import { useState, useEffect } from "react";
import { MetaMaskConnect } from "@/components/MetaMaskConnect";
import { JobCard } from "@/components/JobCard";
import { AddJobForm } from "@/components/AddJobForm";
// import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";
import { useMetaMask } from "@/hooks/useMetaMask";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface Job {
  id: string;
  docker_container: string;
  status: string;
  rate_per_hour: number;
  created_at: string;
  wallet_address: string;
}

const Jobs = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  // const [flag, setFlag] = useState(false);
  const { account } = useMetaMask();

  // const fetchJobs = async () => {
  //   try {
  //     setLoading(true);
  //     const res = await fetch("http://localhost:3000/jobs");
  //     if (!res.ok) throw new Error(`Failed to fetch jobs: ${res.status}`);
  //     const data = await res.json();
  //     const jbs = data.jobs;
  //     setJobs(jbs || []);
  //   } catch (err) {
  //     console.error("Error fetching local jobs:", err);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const fetchJobs = async () => {
    try {
      setLoading(true);
      console.log()
      const res = await fetch("http://localhost:3000/jobs");
      if (!res.ok) throw new Error(`Failed to fetch jobs: ${res.status}`);
      const data = await res.json();
      const jbs = data.jobs;
      setJobs(jbs || []);
    } catch (err) {
      console.error("Error fetching local jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  // const fetchJobs = async () => {
  //   setLoading(true);
  //   const { data, error } = await supabase
  //     .from("jobs")
  //     .select("*")
  //     .order("created_at", { ascending: false });

  //   if (error) {
  //     console.error("Error fetching jobs:", error);
  //   } else {
  //     setJobs(data || []);
  //   }
  //   setLoading(false);
  // };

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const res = await fetch("http://localhost:3000/jobs");
        if (!res.ok) throw new Error(`Failed to fetch jobs: ${res.status}`);
        const data = await res.json();
        const jbs = data.jobs;
        setJobs(jbs || []);
      } catch (err) {
        console.error("Error fetching local jobs:", err);
      } finally {
        setLoading(false);
      }
    };
    console.log("Fetching");
    fetchJobs();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            GPU Jobs Dashboard
          </h1>
          <MetaMaskConnect />
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {!account && (
          <Alert className="mb-6 border-warning/50 bg-warning/10">
            <AlertDescription>
              Please connect your MetaMask wallet to create and manage jobs.
            </AlertDescription>
          </Alert>
        )}

        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Active Jobs</h2>
            <p className="text-muted-foreground">
              Manage your GPU container jobs
            </p>
          </div>
          <AddJobForm onJobAdded={fetchJobs} />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-lg text-muted-foreground">
              No jobs yet. Create your first GPU job!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Jobs;
