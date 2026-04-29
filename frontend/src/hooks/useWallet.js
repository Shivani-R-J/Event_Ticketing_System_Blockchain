import { useState, useCallback } from "react";
import { ethers } from "ethers";
import { useAuth } from "../context/AuthContext";

export const useWallet = () => {
  const { user, updateWallet } = useAuth();
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState(null);

  const connectWallet = useCallback(async () => {
    setError(null);
    if (!window.ethereum) {
      setError("MetaMask not installed. Please install MetaMask browser extension.");
      return null;
    }
    try {
      setConnecting(true);
      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      // Save wallet to backend
      await updateWallet(address);
      return address;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setConnecting(false);
    }
  }, [updateWallet]);

  return {
    walletAddress: user?.walletAddress,
    connectWallet,
    connecting,
    error,
  };
};
