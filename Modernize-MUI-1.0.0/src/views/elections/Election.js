// eslint-disable-next-line no-unused-vars
import React, { useState, useEffect } from 'react';
import * as electionService from './component/electionService.js';
import ElectionStatusControls from './component/ElectionStatusControls';
import {
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Paper,
  AppBar,
  Toolbar,
  Modal,
  TextField,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  CircularProgress
} from '@mui/material';
import { Edit, Delete } from '@mui/icons-material';

const ElectionManagement = () => {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // eslint-disable-next-line no-unused-vars
  const [status,setStatus] = useState("");
  // eslint-disable-next-line no-unused-vars
  const [blockchainLoading, setBlockchainLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [modalType, setModalType] = useState('add');
  const [currentElection, setCurrentElection] = useState({
    _id: null,
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    startTime: '',
    endTime: '',
    candidates: '',
    contractAddress: '',
    status: 'upcoming'
  });

  useEffect(() => {
    const fetchElections = async () => {
      try {
        setLoading(true);
        const data = await electionService.getElections();
        setElections(data);
      } catch (err) {
        console.error('Error fetching elections:', err);
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchElections();
  }, []);

  const handleOpenAddModal = () => {
    setCurrentElection({
      _id: null,
      name: '',
      description: '',
      startDate: '',
      endDate: '',
      startTime: '',
      endTime: '',
      candidates: '',
      contractAddress: '',
      status: 'upcoming'
    });
    setModalType('add');
    setOpenModal(true);
  };

  const handleOpenEditModal = (election) => {
    setCurrentElection({
      ...election,
      candidates: Array.isArray(election.candidates)
        ? election.candidates.join(', ')
        : election.candidates
    });
    setModalType('edit');
    setOpenModal(true);
  };

  const handleCloseModal = () => setOpenModal(false);

  const handleSaveElection = async () => {
    const electionData = {
      ...currentElection,
      candidates: currentElection.candidates.split(',').map(s => s.trim())
    };

    try {
      if (modalType === 'add') {
        const newElection = await electionService.createElection(electionData);
        setElections(prev => [...prev, newElection]);
      } else {
        const updatedElection = await electionService.updateElection(currentElection._id, electionData);
        setElections(prev => prev.map(e => e._id === currentElection._id ? updatedElection : e));
      }
      setOpenModal(false);
    } catch (err) {
      console.error('Error saving election:', err);
      alert(err.response?.data?.message || 'Failed to save election');
    }
  };

  const handleDeleteElection = async (id) => {
    if (!window.confirm("Are you sure you want to delete this election?")) return;
    try {
      await electionService.deleteElection(id);
      setElections(prev => prev.filter(e => e._id !== id));
    } catch (err) {
      console.error('Error deleting election:', err);
      alert(err.response?.data?.message || 'Failed to delete election');
    }
  };

  // const handleStatusUpdate = async (id, newStatus) => {
  //   try {
  //     const updatedElection = await electionService.updateElectionStatus(id, newStatus);
  //     setElections(prev => prev.map(e => e._id === id ? updatedElection : e));
  //   } catch (err) {
  //     console.error(`Error updating status to ${newStatus}:`, err);
  //     alert(err.response?.data?.message || `Failed to update status to ${newStatus}`);
  //   }
  // };
  
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', overflowX: 'hidden' }}>
      <AppBar position="relative">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Election Management System
          </Typography>
          <Button variant="contained" color="secondary" onClick={handleOpenAddModal}>
            Add Election
          </Button>
        </Toolbar>
      </AppBar>

      <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1400, mx: 'auto', width: '100%' }}>
        <Typography variant="h4" sx={{ mb: 3 }}>Elections</Typography>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <TableContainer component={Paper} elevation={3}>
          <Table sx={{ width: '100%' }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Name</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Description</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Start Date</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>End Date</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Start Time</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>End Time</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Contract Address</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {elections.map((election) => (
                <TableRow key={election._id}>
                  <TableCell>{election.name}</TableCell>
                  <TableCell>{election.description}</TableCell>
                  <TableCell>{election.startDate && election.startDate.split('T')[0]}</TableCell>
                  <TableCell>{election.endDate && election.endDate.split('T')[0]}</TableCell>
                  <TableCell>{election.startTime}</TableCell>
                  <TableCell>{election.endTime}</TableCell>
                  <TableCell>{election.contractAddress}</TableCell>
                  <TableCell>{election.status}</TableCell>
                <TableCell>
                  <IconButton color="primary" onClick={() => handleOpenEditModal(election)}>
                  <Edit />
                  </IconButton>
                  <IconButton color="error" onClick={() => handleDeleteElection(election._id)}>
                  <Delete />
                  </IconButton>
                  <ElectionStatusControls
                  contractAddress={election.contractAddress}
                  startDate={election.startDate}
                  endDate={election.endDate}
                  startTime={election.startTime}
                  endTime={election.endTime}
                  />

                </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      <Modal open={openModal} onClose={handleCloseModal}>
        <Box sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: { xs: '90%', sm: 400 },
          bgcolor: 'background.paper',
          boxShadow: 24,
          p: 3,
          borderRadius: 2
        }}>
          <Typography variant="h6" gutterBottom>
            {modalType === 'add' ? 'Add Election' : 'Edit Election'}
          </Typography>
          <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Name"
              variant="outlined"
              value={currentElection.name}
              onChange={(e) => setCurrentElection({ ...currentElection, name: e.target.value })}
              fullWidth
            />
            <TextField
              label="Description"
              variant="outlined"
              value={currentElection.description}
              onChange={(e) => setCurrentElection({ ...currentElection, description: e.target.value })}
              fullWidth
            />
            <TextField
              label="Start Date"
              variant="outlined"
              type="date"
              value={currentElection.startDate}
              onChange={(e) => setCurrentElection({ ...currentElection, startDate: e.target.value })}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
            <TextField
              label="End Date"
              variant="outlined"
              type="date"
              value={currentElection.endDate}
              onChange={(e) => setCurrentElection({ ...currentElection, endDate: e.target.value })}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
            <TextField
              label="Start Time"
              variant="outlined"
              type="time"
              value={currentElection.startTime}
              onChange={(e) => setCurrentElection({ ...currentElection, startTime: e.target.value })}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
            <TextField
              label="End Time"
              variant="outlined"
              type="time"
              value={currentElection.endTime}
              onChange={(e) => setCurrentElection({ ...currentElection, endTime: e.target.value })}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
            <TextField
              label="Contract Address"
              variant="outlined"
              value={currentElection.contractAddress}
              onChange={(e) => setCurrentElection({ ...currentElection, contractAddress: e.target.value })}
              fullWidth
            />
            <FormControl fullWidth>
              <InputLabel id="status-select-label">Status</InputLabel>
              <Select
                labelId="status-select-label"
                value={currentElection.status}
                label="Status"
                onChange={(e) => setCurrentElection({ ...currentElection, status: e.target.value })}
              >
                <MenuItem value="upcoming">Upcoming</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="ended">Ended</MenuItem>
              </Select>
            </FormControl>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button variant="outlined" onClick={handleCloseModal}>Cancel</Button>
              <Button variant="contained" color="primary" onClick={handleSaveElection}>
                {modalType === 'add' ? 'Add' : 'Save'}
              </Button>
            </Box>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
};

export default ElectionManagement;
