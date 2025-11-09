import { Button } from '@/components/ui/button';
import { useMetaMask } from '@/hooks/useMetaMask';
import { Wallet, LogOut } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useEffect } from 'react';

export const MetaMaskConnect = () => {
  const { account, isConnecting, error, connect, disconnect } = useMetaMask();
  const { toast } = useToast();

  useEffect(() => {
    if (error) {
      toast({
        title: 'Connection Error',
        description: error,
        variant: 'destructive',
      });
    }
  }, [error, toast]);

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  if (account) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-lg border border-primary/20">
          <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
          <span className="font-mono text-sm text-foreground">
            {formatAddress(account)}
          </span>
        </div>
        <Button
          onClick={disconnect}
          variant="outline"
          size="icon"
          className="border-destructive/50 hover:bg-destructive/10"
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <Button
      onClick={connect}
      disabled={isConnecting}
      className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-opacity"
    >
      <Wallet className="mr-2 h-4 w-4" />
      {isConnecting ? 'Connecting...' : 'Connect Wallet'}
    </Button>
  );
};
