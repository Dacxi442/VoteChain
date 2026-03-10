// eslint-disable-next-line no-unused-vars
import React, { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Typography,
  FormGroup,
  FormControlLabel,
  Button,
  Stack,
  Checkbox,
  Alert,
  RadioGroup,
  Radio,
  FormControl,
  FormLabel
} from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import CustomTextField from '../../../components/forms/theme-elements/CustomTextField';

const AuthLogin = ({ title, subtitle, subtext }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(''); // Default role
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
  
    try {

      // THIS IS WHERE THE AXIOS CALL GOES
      const response = await axios.post(
        'http://localhost:5001/api/admin/login',
        { 
          username,  // New username field
          email,     // From your component state
          password,  // From your component state 
          role       // From your component state
        },
        { 
          withCredentials: true // Required for cookies
        }
      );
  
      // Handle successful login
      localStorage.setItem('adminToken', response.data.token);
      localStorage.setItem('adminRole', response.data.data.role);
      navigate(role === 'superadmin' ? '/superadmin-dashboard' : '/dashboard');
  
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {title && (
        <Typography fontWeight="700" variant="h2" mb={1}>
          {title}
        </Typography>
      )}

      {subtext}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        <Stack spacing={2}>
          {/* Role Selection */}
          <FormControl component="fieldset">
            <FormLabel component="legend">Login As</FormLabel>
            <RadioGroup 
              row 
              value={role} 
              onChange={(e) => setRole(e.target.value)}
            >
              <FormControlLabel 
                value="admin" 
                control={<Radio />} 
                label="Admin" 
              />
              <FormControlLabel 
                value="superadmin" 
                control={<Radio />} 
                label="Super Admin" 
              />
            </RadioGroup>
          </FormControl>

          {/* Username Field */}
          <Box>
            <Typography variant="subtitle1" fontWeight={600} component="label" mb="5px">
              Username
            </Typography>
            <CustomTextField
              id="username"
              variant="outlined"
              fullWidth
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </Box>

          {/* Email Field */}
          <Box>
            <Typography variant="subtitle1" fontWeight={600} component="label" mb="5px">
              Email
            </Typography>
            <CustomTextField
              id="email"
              variant="outlined"
              fullWidth
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Box>

          {/* Password Field */}
          <Box>
            <Typography variant="subtitle1" fontWeight={600} component="label" mb="5px">
              Password
            </Typography>
            <CustomTextField
              id="password"
              type="password"
              variant="outlined"
              fullWidth
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Box>

          {/* Remember Me & Forgot Password */}
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <FormGroup>
              <FormControlLabel
                control={<Checkbox defaultChecked />}
                label="Remember this Device"
              />
            </FormGroup>
            <Typography
              component={Link}
              to="/forgot-password"
              sx={{
                textDecoration: 'none',
                color: 'primary.main',
              }}
            >
              Forgot Password?
            </Typography>
          </Stack>

          {/* Submit Button */}
          <Button
            type="submit"
            color="primary"
            variant="contained"
            size="large"
            fullWidth
            disabled={loading}
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </Button>
        </Stack>
      </form>

      {subtitle}
    </>
  );
};

AuthLogin.propTypes = {
  title: PropTypes.string,
  subtitle: PropTypes.node,
  subtext: PropTypes.node,
};

AuthLogin.defaultProps = {
  title: '',
  subtitle: null,
  subtext: null,
};

export default AuthLogin;
