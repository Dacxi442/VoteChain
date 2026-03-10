// ---------------------------
// CandidateManagement.js (Main Component)
// ---------------------------
// eslint-disable-next-line no-unused-vars
import React, { useState, useEffect } from 'react';
import {
  Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Typography, Paper, AppBar, Toolbar, Modal, TextField, InputAdornment, IconButton,
  Select, MenuItem, FormControl, InputLabel, CircularProgress, Alert
} from '@mui/material';
import { Search, Edit, Delete } from '@mui/icons-material';
import { DragAndDropUpload } from './components/DragandDrop';
import { CandidateStatusControl } from './components/CandidateStatusControl';
import { CandidateService } from './components/CandidateService';

const API_BASE_URL = 'http://localhost:5001/api/candidates';

const CandidateManagement = () => {
  const [candidates, setCandidates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [openModal, setOpenModal] = useState(false);
  const [modalType, setModalType] = useState('add');
  const [currentCandidate, setCurrentCandidate] = useState({
    name: '',
    position: '',
    registrationNumber: '',
    department: '',
    imageFile: null,
    _id: null
  });
  const [imagePreview, setImagePreview] = useState('');
  const departments = ['Engineering', 'Business', 'Arts', 'Science', 'Law'];
  const positions = ['Male Delegate', 'Female Delegate', 'General Delegate'];

  
  const loadCandidates = async () => {
    try {
      const data = await CandidateService.fetchCandidates();
      setCandidates(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setIsLoading(false);  

    }
  };

  useEffect(() => {
    loadCandidates();
  }, []);

  const handleRefresh = async () => {
    try {
      setIsLoading(true); // Show loading state
      
      // Fetch fresh data
      const freshData = await CandidateService.fetchCandidates();
      
      // Update local state
      setCandidates(freshData);
      
      // Optional: Show success message
      console.log("✅ Data refreshed successfully");
    } catch (error) {
      console.error("❌ Refresh failed:", error);
      setError("Failed to refresh candidates: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Use the refresh handler in useEffect
  useEffect(() => {
    handleRefresh();
  }, []); // Initial load


  const filteredCandidates = candidates.filter(candidate => {
    const query = searchQuery.toLowerCase();
    return (
      (candidate.name?.toLowerCase().includes(query) ||
      candidate.position?.toLowerCase().includes(query) ||
      candidate.registrationNumber?.toLowerCase().includes(query)) && 
      (departmentFilter === 'all' || candidate.department === departmentFilter)
    );
  });

  const handleOpenAddModal = () => {
    setCurrentCandidate({ 
      name: '', 
      position: '', 
      registrationNumber: '', 
      department: '', 
      imageFile: null,
      _id: null
    });
    setImagePreview('');
    setModalType('add');
    setOpenModal(true);
  };

  const handleOpenEditModal = (candidate) => {
    setCurrentCandidate({ 
      ...candidate, 
      imageFile: null 
    });
    setImagePreview(candidate.image?.path ? `${API_BASE_URL.replace('/api/candidates', '')}${candidate.image.path}` : '');
    setModalType('edit');
    setOpenModal(true);
  };

  const handleCloseModal = () => setOpenModal(false);

  const handleImageSelect = (file) => {
    setCurrentCandidate(prev => ({ ...prev, imageFile: file }));
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSaveCandidate = async () => {
    try {
      const formData = new FormData();
      formData.append('name', currentCandidate.name);
      formData.append('position', currentCandidate.position);
      formData.append('registrationNumber', currentCandidate.registrationNumber);
      formData.append('department', currentCandidate.department);
      if (currentCandidate.imageFile) {
        formData.append('image', currentCandidate.imageFile);
      }
  
      let updatedCandidate;
      if (modalType === 'add') {
        
        updatedCandidate = await CandidateService.createCandidate(formData);
        setCandidates(prev => [...prev, updatedCandidate]); 
      } else {
        updatedCandidate = await CandidateService.updateCandidate(currentCandidate._id, formData);
        setCandidates(candidates.map(c => c._id === currentCandidate._id ? updatedCandidate : c));
      }
  
      setOpenModal(false);
    } catch (error) {
      alert(`Failed to save candidate: ${error.message}`);
    }
  };
  
  const handleDeleteCandidate = async (candidateId) => {
    if (!window.confirm('Are you sure you want to delete this candidate?')) return;
    try {
      await CandidateService.deleteCandidate(candidateId);
      setCandidates(candidates.filter(c => c._id !== candidateId));
    } catch (error) {
      alert(error.message);
    }
  };

  const handleUpdateVerification = (updatedCandidate) => {
    setCandidates(candidates.map(c => 
      c._id === updatedCandidate._id ? updatedCandidate : c
    ));
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Candidate Management
          </Typography>
          <TextField
            variant="outlined"
            size="small"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ width: 300, backgroundColor: 'background.paper', borderRadius: 1, mr: 2 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              )
            }}
          />
          <FormControl size="small" sx={{ minWidth: 150, mr: 2 }}>
            <InputLabel>Department</InputLabel>
            <Select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              label="Department"
            >
              <MenuItem value="all">All Departments</MenuItem>
              {departments.map(dept => (
                <MenuItem key={dept} value={dept}>{dept}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button 
            variant="contained" 
            color="primary"
            onClick={handleOpenAddModal}
          >
            Add Candidate
          </Button>
        </Toolbar>
      </AppBar>

      <Box sx={{ p: 3 }}>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Image</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Position</TableCell>
                <TableCell>Reg. Number</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredCandidates.map(candidate => (
                <TableRow  key={candidate._id}>
                <TableCell>
                    <img
                      src={candidate.image?.path ? 
                        `${API_BASE_URL.replace('/api/candidates', '')}${candidate.image.path}` : 
                        'https://via.placeholder.com/50'}
                      alt={candidate.name}
                      style={{ width: 50, height: 50, borderRadius: '50%', objectFit: 'cover' }}
                    />
                  </TableCell>
                  <TableCell>{candidate.name}</TableCell>
                  <TableCell>{candidate.position}</TableCell>
                  <TableCell>{candidate.registrationNumber}</TableCell>
                  <TableCell>{candidate.department}</TableCell>
                  <TableCell sx={{ color: candidate.isVerified ? 'success.main' : 'error.main' }}>
                    {candidate.isVerified ? 'Verified' : 'Verified'}
                    {/* {candidate.isVerified ? 'Verified' : 'pending'} */}

                  </TableCell>
                  <TableCell>
                    <IconButton onClick={() => handleOpenEditModal(candidate)}>
                      <Edit color="primary" />
                    </IconButton>
                    <IconButton onClick={() => handleDeleteCandidate(candidate._id)}>
                      <Delete color="error" />
                    </IconButton>
                    <CandidateStatusControl
                      candidateId={candidate._id}
                      isVerified={candidate.isVerified}
                      onUpdate={handleUpdateVerification}
                      onRefresh={handleRefresh}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Modal open={openModal} onClose={handleCloseModal}>
          <Box sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 400,
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 3,
            borderRadius: 2
          }}>
            <Typography variant="h6" gutterBottom>
              {modalType === 'add' ? 'Add Candidate' : 'Edit Candidate'}
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                label="Full Name"
                value={currentCandidate.name}
                onChange={(e) => setCurrentCandidate({...currentCandidate, name: e.target.value})}
                fullWidth
                required
              />
              {/* <TextField
                label="Position"
                value={currentCandidate.position}
                onChange={(e) => setCurrentCandidate({...currentCandidate, position: e.target.value})}
                fullWidth
                required
              /> */}
              <FormControl fullWidth required>
                <InputLabel>Position</InputLabel>
                <Select
                  value={currentCandidate.position}
                  label="Position"
                onChange={(e) => setCurrentCandidate({...currentCandidate, position: e.target.value})}
                >
                  {positions.map(dept => (
                    <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Registration Number"
                value={currentCandidate.registrationNumber}
                onChange={(e) => setCurrentCandidate({...currentCandidate, registrationNumber: e.target.value})}
                fullWidth
                required
              />
              <FormControl fullWidth required>
                <InputLabel>Department</InputLabel>
                <Select
                  value={currentCandidate.department}
                  label="Department"
                  onChange={(e) => setCurrentCandidate({...currentCandidate, department: e.target.value})}
                >
                  {departments.map(dept => (
                    <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <DragAndDropUpload 
                imagePreview={imagePreview} 
                onFileSelect={handleImageSelect} 
              />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                <Button onClick={handleCloseModal}>Cancel</Button>
                <Button 
                  variant="contained" 
                  onClick={handleSaveCandidate}
                  disabled={!currentCandidate.name || !currentCandidate.position || 
                           !currentCandidate.registrationNumber || !currentCandidate.department}
                >
                  Save
                </Button>
              </Box>
            </Box>
          </Box>
        </Modal>
      </Box>
    </Box>
  );
};

export default CandidateManagement;