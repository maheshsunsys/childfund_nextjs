'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
    Box,
    Container,
    Paper,
    Typography,
    Button,
    Card,
    CardContent,
    Avatar,
    Chip,
    Grid,
    Divider,
    Fade,
    Slide,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    CircularProgress
} from '@mui/material';
import {
    Celebration,
    Home,
    Share,
    Person,
    Language,
    School,
    EmojiEvents,
    Verified,
    TrendingUp
} from '@mui/icons-material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { keyframes } from '@mui/system';
import axios from 'axios';

// Animation keyframes
const celebrate = keyframes`
  0% { 
    transform: scale(0.8) rotate(0deg); 
    opacity: 0.8; 
  }
  50% { 
    transform: scale(1.2) rotate(180deg); 
    opacity: 1; 
  }
  100% { 
    transform: scale(1) rotate(360deg); 
    opacity: 0.9; 
  }
`;

const float = keyframes`
  0% { 
    transform: translateY(0px); 
  }
  50% { 
    transform: translateY(-20px); 
  }
  100% { 
    transform: translateY(0px); 
  }
`;

// Custom theme
const theme = createTheme({
    palette: {
        primary: {
            main: '#4caf50',
            light: '#81c784',
            dark: '#388e3c',
        },
        secondary: {
            main: '#ff9800',
            light: '#ffb74d',
            dark: '#f57c00',
        },
        success: {
            main: '#4caf50',
            light: '#c8e6c9',
            dark: '#2e7d32',
        },
        info: {
            main: '#2196f3',
            light: '#bbdefb',
            dark: '#1976d2',
        },
        warning: {
            main: '#ff9800',
        },
        background: {
            default: '#f5f7fa',
        },
    },
    typography: {
        h3: { fontWeight: 700 },
        h5: { fontWeight: 600 },
    },
    components: {
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 20,
                    boxShadow: '0 8px 32px rgba(76, 175, 80, 0.2)',
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    textTransform: 'none',
                    fontWeight: 600,
                    padding: '12px 24px',
                },
            },
        },
    },
});

function ThankYouContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const userId = searchParams.get('id');

    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showShareDialog, setShowShareDialog] = useState(false);
    const [animationStep, setAnimationStep] = useState(0);

    // Certificate state
    const [certificate, setCertificate] = useState(null);
    const [certLoading, setCertLoading] = useState(false);
    const [certError, setCertError] = useState(null);

    useEffect(() => {
        if (userId) {
            fetchUserData(userId);
        } else {
            setLoading(false);
        }
    }, [userId]);

    const fetchUserData = async (id) => {
        try {
            const res = await axios.get(`/api/users/${id}`);
            setUserData(res.data);
        } catch (err) {
            console.error('Error fetching user data:', err);
        } finally {
            setLoading(false);
        }
    };

    const attemptNum = userData?.totalAttempts || 1;
    const isFirstAttempt = attemptNum === 1;
    const assessmentType = isFirstAttempt ? 'Pre-Assessment' : 'Post-Assessment';

    // Try fetch existing certificate metadata if user is on 2nd attempt
    useEffect(() => {
        if (!userId || !userData) return;
        if (attemptNum >= 2) {
            fetchCertificate();
        }
    }, [userId, userData, attemptNum]);

    const fetchCertificate = async () => {
        try {
            setCertLoading(true);
            const res = await axios.get(`/api/certificates/user/${userId}`);
            if (res.data && res.data.success) {
                setCertificate(res.data.certificate);
            }
        } catch (err) {
            console.error('Error fetching certificate:', err);
        } finally {
            setCertLoading(false);
        }
    };

    const handleDownloadCertificate = async () => {
        if (!userId) return alert('User ID not available.');
        setCertError(null);
        setCertLoading(true);
        try {
            let cert = certificate;
            if (!cert) {
                // Try generate
                const genRes = await axios.post(`/api/certificates/generate/${userId}`);
                if (genRes.data && genRes.data.success) {
                    cert = genRes.data.certificate;
                    setCertificate(cert);
                } else {
                    throw new Error(genRes.data.message || 'Failed to generate');
                }
            }

            // Open certificate file URL
            const filePath = cert.filePath || cert.file_path;
            if (!filePath) {
                alert('Certificate file path not available');
                return;
            }

            window.open(filePath, '_blank');
        } catch (err) {
            console.error('Download certificate error:', err);
            setCertError(err.message);
            alert('Error downloading certificate: ' + err.message);
        } finally {
            setCertLoading(false);
        }
    };

    const getAssessmentMessage = () => {
        if (isFirstAttempt) {
            return {
                title: "Thank you for completing the Knowledge, Attitude, and Practices (KAP) Pre-Assessment",
                message: `Your responses will help us understand current levels of awareness and preparedness on Online Sexual Exploitation and Abuse of Children (OSEAC). This information is important for improving the training experience and ensuring that every participant is equipped to create safer online environments for children.`,
                instruction: "Please proceed to the training session. We look forward to supporting your learning journey and enhancing your role in promoting digital safety."
            };
        } else {
            return {
                title: "Thank you for completing the Knowledge, Attitude, and Practices (KAP) Post-Assessment",
                message: `Your participation is valuable in evaluating the learning outcomes achieved through the OSEAC training. The insights gathered will help measure the impact of the program and strengthen child protection initiatives.`,
                instruction: "We appreciate your commitment to ensuring children's safety in digital spaces and encourage you to apply the knowledge and skills gained during this training within your school and community."
            };
        }
    };

    const assessmentData = getAssessmentMessage();

    useEffect(() => {
        const timers = [
            setTimeout(() => setAnimationStep(1), 500),
            setTimeout(() => setAnimationStep(2), 1000),
            setTimeout(() => setAnimationStep(3), 1500),
        ];
        return () => timers.forEach(clearTimeout);
    }, []);

    const handleGoHome = () => {
        router.push('/');
    };

    const copyToClipboard = async () => {
        const text = `I just completed the ${assessmentType} for OSEAC training! Check it out at ${window.location.origin}`;
        try {
            await navigator.clipboard.writeText(text);
            setShowShareDialog(false);
        } catch (err) {
            console.error('Failed to copy text: ', err);
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <ThemeProvider theme={theme}>
            <Box
                sx={{
                    minHeight: '100vh',
                    background: 'linear-gradient(45deg, #4caf50 30%, #8bc34a 90%)',
                    position: 'relative',
                    overflow: 'hidden',
                }}
            >
                {/* Animated Background Elements */}
                <Box
                    sx={{
                        position: 'absolute',
                        top: '10%',
                        left: '10%',
                        width: 100,
                        height: 100,
                        background: 'rgba(255, 255, 255, 0.1)',
                        borderRadius: '50%',
                        animation: `${float} 6s ease-in-out infinite`,
                    }}
                />
                <Box
                    sx={{
                        position: 'absolute',
                        bottom: '20%',
                        left: '20%',
                        width: 80,
                        height: 80,
                        background: 'rgba(255, 255, 255, 0.1)',
                        borderRadius: '50%',
                        animation: `${float} 5s ease-in-out infinite`,
                    }}
                />

                <Container maxWidth="md" sx={{ py: 4, position: 'relative', zIndex: 1 }}>
                    <Fade in={true} timeout={1000}>
                        <Card
                            sx={{
                                background: 'rgba(255, 255, 255, 0.95)',
                                backdropFilter: 'blur(20px)',
                                border: '1px solid rgba(255, 255, 255, 0.2)',
                                mb: 4,
                            }}
                        >
                            <CardContent sx={{ p: 6, textAlign: 'center' }}>
                                <Slide direction="down" in={animationStep >= 1} timeout={600}>
                                    <Avatar
                                        sx={{
                                            width: 120,
                                            height: 120,
                                            mx: 'auto',
                                            mb: 3,
                                            bgcolor: isFirstAttempt ? 'info.main' : 'success.main',
                                            animation: animationStep >= 1 ? `${celebrate} 2s ease-in-out` : 'none',
                                        }}
                                    >
                                        <Celebration sx={{ fontSize: 60 }} />
                                    </Avatar>
                                </Slide>

                                <Fade in={animationStep >= 2} timeout={800}>
                                    <Box>
                                        <Typography
                                            variant="h3"
                                            gutterBottom
                                            sx={{
                                                background: 'linear-gradient(45deg, #4caf50 30%, #8bc34a 90%)',
                                                WebkitBackgroundClip: 'text',
                                                WebkitTextFillColor: 'transparent',
                                                backgroundClip: 'text',
                                                mb: 2,
                                            }}
                                        >
                                            🎉 {assessmentType} Completed!
                                        </Typography>
                                        <Typography variant="h5" color="text.secondary" gutterBottom>
                                            {assessmentData.title}
                                        </Typography>
                                    </Box>
                                </Fade>

                                <Fade in={animationStep >= 3} timeout={1000}>
                                    <Box sx={{ mt: 3, mb: 3 }}>
                                        <Paper
                                            sx={{
                                                p: 3,
                                                background: 'linear-gradient(135deg, #e8f5e8 0%, #f1f8e9 100%)',
                                                border: '2px solid #c8e6c9',
                                                borderRadius: 3,
                                            }}
                                        >
                                            <Typography
                                                variant="body1"
                                                color="text.primary"
                                                paragraph
                                                sx={{ textAlign: 'left', lineHeight: 1.6 }}
                                            >
                                                {assessmentData.message}
                                            </Typography>
                                            <Typography
                                                variant="body1"
                                                color="text.primary"
                                                sx={{ textAlign: 'left', lineHeight: 1.6, fontWeight: 600 }}
                                            >
                                                {assessmentData.instruction}
                                            </Typography>
                                        </Paper>
                                    </Box>
                                </Fade>

                                <Fade in={animationStep >= 3} timeout={1200}>
                                    <Box sx={{ mt: 2, mb: 2 }}>
                                        <Chip
                                            icon={isFirstAttempt ? <TrendingUp /> : <EmojiEvents />}
                                            label={`${assessmentType} - ${isFirstAttempt ? 'Before Training' : 'After Training'}`}
                                            color={isFirstAttempt ? 'info' : 'success'}
                                            variant="filled"
                                            size="large"
                                            sx={{ fontSize: '1rem', py: 2 }}
                                        />
                                    </Box>
                                </Fade>

                                {userData && (
                                    <Fade in={animationStep >= 3} timeout={1200}>
                                        <Box sx={{ mt: 4, mb: 4 }}>
                                            <Grid container spacing={2} justifyContent="center">
                                                <Grid item>
                                                    <Chip
                                                        icon={<Person />}
                                                        label={userData.name}
                                                        color="primary"
                                                        variant="outlined"
                                                        size="medium"
                                                    />
                                                </Grid>
                                                {userData.school && (
                                                    <Grid item>
                                                        <Chip
                                                            icon={<School />}
                                                            label={userData.school}
                                                            color="secondary"
                                                            variant="outlined"
                                                            size="medium"
                                                        />
                                                    </Grid>
                                                )}
                                                <Grid item>
                                                    <Chip
                                                        icon={<Language />}
                                                        label={userData.language}
                                                        color="info"
                                                        variant="outlined"
                                                        size="medium"
                                                    />
                                                </Grid>
                                            </Grid>
                                        </Box>
                                    </Fade>
                                )}
                            </CardContent>
                        </Card>
                    </Fade>

                    <Slide direction="up" in={animationStep >= 3} timeout={1400}>
                        <Card>
                            <CardContent sx={{ p: 4 }}>
                                <Typography variant="h6" gutterBottom textAlign="center" sx={{ mb: 3 }}>
                                    What would you like to do next?
                                </Typography>

                                <Grid container spacing={3} justifyContent="center">
                                    {attemptNum >= 2 && (
                                        <Grid item xs={12} sm={6} md={3}>
                                            <Button
                                                fullWidth
                                                variant="contained"
                                                size="large"
                                                startIcon={<Verified />}
                                                onClick={handleDownloadCertificate}
                                                color="success"
                                                sx={{ py: 2 }}
                                                disabled={certLoading}
                                                style={{ color: 'white' }}
                                            >
                                                {certLoading ? 'Preparing...' : 'Download Certificate'}
                                            </Button>
                                        </Grid>
                                    )}

                                    <Grid item xs={12} sm={6} md={3}>
                                        <Button
                                            fullWidth
                                            variant="outlined"
                                            size="large"
                                            startIcon={<Home />}
                                            onClick={handleGoHome}
                                            sx={{ py: 2 }}
                                        >
                                            Go Home
                                        </Button>
                                    </Grid>
                                </Grid>

                                <Divider sx={{ my: 4 }} />

                                <Box textAlign="center">
                                    <Typography variant="body1" color="text.secondary" paragraph sx={{ mb: 2 }}>
                                        ✅ <strong>Your {assessmentType.toLowerCase()} responses have been saved successfully</strong><br />
                                        {isFirstAttempt ? (
                                            "🎯 Complete the training to take the post-assessment"
                                        ) : (
                                            "🏆 You've completed both pre and post assessments!"
                                        )}
                                    </Typography>
                                </Box>
                            </CardContent>
                        </Card>
                    </Slide>
                </Container>

                <Dialog
                    open={showShareDialog}
                    onClose={() => setShowShareDialog(false)}
                    maxWidth="sm"
                    fullWidth
                    PaperProps={{
                        sx: { borderRadius: 3 }
                    }}
                >
                    <DialogTitle>
                        <Box display="flex" alignItems="center" gap={1}>
                            <Share color="primary" />
                            Share Your Achievement
                        </Box>
                    </DialogTitle>
                    <DialogContent>
                        <Typography paragraph>
                            Congratulations on completing the {assessmentType}! Share your achievement with others:
                        </Typography>
                        <Paper
                            sx={{
                                p: 2,
                                bgcolor: 'grey.100',
                                borderRadius: 2,
                                mb: 2,
                                border: '1px solid',
                                borderColor: 'grey.300'
                            }}
                        >
                            <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                                I just completed the {assessmentType} for OSEAC training!
                                Check it out at {window.location.origin}
                            </Typography>
                        </Paper>
                    </DialogContent>
                    <DialogActions sx={{ p: 3 }}>
                        <Button
                            onClick={() => setShowShareDialog(false)}
                            variant="outlined"
                        >
                            Close
                        </Button>
                        <Button
                            onClick={copyToClipboard}
                            variant="contained"
                            startIcon={<Share />}
                        >
                            Copy Link
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </ThemeProvider>
    );
}

export default function ThankYou() {
    return (
        <Suspense fallback={
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
                <CircularProgress />
            </Box>
        }>
            <ThankYouContent />
        </Suspense>
    );
}
