/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import axios from 'axios';
import { Box, Typography, Button, Alert, MenuItem, Select, FormControl, InputLabel } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import CustomTextField from '../../../components/forms/theme-elements/CustomTextField';
import { Stack } from '@mui/system';

// eslint-disable-next-line react/prop-types
const AuthRegister = ({ title, subtitle, subtext }) => {
    const [formData, setFormData] = useState({
        username: '',  // Changed from 'name' to 'username'
        email: '',
        password: '',
        confirmPassword: '',
        role: ''
    });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        try {
            const response = await axios.post(
                'http://localhost:5001/api/admin/register',
                {
                    username: formData.username,  // Changed from 'name' to 'username'
                    email: formData.email,
                    password: formData.password,
                    role: formData.role
                },
                { withCredentials: true }
            );

            setSuccess('Registration successful! Redirecting to login...');
            setTimeout(() => navigate('/auth/login'), 2000);

        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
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

            {error && <Alert severity="error">{error}</Alert>}
            {success && <Alert severity="success">{success}</Alert>}

            <Box component="form" onSubmit={handleSubmit}>
                <Stack mb={3}>
                    <Typography variant="subtitle1" fontWeight={600} component="label" htmlFor='username' mb="5px">
                        Username
                    </Typography>
                    <CustomTextField
                        id="username"
                        name="username"
                        variant="outlined"
                        fullWidth
                        value={formData.username}
                        onChange={handleChange}
                        required
                    />

                    {/* Rest of your form remains the same */}
                    <Typography variant="subtitle1" fontWeight={600} component="label" htmlFor='email' mb="5px" mt="25px">
                        Email Address
                    </Typography>
                    <CustomTextField
                        id="email"
                        name="email"
                        type="email"
                        variant="outlined"
                        fullWidth
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />

                    <Typography variant="subtitle1" fontWeight={600} component="label" htmlFor='password' mb="5px" mt="25px">
                        Password
                    </Typography>
                    <CustomTextField
                        id="password"
                        name="password"
                        type="password"
                        variant="outlined"
                        fullWidth
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />

                    <Typography variant="subtitle1" fontWeight={600} component="label" htmlFor='confirmPassword' mb="5px" mt="25px">
                        Confirm Password
                    </Typography>
                    <CustomTextField
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        variant="outlined"
                        fullWidth
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                    />

                    <Typography variant="subtitle1" fontWeight={600} component="label" htmlFor='role' mb="5px" mt="25px">
                        Role
                    </Typography>
                    <FormControl fullWidth>
                        <InputLabel id="role-label">Role</InputLabel>
                        <Select
                            labelId="role-label"
                            id="role"
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            required
                        >
                            <MenuItem value="admin">Admin</MenuItem>
                            <MenuItem value="superadmin">Super Admin</MenuItem>
                        </Select>
                    </FormControl>
                </Stack>

                <Button
                    type="submit"
                    color="primary"
                    variant="contained"
                    size="large"
                    fullWidth
                    disabled={loading}
                >
                    {loading ? 'Signing Up...' : 'Sign Up'}
                </Button>
            </Box>

            {subtitle}
        </>
    );
};

export default AuthRegister;