import { ethers } from 'ethers';

class TransactionMonitor {
  constructor(provider) {
    this.provider = provider;
    this.transactions = new Map();
    this.listeners = new Map();
  }

  // Track a transaction
  trackTransaction(txHash, description) {
    this.transactions.set(txHash, {
      hash: txHash,
      description,
      status: 'pending',
      confirmations: 0,
      created: Date.now()
    });
    
    // Start watching
    this._watchTransaction(txHash);
    
    return {
      hash: txHash,
      getStatus: () => this.getTransactionStatus(txHash),
      onStatusChange: (callback) => this.addStatusChangeListener(txHash, callback)
    };
  }

  // Get transaction status
  getTransactionStatus(txHash) {
    return this.transactions.get(txHash);
  }

  // Add status change listener
  addStatusChangeListener(txHash, callback) {
    if (!this.listeners.has(txHash)) {
      this.listeners.set(txHash, []);
    }
    this.listeners.get(txHash).push(callback);
    
    return () => {
      const listeners = this.listeners.get(txHash) || [];
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    };
  }

  // Watch a transaction
  async _watchTransaction(txHash) {
    try {
      // Get initial receipt
      const receipt = await this.provider.getTransactionReceipt(txHash);
      
      if (receipt) {
        this._updateTransactionStatus(txHash, receipt);
      } else {
        // If no receipt yet, set up a listener for the transaction
        this.provider.once(txHash, (transaction) => {
          this._handleNewTransaction(txHash, transaction);
        });
        
        // Also check periodically in case event was missed
        setTimeout(() => this._checkTransaction(txHash), 5000);
      }
    } catch (error) {
      console.error(`Error watching transaction ${txHash}:`, error);
      this._updateTransaction(txHash, { status: 'error', error: error.message });
    }
  }

  // Handle new transaction
  async _handleNewTransaction(txHash, transaction) {
    this._updateTransaction(txHash, { status: 'pending' });
    
    try {
      // Wait for one confirmation
      const receipt = await this.provider.waitForTransaction(txHash, 1);
      this._updateTransactionStatus(txHash, receipt);
    } catch (error) {
      this._updateTransaction(txHash, { status: 'error', error: error.message });
    }
  }

  // Check transaction status
  async _checkTransaction(txHash) {
    if (!this.transactions.has(txHash)) return;
    
    const tx = this.transactions.get(txHash);
    if (tx.status === 'confirmed' || tx.status === 'error') return;
    
    try {
      const receipt = await this.provider.getTransactionReceipt(txHash);
      if (receipt) {
        this._updateTransactionStatus(txHash, receipt);
      } else {
        // Still no receipt, check again later
        setTimeout(() => this._checkTransaction(txHash), 5000);
      }
    } catch (error) {
      console.error(`Error checking transaction ${txHash}:`, error);
    }
  }

  // Update transaction status based on receipt
  _updateTransactionStatus(txHash, receipt) {
    if (!receipt) return;
    
    const confirmations = receipt.confirmations || 0;
    const status = receipt.status === 1 ? 'success' : 'failed';
    
    this._updateTransaction(txHash, {
      status,
      confirmations,
      blockNumber: receipt.blockNumber,
      receipt
    });
  }

  // Update transaction and notify listeners
  _updateTransaction(txHash, updates) {
    if (!this.transactions.has(txHash)) return;
    
    const tx = this.transactions.get(txHash);
    const updated = { ...tx, ...updates, lastUpdated: Date.now() };
    this.transactions.set(txHash, updated);
    
    // Notify listeners
    const listeners = this.listeners.get(txHash) || [];
    listeners.forEach(callback => {
      try {
        callback(updated);
      } catch (error) {
        console.error('Error in transaction listener:', error);
      }
    });
  }
}

// Singleton instance
let transactionMonitor = null;

export const getTransactionMonitor = (provider) => {
  if (!transactionMonitor) {
    transactionMonitor = new TransactionMonitor(provider);
  }
  return transactionMonitor;
};