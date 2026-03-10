import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import axios from 'axios';
import './VoterManagement.css';
import {
  Button,
  Chip,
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
  InputAdornment,
  Checkbox,
  Alert,
  CircularProgress,
  Link,
  Snackbar
} from '@mui/material';
import { Verified, Search, CheckCircle,  Error as ErrorIcon  } from '@mui/icons-material';
import  { registerAndVerifyVoter } from '../../../../Blockchain/scripts/vote.js';

const VoterManagement = () => {
  const [voters, setVoters] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVoters, setSelectedVoters] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [modalType, setModalType] = useState('single');
  const [currentVoter, setCurrentVoter] = useState(null);
  const MAX_SELECTION = 20;
  const [blockchainLoading, setBlockchainLoading] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  // Fetch voter data from backend when component mounts
  useEffect(() => {
    const fetchVoters = async () => {
      try {
        const response = await axios.get('http://localhost:5001/api/voters');
        const fetchedVoters = response.data.map(voter => ({
          ...voter,
          id: voter._id,
          hasWallet: !!voter.walletAddress
        }));
        setVoters(fetchedVoters);
      } catch (error) {
        showSnackbar('Error fetching voters', 'error');
        console.error('Error fetching voters:', error);
      }
    };

    fetchVoters();
  }, []);

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  // Filter voters based on search query
  const filteredVoters = voters.filter(voter => {
    const searchLower = searchQuery.toLowerCase();
    return (
      voter.name.toLowerCase().includes(searchLower) ||
      voter.registrationNumber.toLowerCase().includes(searchLower) ||
      voter.email.toLowerCase().includes(searchLower)
    );
  });

  const handleSelectVoter = (voterId) => {
    setSelectedVoters(prev => {
      if (prev.includes(voterId)) {
        return prev.filter(id => id !== voterId);
      } else {
        if (prev.length >= MAX_SELECTION) {
          showSnackbar(`Maximum ${MAX_SELECTION} voters can be selected`, 'warning');
          return prev;
        }
        return [...prev, voterId];
      }
    });
  };

  // Update single voter verification status
 const handleSingleVerification = async (voterId, verify) => {
  try {
    setBlockchainLoading(true);
    setVerificationResult(null);
    
    const voter = voters.find(v => v.id === voterId);

if (verify && voter.walletAddress) {
  if (!ethers.utils.isAddress(voter.walletAddress)) {
    throw new Error("Invalid wallet address format.");
  }

  const result = await registerAndVerifyVoter(voter.walletAddress, voter.department);
  if (!result?.success) {
    throw new Error(result?.error || 'Blockchain register+verify failed');
  }

  setVerificationResult({
    success: true,
    txHash: result.txHash
  });
}


    // Update backend verification flag
    await axios.patch(
      `http://localhost:5001/api/voters/${voterId}/verify`, 
      { isVerified: verify }
    );

    setVoters(prev => prev.map(v => 
      v.id === voterId ? { ...v, isVerified: verify } : v
    ));

  } catch (error) {
    console.error('Verification error:', error);
    setVerificationResult({
      success: false,
      message: error.message
    });
  } finally {
    setBlockchainLoading(false);
  }
};

  // Bulk verification handler
  const handleBulkVerification = async (verify = true) => {
    try {
      setBlockchainLoading(true);
      setVerificationResult(null);

      // Get selected voters with wallet addresses
      const votersToVerify = voters.filter(v => 
        selectedVoters.includes(v.id) && (verify ? v.walletAddress : true)
      );

      // Verify on blockchain first
      if (verify) {
        const walletAddresses = votersToVerify
          .map(v => v.walletAddress)
          .filter(addr => addr);
        
        if (walletAddresses.length > 0) {
          // eslint-disable-next-line no-undef
          const result = await verifyVoters(walletAddresses);
          if (!result.success) {
            throw new Error(result.error || 'Blockchain verification failed');
          }
          setVerificationResult({
            success: true,
            txHash: result.txHash,
            action: 'bulk verification'
          });
        }
      }

      // Update backend
      const updatePromises = selectedVoters.map(voterId =>
        axios.patch(`http://localhost:5001/api/voters/${voterId}/verify`, { 
          isVerified: verify 
        })
      );
      
      await Promise.all(updatePromises);
      
      // Refresh voter list
      const response = await axios.get('http://localhost:5001/api/voters');
      setVoters(response.data.map(v => ({ ...v, id: v._id, hasWallet: !!v.walletAddress })));
      setSelectedVoters([]);
      
      showSnackbar(
        `Successfully ${verify ? 'verified' : 'unverified'} ${selectedVoters.length} voters`,
        'success'
      );
      
    } catch (error) {
      console.error('Bulk verification error:', error);
      setVerificationResult({
        success: false,
        message: error.message,
        action: 'bulk operation'
      });
      showSnackbar(error.message, 'error');
    } finally {
      setBlockchainLoading(false);
      setOpenModal(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="relative">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Voter Management 
          </Typography>
          <TextField
            variant="outlined"
            size="small"
            placeholder="Search voters..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ 
              width: { xs: '200px', sm: '300px' }, 
              backgroundColor: 'background.paper', 
              borderRadius: 1 
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ color: 'text.secondary' }} />
                </InputAdornment>
              ),
            }}
          />
        </Toolbar>
      </AppBar>

      <Paper style={{ margin: '20px', padding: '10px' }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '20px' 
        }}>
          <Typography variant="h4">
            Voter Registry
          </Typography>
          {selectedVoters.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Alert severity="info" style={{ padding: '0 10px' }}>
                Selected: {selectedVoters.length}/{MAX_SELECTION}
              </Alert>
              <Button
                variant="contained"
                color="success"
                onClick={() => {
                  setModalType('bulk');
                  setOpenModal(true);
                }}
                disabled={blockchainLoading}
              >
                {blockchainLoading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  `Verify Selected (${selectedVoters.length})`
                )}
              </Button>
            </div>
          )}
        </div>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell style={{ width: 50 }}>
                  <Checkbox
                    checked={selectedVoters.length === filteredVoters.length && filteredVoters.length > 0}
                    indeterminate={selectedVoters.length > 0 && selectedVoters.length < filteredVoters.length}
                    onChange={() => {
                      if (selectedVoters.length === filteredVoters.length) {
                        setSelectedVoters([]);
                      } else {
                        const newSelection = filteredVoters.slice(0, MAX_SELECTION).map(v => v.id);
                        setSelectedVoters(newSelection);
                      }
                    }}
                    disabled={blockchainLoading}
                  />
                </TableCell>
                {['Name', 'Registration #', 'Email', 'Wallet', 'Department', 'Status', 'Action'].map(header => (
                  <TableCell key={header} style={{ fontWeight: 'bold' }}>
                    {header}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredVoters.map(voter => (
                <TableRow key={voter.id} hover>
                  <TableCell>
                    <Checkbox
                      checked={selectedVoters.includes(voter.id)}
                      onChange={() => handleSelectVoter(voter.id)}
                      disabled={blockchainLoading}
                    />
                  </TableCell>
                  <TableCell>{voter.name}</TableCell>
                  <TableCell>{voter.registrationNumber}</TableCell>
                  <TableCell>{voter.email}</TableCell>
                  <TableCell style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                    {voter.walletAddress ? (
                      voter.walletAddress.slice(0, 6) + '...' + voter.walletAddress.slice(-4)
                    ) : (
                      <Chip label="No wallet" size="small" color="warning" />
                    )}
                  </TableCell>
                  <TableCell>{voter.department}</TableCell>
                  <TableCell>
                    <Chip
                      label={voter.isVerified ? 'Verified' : 'Unverified'}
                      color={voter.isVerified ? 'success' : 'error'}
                      variant="outlined"
                      size="small"
                      icon={voter.isVerified ? <Verified fontSize="small" /> : null}
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="contained"
                      color={voter.isVerified ? 'error' : 'success'}
                      size="small"
                      onClick={() => {
                        setCurrentVoter(voter);
                        setModalType('single');
                        setOpenModal(true);
                      }}
                      disabled={blockchainLoading || (voter.isVerified && !voter.hasWallet)}
                      startIcon={
                        blockchainLoading && currentVoter?.id === voter.id ? (
                          <CircularProgress size={16} color="inherit" />
                        ) : null
                      }
                    >
                      {voter.isVerified ? 'Unverify' : 'Verify'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Verification Modal */}
      <Modal 
        open={openModal} 
        onClose={() => !blockchainLoading && setOpenModal(false)}
      >
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '90%',
          maxWidth: 500,
          background: '#fff',
          boxShadow: 24,
          padding: 24,
          borderRadius: 8,
          outline: 'none'
        }}>
          <Typography variant="h6" gutterBottom>
            {modalType === 'single' ? (
              `Confirm ${currentVoter?.isVerified ? 'Unverification' : 'Verification'}`
            ) : (
              `Bulk Verify ${selectedVoters.length} Voters`
            )}
          </Typography>
          
          {modalType === 'single' ? (
            <>
              <Typography paragraph>
                {`You are about to ${currentVoter?.isVerified ? 'unverify' : 'verify'} ${currentVoter?.name}.`}
              </Typography>
              {!currentVoter?.walletAddress && !currentVoter?.isVerified && (
                <Alert severity="warning" sx={{ mb: 2 }}>
                  This voter has no wallet address and cannot be blockchain verified
                </Alert>
              )}
            </>
          ) : (
            <>
              <Typography paragraph>
                You are about to verify {selectedVoters.length} selected voters.
              </Typography>
              <Alert severity="info" sx={{ mb: 2 }}>
                {selectedVoters.filter(id => {
                  const v = voters.find(v => v.id === id);
                  return v && !v.walletAddress;
                }).length} voters without wallet addresses will be skipped
              </Alert>
            </>
          )}

          {blockchainLoading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '16px 0' }}>
              <CircularProgress size={20} />
              <Typography>
                {modalType === 'single' ? (
                  `Processing ${currentVoter?.isVerified ? 'unverification' : 'verification'}...`
                ) : (
                  'Processing bulk verification...'
                )}
              </Typography>
            </div>
          )}

          {verificationResult && (
            <Alert 
              severity={verificationResult.success ? 'success' : 'error'}
              sx={{ mb: 2 }}
              icon={verificationResult.success ? <CheckCircle /> : <ErrorIcon />}
            >
              {verificationResult.success ? (
                <>
                  <Typography fontWeight="bold">
                    {verificationResult.action} successful!
                  </Typography>
                  {verificationResult.txHash && (
                    <Link 
                      href={`https://sepolia.etherscan.io/tx/${verificationResult.txHash}`}
                      target="_blank"
                      rel="noopener"
                      underline="hover"
                    >
                      View transaction
                    </Link>
                  )}
                </>
              ) : (
                verificationResult.message
              )}
            </Alert>
          )}

          <div style={{ 
            display: 'flex', 
            justifyContent: 'flex-end', 
            gap: '12px',
            marginTop: '16px'
          }}>
            <Button 
              variant="outlined" 
              onClick={() => !blockchainLoading && setOpenModal(false)}
              disabled={blockchainLoading}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color={modalType === 'single' && currentVoter?.isVerified ? 'error' : 'success'}
              onClick={() => {
                if (modalType === 'single') {
                  handleSingleVerification(currentVoter?.id, !currentVoter?.isVerified);
                } else {
                  handleBulkVerification(true);
                }
              }}
              disabled={blockchainLoading}
              startIcon={
                blockchainLoading ? <CircularProgress size={20} color="inherit" /> : null
              }
            >
              {blockchainLoading ? 'Processing' : 'Confirm'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Global Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default VoterManagement;