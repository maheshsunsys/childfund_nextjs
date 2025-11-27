'use client';

import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import {
    Box,
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    Grid,
    Card,
    CardContent,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    IconButton,
    Tooltip,
    CircularProgress,
    AppBar,
    Toolbar,
    Tabs,
    Tab,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Alert,
    Stack
} from '@mui/material';
import {
    Dashboard,
    Person,
    School,
    Language,
    ExitToApp,
    Search,
    Refresh,
    Download,
    Verified,
    Warning,
    CheckCircle,
    Assignment
} from '@mui/icons-material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import axios from 'axios';

// Custom theme
const theme = createTheme({
    palette: {
        primary: {
            main: '#1976d2',
        },
        secondary: {
            main: '#dc004e',
        },
        background: {
            default: '#f5f5f5',
        },
    },
});

export default function AdminPage() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const authStatus = localStorage.getItem('adminAuthenticated');
        if (authStatus === 'true') {
            setIsAuthenticated(true);
        }
        setIsLoading(false);
    }, []);

    const handleLogin = (success) => {
        if (success) {
            setIsAuthenticated(true);
            localStorage.setItem('adminAuthenticated', 'true');
        }
    };

    const handleLogout = () => {
        setIsAuthenticated(false);
        localStorage.removeItem('adminAuthenticated');
    };

    if (isLoading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <ThemeProvider theme={theme}>
            <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
                {!isAuthenticated ? (
                    <AdminLogin onLogin={handleLogin} />
                ) : (
                    <AdminDashboard onLogout={handleLogout} />
                )}
            </Box>
        </ThemeProvider>
    );
}

function AdminLogin({ onLogin }) {
    const [credentials, setCredentials] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const ADMIN_CREDENTIALS = {
        username: 'admin',
        password: 'admin123'
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        setTimeout(() => {
            if (credentials.username === ADMIN_CREDENTIALS.username &&
                credentials.password === ADMIN_CREDENTIALS.password) {
                onLogin(true);
            } else {
                setError('Invalid username or password');
            }
            setLoading(false);
        }, 1000);
    };

    return (
        <Container maxWidth="xs" sx={{ pt: 8 }}>
            <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
                <Box textAlign="center" mb={3}>
                    <Typography variant="h4" gutterBottom color="primary">Admin Login</Typography>
                    <Typography variant="body2" color="textSecondary">Enter credentials to access dashboard</Typography>
                </Box>

                <form onSubmit={handleSubmit}>
                    <TextField
                        fullWidth
                        label="Username"
                        margin="normal"
                        value={credentials.username}
                        onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value }))}
                        disabled={loading}
                    />
                    <TextField
                        fullWidth
                        label="Password"
                        type="password"
                        margin="normal"
                        value={credentials.password}
                        onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                        disabled={loading}
                    />

                    {error && (
                        <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>
                    )}

                    <Button
                        fullWidth
                        variant="contained"
                        size="large"
                        type="submit"
                        sx={{ mt: 3 }}
                        disabled={loading}
                    >
                        {loading ? <CircularProgress size={24} /> : 'Sign In'}
                    </Button>
                </form>
            </Paper>
        </Container>
    );
}

function AdminDashboard({ onLogout }) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedLanguage, setSelectedLanguage] = useState('all');
    const [viewMode, setViewMode] = useState(0); // 0: Users, 1: Submissions
    const [generatingCertificate, setGeneratingCertificate] = useState(null);
    const [togglingAttempt2, setTogglingAttempt2] = useState(null);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await axios.get('/api/users'); // Using users API for now, will create admin specific if needed
            // Transform data if needed
            const usersData = response.data;
            setUsers(usersData);
            setError('');
        } catch (err) {
            console.error('Error fetching users:', err);
            setError('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateCertificate = async (userId) => {
        setGeneratingCertificate(userId);
        try {
            const response = await axios.post(`/api/certificates/generate/${userId}`);
            if (response.data.success) {
                alert('Certificate generated successfully!');
                fetchUsers();
            }
        } catch (error) {
            console.error('Error generating certificate:', error);
            alert(error.response?.data?.message || 'Failed to generate certificate');
        } finally {
            setGeneratingCertificate(null);
        }
    };

    const handleDownloadCertificate = (filePath) => {
        window.open(filePath, '_blank');
    };

    const handleToggleAttempt2 = async (userId, currentStatus) => {
        setTogglingAttempt2(userId);
        try {
            const response = await axios.patch(`/api/admin/users/${userId}/enable-attempt2`, {
                enabled: !currentStatus
            });
            if (response.data.success) {
                alert(response.data.message);
                fetchUsers();
            }
        } catch (error) {
            console.error('Error toggling attempt 2:', error);
            alert(error.response?.data?.message || 'Failed to update attempt 2 status');
        } finally {
            setTogglingAttempt2(null);
        }
    };

    const getAllSubmissions = () => {
        const submissions = [];
        users.forEach(user => {
            if (user.submissions && user.submissions.length > 0) {
                user.submissions.forEach((submission, index) => {
                    submissions.push({
                        ...submission,
                        user: user,
                        submissionNumber: index + 1,
                        totalUserSubmissions: user.submissions.length
                    });
                });
            }
        });
        return submissions.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
    };

    const getFilteredData = () => {
        const data = viewMode === 1 ? getAllSubmissions() : users;

        return data.filter(item => {
            const user = viewMode === 1 ? item.user : item;
            const searchLower = searchTerm.toLowerCase().trim();

            const matchesSearch = !searchTerm ||
                (user.name && user.name.toLowerCase().includes(searchLower)) ||
                (user.phone && String(user.phone).includes(searchTerm.trim())) ||
                (user.school && user.school.toLowerCase().includes(searchLower));

            const matchesLanguage = selectedLanguage === 'all' ||
                (user.language && user.language.toLowerCase() === selectedLanguage.toLowerCase());

            return matchesSearch && matchesLanguage;
        });
    };

    const exportAllData = () => {
        try {
            const workbook = XLSX.utils.book_new();
            const dataToExport = getFilteredData();

            if (viewMode === 1) {
                // Export Submissions
                const exportData = dataToExport.map(sub => {
                    const baseData = {
                        'User Name': sub.user.name,
                        'Phone': sub.user.phone,
                        'School': sub.user.school,
                        'Language': sub.user.language,
                        'Attempt': `${sub.submissionNumber}/${sub.totalUserSubmissions}`,
                        'Score': sub.score,
                        'Submitted At': new Date(sub.submittedAt).toLocaleString(),
                        'Session ID': sub.sessionId
                    };

                    // Add answers
                    if (sub.answers && Array.isArray(sub.answers)) {
                        sub.answers.forEach((ans, index) => {
                            baseData[`Question ${index + 1}`] = ans.question;
                            baseData[`Answer ${index + 1}`] = ans.answer;
                        });
                    }

                    return baseData;
                });
                const sheet = XLSX.utils.json_to_sheet(exportData);
                XLSX.utils.book_append_sheet(workbook, sheet, 'Submissions');
            } else {
                // Export Users
                const exportData = dataToExport.map(user => ({
                    'Name': user.name,
                    'Phone': user.phone,
                    'School': user.school,
                    'Language': user.language,
                    'Total Attempts': user.submissionCount,
                    'Latest Submission': new Date(user.latestSubmission).toLocaleString(),
                    'Certificate Status': user.certificate ? 'Issued' : (user.submissionCount >= 2 ? 'Eligible' : 'Not Eligible')
                }));
                const sheet = XLSX.utils.json_to_sheet(exportData);
                XLSX.utils.book_append_sheet(workbook, sheet, 'Users');
            }

            XLSX.writeFile(workbook, `Quiz_Export_${new Date().toISOString().split('T')[0]}.xlsx`);
        } catch (err) {
            console.error('Export error:', err);
            alert('Failed to export data');
        }
    };

    const filteredData = getFilteredData();
    const stats = {
        totalUsers: users.length,
        totalSubmissions: users.reduce((acc, user) => acc + (user.submissionCount || 0), 0),
        repeatUsers: users.filter(u => u.submissionCount >= 2).length,
        certificates: users.filter(u => u.certificate).length
    };

    return (
        <Box>
            <AppBar position="static" color="default" elevation={1}>
                <Toolbar>
                    <Dashboard sx={{ mr: 2, color: 'primary.main' }} />
                    <Typography variant="h6" color="primary" sx={{ flexGrow: 1 }}>
                        Admin Dashboard
                    </Typography>
                    <Button color="inherit" onClick={onLogout} startIcon={<ExitToApp />}>
                        Logout
                    </Button>
                </Toolbar>
            </AppBar>

            <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
                {/* Stats Cards */}
                <Grid container spacing={3} mb={4}>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Typography color="textSecondary" gutterBottom>Total Users</Typography>
                                <Typography variant="h4" color="primary">{stats.totalUsers}</Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Typography color="textSecondary" gutterBottom>Total Submissions</Typography>
                                <Typography variant="h4" color="success.main">{stats.totalSubmissions}</Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Typography color="textSecondary" gutterBottom>Repeat Users</Typography>
                                <Typography variant="h4" color="warning.main">{stats.repeatUsers}</Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Typography color="textSecondary" gutterBottom>Certificates Issued</Typography>
                                <Typography variant="h4" color="secondary.main">{stats.certificates}</Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>

                {/* Filters and Actions */}
                <Paper sx={{ p: 2, mb: 3 }}>
                    <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                placeholder="Search users..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                InputProps={{ startAdornment: <Search sx={{ color: 'action.active', mr: 1 }} /> }}
                                size="small"
                            />
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <FormControl fullWidth size="small">
                                <InputLabel>Language</InputLabel>
                                <Select
                                    value={selectedLanguage}
                                    label="Language"
                                    onChange={(e) => setSelectedLanguage(e.target.value)}
                                >
                                    <MenuItem value="all">All Languages</MenuItem>
                                    <MenuItem value="english">English</MenuItem>
                                    <MenuItem value="hindi">Hindi</MenuItem>
                                    <MenuItem value="tamil">Tamil</MenuItem>
                                    <MenuItem value="telugu">Telugu</MenuItem>
                                    <MenuItem value="kannada">Kannada</MenuItem>
                                    <MenuItem value="marathi">Marathi</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} md={5}>
                            <Stack direction="row" spacing={2} justifyContent="flex-end">
                                <Button startIcon={<Refresh />} onClick={fetchUsers}>Refresh</Button>
                                <Button
                                    variant="contained"
                                    startIcon={<Download />}
                                    onClick={exportAllData}
                                >
                                    Export Data
                                </Button>
                            </Stack>
                        </Grid>
                    </Grid>
                </Paper>

                {/* Data View */}
                <Paper sx={{ width: '100%', mb: 2 }}>
                    <Tabs
                        value={viewMode}
                        onChange={(e, val) => setViewMode(val)}
                        indicatorColor="primary"
                        textColor="primary"
                        sx={{ borderBottom: 1, borderColor: 'divider' }}
                    >
                        <Tab label={`Users (${viewMode === 0 ? filteredData.length : stats.totalUsers})`} icon={<Person />} iconPosition="start" />
                        <Tab label={`Submissions (${viewMode === 1 ? filteredData.length : stats.totalSubmissions})`} icon={<Assignment />} iconPosition="start" />
                    </Tabs>

                    <TableContainer sx={{ maxHeight: 600 }}>
                        <Table stickyHeader>
                            <TableHead>
                                <TableRow>
                                    {viewMode === 0 ? (
                                        <>
                                            <TableCell>Name</TableCell>
                                            <TableCell>Phone</TableCell>
                                            <TableCell>School</TableCell>
                                            <TableCell>Language</TableCell>
                                            <TableCell>Attempts</TableCell>
                                            <TableCell>Attempt 2 Status</TableCell>
                                            <TableCell>Latest Submission</TableCell>
                                            <TableCell>Certificate</TableCell>
                                        </>
                                    ) : (
                                        <>
                                            <TableCell>User</TableCell>
                                            <TableCell>Attempt</TableCell>
                                            <TableCell>Score</TableCell>
                                            <TableCell>Submitted At</TableCell>
                                            <TableCell>Session ID</TableCell>
                                        </>
                                    )}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredData.map((row, index) => (
                                    <TableRow key={index} hover>
                                        {viewMode === 0 ? (
                                            <>
                                                <TableCell>
                                                    <Typography variant="subtitle2">{row.name}</Typography>
                                                </TableCell>
                                                <TableCell>{row.phone}</TableCell>
                                                <TableCell>{row.school || '-'}</TableCell>
                                                <TableCell>
                                                    <Chip label={row.language} size="small" variant="outlined" />
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={`${row.submissionCount}/2`}
                                                        color={row.submissionCount >= 2 ? 'success' : 'warning'}
                                                        size="small"
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    {row.submissionCount === 1 ? (
                                                        <Button
                                                            size="small"
                                                            variant={row.attempt2Enabled ? 'contained' : 'outlined'}
                                                            color={row.attempt2Enabled ? 'success' : 'warning'}
                                                            disabled={togglingAttempt2 === row.id}
                                                            onClick={() => handleToggleAttempt2(row.id, row.attempt2Enabled)}
                                                            startIcon={row.attempt2Enabled ? <CheckCircle /> : <Warning />}
                                                        >
                                                            {togglingAttempt2 === row.id ? 'Updating...' : (row.attempt2Enabled ? 'Enabled' : 'Enable')}
                                                        </Button>
                                                    ) : row.submissionCount >= 2 ? (
                                                        <Chip label="Completed" color="success" size="small" />
                                                    ) : (
                                                        <Typography variant="caption" color="textSecondary">N/A</Typography>
                                                    )}
                                                </TableCell>
                                                <TableCell>{new Date(row.latestSubmission).toLocaleDateString()}</TableCell>
                                                <TableCell>
                                                    {row.certificate ? (
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            color="success"
                                                            startIcon={<Verified />}
                                                            onClick={() => handleDownloadCertificate(row.certificate.filePath)}
                                                        >
                                                            Download
                                                        </Button>
                                                    ) : row.submissionCount >= 2 ? (
                                                        <Button
                                                            size="small"
                                                            variant="contained"
                                                            color="primary"
                                                            disabled={generatingCertificate === row.id}
                                                            onClick={() => handleGenerateCertificate(row.id)}
                                                        >
                                                            {generatingCertificate === row.id ? 'Generating...' : 'Generate'}
                                                        </Button>
                                                    ) : (
                                                        <Typography variant="caption" color="textSecondary">Not Eligible</Typography>
                                                    )}
                                                </TableCell>
                                            </>
                                        ) : (
                                            <>
                                                <TableCell>
                                                    <Typography variant="subtitle2">{row.user.name}</Typography>
                                                    <Typography variant="caption" color="textSecondary">{row.user.phone}</Typography>
                                                </TableCell>
                                                <TableCell>
                                                    {row.submissionNumber}/{row.totalUserSubmissions}
                                                </TableCell>
                                                <TableCell>{row.score}</TableCell>
                                                <TableCell>{new Date(row.submittedAt).toLocaleString()}</TableCell>
                                                <TableCell>
                                                    <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>
                                                        {row.sessionId}
                                                    </Typography>
                                                </TableCell>
                                            </>
                                        )}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            </Container>
        </Box>
    );
}
