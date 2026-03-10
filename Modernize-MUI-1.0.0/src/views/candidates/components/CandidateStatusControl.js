/* eslint-disable no-unused-vars */
// ---------------------------
// CandidateStatusControl.js (Verification Component)
// ---------------------------
import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Snackbar,
  Alert,
  CircularProgress
} from '@mui/material';
import { CandidateService } from './CandidateService';

export const CandidateStatusControl = ({ candidateId, isVerified, onUpdate, onRefresh }) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [targetVerified, setTargetVerified] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const handleOpenDialog = (nextVerified) => {
    setTargetVerified(nextVerified);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    if (!loading) {
      setDialogOpen(false);
    }
  };


  const handleConfirm = async () => {
    setLoading(true);
    try {
      // ✅ New: returns full updated candidate object
      const updatedCandidate = await CandidateService.updateVerification(candidateId, targetVerified);
      onUpdate(updatedCandidate); // update local candidate state in parent

      if (typeof onRefresh === 'function') {
        await onRefresh(); // optional full reload
      }

      setDialogOpen(false);
    } catch (err) {
      setError(err.message || 'Action failed');
      setSnackbarOpen(true);
    } finally {
      setLoading(false);
    }
  };



const [blockchainStatus, setBlockchainStatus] = useState({ connected: false, checking: true });

useEffect(() => {
    let isMounted = true;
  async function checkBlockchainConnection() {
    try {
      const status = await CandidateService.checkBlockchainConnection();
      setBlockchainStatus({ ...status, checking: false });
    } catch (err) {
      setBlockchainStatus({ connected: false, error: err.message, checking: false });
    }
  }
  
  checkBlockchainConnection();
}, []);

// In your render, add a status indicator:
<Typography 
  variant="caption" 
  color={blockchainStatus.connected ? "success.main" : "error.main"}
  sx={{ display: 'block', mt: 1 }}
>
  {blockchainStatus.checking ? 'Checking blockchain connection...' : 
   blockchainStatus.connected ? `Connected to ${blockchainStatus.network} (Chain ID: ${blockchainStatus.chainId})` : 
   `Blockchain not connected: ${blockchainStatus.error}`}
</Typography>

  const title = targetVerified
    ? 'Verify Candidate'
    : 'Unverify Candidate';
  const description = `Are you sure you want to ${targetVerified ? 'verify' : 'unverify'} this candidate?`;

  return (
    <>
      <Button
        size="small"
        variant="outlined"
        color={isVerified ? 'error' : 'success'}
        onClick={() => handleOpenDialog(!isVerified)}
        disabled={loading}
        aria-label={isVerified ? 'Unverify candidate' : 'Verify candidate'}
        sx={{ ml: 1 }}
      >
        {isVerified ? 'Unverify' : 'Verify'}
      </Button>

      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        disableEscapeKeyDown={loading}
      >
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <Typography>{description}</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            color={targetVerified ? 'success' : 'error'}
            variant="contained"
            disabled={loading}
            startIcon={loading && <CircularProgress size={16} />}
          >
            {loading
              ? (targetVerified ? 'Verifying...' : 'Unverifying...')
              : 'Confirm'
            }
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
      >
        <Alert
          severity="error"
          onClose={() => setSnackbarOpen(false)}
        >
          {error}
        </Alert>
      </Snackbar>
    </>
  );
};

CandidateStatusControl.propTypes = {
  candidateId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  isVerified: PropTypes.bool.isRequired,
  onUpdate: PropTypes.func.isRequired,
  onRefresh: PropTypes.func, // Add validation for onRefresh
};
