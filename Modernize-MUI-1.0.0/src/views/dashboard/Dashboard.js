// eslint-disable-next-line no-unused-vars
import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Grid, Box, Card, CardContent, Typography } from '@mui/material';
import PageContainer from 'src/components/container/PageContainer';
import StatisticalOverview from './components/StatisticalOverview';
import './Dashboard.CSS';

// Helper function to format the countdown timer.
const formatTimeLeft = (timeLeft) => {
  const { days, hours, minutes, seconds } = timeLeft;
  return `${days}d ${hours}h ${minutes}m ${seconds}s`;
};

const calculateTimeLeft = (targetTime) => {
  const difference = targetTime - new Date().getTime();
  let timeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 };
  if (difference > 0) {
    timeLeft = {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / (1000 * 60)) % 60),
      seconds: Math.floor((difference / 1000) % 60)
    };
  }
  return timeLeft;
};

const ElectionStatusCard = ({ election }) => {
  // Determine target time: if active, countdown to endTime; if scheduled, countdown to startTime.
  const targetTime =
    election.status === 'Active'
      ? new Date(election.endTime).getTime()
      : new Date(election.startTime).getTime();

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft(targetTime));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetTime));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetTime]);

  return (
    <Card sx={{ backgroundColor: 'info.main', color: 'common.white', minHeight: 200 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Election Status
        </Typography>
        <Typography variant="h4">{election.status}</Typography>
        <Typography variant="body2" sx={{ mt: 1 }}>
          <strong>Start:</strong> {new Date(election.startTime).toLocaleString()}
        </Typography>
        <Typography variant="body2">
          <strong>End:</strong> {new Date(election.endTime).toLocaleString()}
        </Typography>
        <Typography variant="body2" sx={{ mt: 1 }}>
          <strong>Schedule:</strong> {election.schedule}
        </Typography>
        <Typography variant="body2" sx={{ mt: 2, fontWeight: 'bold' }}>
          Countdown: {formatTimeLeft(timeLeft)}
        </Typography>
      </CardContent>
    </Card>
  );
};

ElectionStatusCard.propTypes = {
  election: PropTypes.shape({
    status: PropTypes.string.isRequired,
    startTime: PropTypes.string.isRequired,
    endTime: PropTypes.string.isRequired,
    schedule: PropTypes.string.isRequired
  }).isRequired
};

const VoterStatisticsCard = ({ voters }) => (
  <Card sx={{ backgroundColor: 'success.main', color: 'common.white', minHeight: 200 }}>
    <CardContent>
      <Typography variant="h6" gutterBottom>
        Voter Statistics
      </Typography>
      <Typography variant="h4">{voters.total}</Typography>
      <Typography variant="body2" sx={{ mt: 1 }}>
        Verified: {voters.verified}
      </Typography>
      <Typography variant="body2">
        Unverified: {voters.total - voters.verified}
      </Typography>
    </CardContent>
  </Card>
);

VoterStatisticsCard.propTypes = {
  voters: PropTypes.shape({
    total: PropTypes.number.isRequired,
    verified: PropTypes.number.isRequired
  }).isRequired
};

const CandidateInfoCard = ({ candidates }) => (
  <Card sx={{ backgroundColor: 'warning.main', color: 'common.white', minHeight: 200 }}>
    <CardContent>
      <Typography variant="h6" gutterBottom>
        Candidate Information
      </Typography>
      <Typography variant="h4">{candidates.total}</Typography>
      <Typography variant="body2" sx={{ mt: 1 }}>
        Departments: {candidates.departments.join(', ')}
      </Typography>
    </CardContent>
  </Card>
);

CandidateInfoCard.propTypes = {
  candidates: PropTypes.shape({
    total: PropTypes.number.isRequired,
    departments: PropTypes.arrayOf(PropTypes.string).isRequired
  }).isRequired
};

const Dashboard = () => {
  // Dummy data – replace with API calls or state management as needed.
  const election = {
    status: 'Active', // Options: 'Scheduled', 'Active', 'Closed'
    startTime: '2025-04-01T09:00:00', // ISO string
    endTime: '2025-04-01T17:00:00', // ISO string
    schedule: 'Every Monday 9 AM to 5 PM'
  };

  const voters = {
    total: 1000,
    verified: 750
  };

  const candidates = {
    total: 15,
    departments: ['Engineering', 'Marketing', 'Finance']
  };

  return (
    <PageContainer title="Dashboard" description="Admin Dashboard Overview">
      <Box sx={{ flexGrow: 1, mt: 2 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <ElectionStatusCard election={election} />
          </Grid>
          <Grid item xs={12} md={4}>
            <VoterStatisticsCard voters={voters} />
          </Grid>
          <Grid item xs={12} md={4}>
            <CandidateInfoCard candidates={candidates} />
          </Grid>
          {/* Future enhancements: add charts or additional stats here */}
          <Grid item xs={12}>
            <StatisticalOverview />
          </Grid>
        </Grid>
      </Box>
    </PageContainer>
  );
};


export default Dashboard;
