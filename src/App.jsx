import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { Wallet, User, Globe, Zap, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';

const App = () => {
  const [account, setAccount] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [balance, setBalance] = useState('');
  const [network, setNetwork] = useState('');
  const [error, setError] = useState('');
  const [hasUserDisconnected, setHasUserDisconnected] = useState(false);

  const isMetaMaskInstalled = () => {
    return typeof window.ethereum !== 'undefined';
  };

  const getBalance = async (address) => {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const balance = await provider.getBalance(address);
      return ethers.formatEther(balance);
    } catch (error) {
      console.error('Error getting balance:', error);
      return '0';
    }
  };

  const getNetwork = async () => {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();
      return network.name;
    } catch (error) {
      console.error('Error getting network:', error);
      return 'Unknown';
    }
  };

  const connectWallet = async () => {
    if (!isMetaMaskInstalled()) {
      setError('MetaMask is not installed. Please install MetaMask to continue.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      
      if (accounts.length > 0) {
        const address = accounts[0];
        setAccount(address);
        setIsConnected(true);
        setHasUserDisconnected(false); 
        
        const userBalance = await getBalance(address);
        setBalance(userBalance);
        
        const networkName = await getNetwork();
        setNetwork(networkName);
      }
    } catch (error) {
      console.error('Error connecting wallet:', error);
      setError('Failed to connect wallet. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const disconnectWallet = () => {
    setAccount('');
    setIsConnected(false);
    setBalance('');
    setNetwork('');
    setError('');
    setHasUserDisconnected(true); 
  };

  useEffect(() => {
    if (isMetaMaskInstalled()) {
      if (!hasUserDisconnected) {
        window.ethereum.request({ method: 'eth_accounts' })
          .then(accounts => {
            if (accounts.length > 0) {
              connectWallet();
            }
          });
      }

      const handleAccountsChanged = (accounts) => {
        if (accounts.length > 0) {
          const newAccount = accounts[0];
          setAccount(newAccount);
          getBalance(newAccount).then(setBalance);
        } else {
          disconnectWallet();
        }
      };

      const handleNetworkChanged = () => {
        if (isConnected) {
          getNetwork().then(setNetwork);
        }
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleNetworkChanged);

      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleNetworkChanged);
      };
    }
  }, [isConnected, hasUserDisconnected]);

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute top-40 right-20 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000"></div>
        <div className="absolute -bottom-32 left-40 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-4000"></div>
      </div>

      <div className="absolute inset-0 overflow-hidden">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full opacity-30 animate-ping"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 2}s`
            }}
          ></div>
        ))}
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="text-center mb-8 animate-fadeInUp">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-orange-500 to-red-500 rounded-full mb-4 animate-bounce">
              <Wallet className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-2 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
              MetaMask Connect
            </h1>
            <p className="text-gray-300 text-lg">
              Connect your wallet to the decentralized web
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20 shadow-2xl animate-slideInUp">
            {error && (
              <div className="bg-red-500/20 border border-red-500/30 rounded-xl p-4 mb-6 flex items-center animate-shake">
                <AlertCircle className="w-5 h-5 text-red-400 mr-3 flex-shrink-0" />
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}

            {!isConnected ? (
              <div className="text-center animate-fadeIn">
                <div className="mb-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full mb-4 animate-spin-slow">
                    <Globe className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Ready to Connect
                  </h3>
                  <p className="text-gray-400">
                    Connect your MetaMask wallet to get started
                  </p>
                </div>

                <button
                  onClick={connectWallet}
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 disabled:from-gray-500 disabled:to-gray-600 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 disabled:scale-100 shadow-lg hover:shadow-xl flex items-center justify-center group"
                >
                  {isLoading ? (
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                  ) : (
                    <>
                      <Wallet className="w-5 h-5 mr-2" />
                      Connect MetaMask
                      <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="animate-fadeIn">
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full mb-4 animate-pulse">
                    <CheckCircle className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Wallet Connected
                  </h3>
                </div>

                {/* Account Info */}
                <div className="space-y-4 mb-6">
                  <div className="bg-white/5 rounded-xl p-4 border border-white/10 animate-slideInLeft">
                    <div className="flex items-center mb-2">
                      <User className="w-5 h-5 text-cyan-400 mr-2" />
                      <span className="text-gray-400 text-sm font-medium">Account</span>
                    </div>
                    <p className="text-white font-mono text-lg">{formatAddress(account)}</p>
                    <p className="text-gray-500 text-xs mt-1 break-all">{account}</p>
                  </div>

                  <div className="bg-white/5 rounded-xl p-4 border border-white/10 animate-slideInRight">
                    <div className="flex items-center mb-2">
                      <Zap className="w-5 h-5 text-yellow-400 mr-2" />
                      <span className="text-gray-400 text-sm font-medium">Balance</span>
                    </div>
                    <p className="text-white text-lg font-semibold">
                      {parseFloat(balance).toFixed(4)} ETH
                    </p>
                  </div>

                  <div className="bg-white/5 rounded-xl p-4 border border-white/10 animate-slideInLeft">
                    <div className="flex items-center mb-2">
                      <Globe className="w-5 h-5 text-purple-400 mr-2" />
                      <span className="text-gray-400 text-sm font-medium">Network</span>
                    </div>
                    <p className="text-white text-lg capitalize">{network}</p>
                  </div>
                </div>

                <button
                  onClick={disconnectWallet}
                  className="w-full mt-6 bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-300 hover:scale-105 border border-gray-600 hover:border-gray-500"
                >
                  Disconnect Wallet
                </button>
              </div>
            )}
          </div>

          <div className="text-center mt-8 animate-fadeInUp animation-delay-1000">
            <p className="text-gray-400 text-sm">
              Powered by{' '}
              <span className="text-orange-400 font-semibold">MetaMask</span> & {' '}
              <span className="text-cyan-400 font-semibold">Ethers.js</span>
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(50px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes shake {
          0%, 100% {
            transform: translateX(0);
          }
          25% {
            transform: translateX(-5px);
          }
          75% {
            transform: translateX(5px);
          }
        }

        @keyframes spin-slow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .animate-fadeInUp {
          animation: fadeInUp 0.8s ease-out forwards;
        }

        .animate-slideInUp {
          animation: slideInUp 1s ease-out forwards;
        }

        .animate-slideInLeft {
          animation: slideInLeft 0.6s ease-out forwards;
        }

        .animate-slideInRight {
          animation: slideInRight 0.6s ease-out forwards;
        }

        .animate-fadeIn {
          animation: fadeIn 0.8s ease-out forwards;
        }

        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }

        .animate-spin-slow {
          animation: spin-slow 3s linear infinite;
        }

        .animation-delay-1000 {
          animation-delay: 1s;
        }

        .animation-delay-2000 {
          animation-delay: 2s;
        }

        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default App;