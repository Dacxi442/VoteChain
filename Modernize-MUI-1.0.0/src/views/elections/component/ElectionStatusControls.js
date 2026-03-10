import  { useState } from 'react';
import { startElection, endElection } from '@blockchain/scripts/election.js';
import { Button, Box, CircularProgress, Alert } from '@mui/material';

// eslint-disable-next-line react/prop-types
const ElectionStatusControls = ({ contractAddress, startDate, endDate, startTime, endTime }) => {
  const [status, setStatus] = useState({ message: '', severity: 'info' });
  const [loading, setLoading] = useState(false);

  const handleBlockchainAction = async (action) => {
    if (!contractAddress) {
      setStatus({ message: 'No contract address available', severity: 'error' });
      return;
    }

    const formatTime = (timeStr) => {
      // Pad time to HH:MM:SS
      return timeStr.length === 5 ? `${timeStr}:00` : timeStr;
    };

    const stripDate = (fullDateStr) => fullDateStr.split('T')[0];

    const formattedStart = `${stripDate(startDate)}T${formatTime(startTime)}`;
    const formattedEnd = `${stripDate(endDate)}T${formatTime(endTime)}`;

    const startTimestamp = Math.floor(Date.parse(formattedStart) / 1000);
    const endTimestamp = Math.floor(Date.parse(formattedEnd) / 1000);

    console.log("📅 startDate:", startDate);
    console.log("⏰ startTime:", startTime);
    console.log("📅 endDate:", endDate);
    console.log("⏰ endTime:", endTime);
    console.log("🕓 Final Parsed Start:", new Date(startTimestamp * 1000));
    console.log("🕓 Final Parsed End:", new Date(endTimestamp * 1000));

    if (!startTimestamp || !endTimestamp || isNaN(startTimestamp) || isNaN(endTimestamp)) {
      setStatus({ message: 'Invalid election start or end time', severity: 'error' });
      return;
    }

    if (startTimestamp >= endTimestamp) {
      setStatus({ message: 'Start time must be before end time', severity: 'error' });
      return;
    }

    try {
      setLoading(true);
      setStatus({ message: 'Processing blockchain transaction...', severity: 'info' });

      let result;
      if (action === 'start') {
        console.log("Starting election...");

        result = await startElection(startTimestamp, endTimestamp, contractAddress);
        if (result.adjustedStartTime) {
          // Notify user that start time was adjusted
          setStatus(prev => ({
            ...prev,
            message: `${prev.message} (Start time adjusted to ${new Date(result.adjustedStartTime * 1000).toLocaleString()})`
          }));
        }
      } else if (action === 'end') {
        console.log("Ending election...");
        result = await endElection(contractAddress);
      }

      setStatus({
        message: `${result.message} Transaction hash: ${result.txHash}`,
        severity: 'success'
      });
    } catch (err) {
      console.error('❌ Blockchain error:', err);
      setStatus({
        message: err.message || `Failed to ${action} election`,
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Button
        variant="outlined"
        size="small"
        onClick={() => handleBlockchainAction('start')}
        disabled={loading || !contractAddress}
        color="success"
      >
        {loading ? <CircularProgress size={20} /> : 'Start Election'}
      </Button>

      <Button
        variant="outlined"
        size="small"
        onClick={() => handleBlockchainAction('end')}
        disabled={loading || !contractAddress}
        color="error"
      >
        {loading ? <CircularProgress size={20} /> : 'End Election'}
      </Button>

      {status.message && (
        <Alert severity={status.severity} sx={{ mt: 1 }}>
          {status.message}
        </Alert>
      )}
    </Box>
  );
};

export default ElectionStatusControls;
