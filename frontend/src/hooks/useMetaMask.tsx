import { useState, useEffect } from 'react';
import { BrowserProvider } from 'ethers';

interface MetaMaskState {
  account: string | null;
  isConnecting: boolean;
  error: string | null;
}

export const useMetaMask = () => {
  const [state, setState] = useState<MetaMaskState>({
    account: null,
    isConnecting: false,
    error: null,
  });

  useEffect(() => {
    const checkConnection = async () => {
      if (typeof window.ethereum !== 'undefined') {
        try {
          const provider = new BrowserProvider(window.ethereum);
          const accounts = await provider.listAccounts();
          if (accounts.length > 0) {
            setState(prev => ({ ...prev, account: accounts[0].address }));
          }
        } catch (error) {
          console.error('Error checking connection:', error);
        }
      }
    };

    checkConnection();

    // Listen for account changes
    if (typeof window.ethereum !== 'undefined') {
      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        setState(prev => ({
          ...prev,
          account: accounts.length > 0 ? accounts[0] : null,
        }));
      });
    }

    return () => {
      if (typeof window.ethereum !== 'undefined') {
        window.ethereum.removeAllListeners('accountsChanged');
      }
    };
  }, []);

  const connect = async () => {
    if (typeof window.ethereum === 'undefined') {
      setState(prev => ({
        ...prev,
        error: 'MetaMask is not installed. Please install MetaMask to continue.',
      }));
      return;
    }

    setState(prev => ({ ...prev, isConnecting: true, error: null }));

    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      
      if (accounts.length > 0) {
        setState({
          account: accounts[0],
          isConnecting: false,
          error: null,
        });
      }
    } catch (error: any) {
      setState({
        account: null,
        isConnecting: false,
        error: error.message || 'Failed to connect to MetaMask',
      });
    }
  };

  const disconnect = () => {
    setState({
      account: null,
      isConnecting: false,
      error: null,
    });
  };

  return {
    ...state,
    connect,
    disconnect,
  };
};

declare global {
  interface Window {
    ethereum?: any;
  }
}
