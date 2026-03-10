// eslint-disable-next-line no-unused-vars
import React, { useEffect, useState } from 'react';
import { Card, CardContent, Typography, Grid, CircularProgress, Alert } from '@mui/material';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import axios from 'axios';

const COLORS_VOTER = ['#4caf50', '#f44336']; // Verified - Green, Unverified - Red
const COLORS_ELECTION = ['#2196f3', '#f44336']; // Voted - Blue, Not Voted - Grey

const apiUrl = import.meta.env.VITE_API_URL;

const StatisticsOverview = () => {
  const [voterData, setVoterData] = useState([]);
  const [electionData, setElectionData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError(null);
      try {
        const [voterRes, electionRes] = await Promise.all([
          axios.get(`${apiUrl}/api/voters/stats`, { withCredentials: true }),
          axios.get(`${apiUrl}/api/election/stats`, { withCredentials: true }),
        ]);

        const voterStats = voterRes.data?.stats || {};
        const electionStats = electionRes.data?.stats || {};

        setVoterData([
          { name: 'Verified Voters', value: voterStats.verified || 0 },
          { name: 'Unverified Voters', value: voterStats.unverified || 0 },
        ]);

        setElectionData([
          { name: 'Voted', value: electionStats.voted || 0 },
          { name: 'Not Voted', value: electionStats.notVoted || 0 },
        ]);
      } catch (err) {
        console.error('Failed to fetch statistics:', err);
        setError('Failed to load statistics. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const renderPieChart = (data, colors) =>
    data.length > 0 ? (
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={80}
            label
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend verticalAlign="bottom" height={36} />
        </PieChart>
      </ResponsiveContainer>
    ) : (
      <Typography variant="body2" align="center">
        No data to display.
      </Typography>
    );

  return (
    <Grid container spacing={3} sx={{ mt: 3 }}>
      {loading ? (
        <Grid item xs={12}>
          <CircularProgress sx={{ display: 'block', margin: '20px auto' }} />
        </Grid>
      ) : error ? (
        <Grid item xs={12}>
          <Alert severity="error">{error}</Alert>
        </Grid>
      ) : (
        <>
          {/* Voter Verification Overview */}
          <Grid item xs={12} md={6}>
            <Card sx={{ minHeight: 300 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Voter Verification Overview
                </Typography>
                {renderPieChart(voterData, COLORS_VOTER)}
              </CardContent>
            </Card>
          </Grid>

          {/* Election Participation Overview */}
          <Grid item xs={12} md={6}>
            <Card sx={{ minHeight: 300 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Election Participation Overview
                </Typography>
                {renderPieChart(electionData, COLORS_ELECTION)}
              </CardContent>
            </Card>
          </Grid>
        </>
      )}
    </Grid>
  );
};

export default StatisticsOverview;
