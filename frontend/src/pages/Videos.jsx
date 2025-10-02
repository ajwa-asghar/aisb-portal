import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Tabs,
  Tab,
  Divider,
  CircularProgress,
  Alert,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon,
  Send as SendIcon,
  Videocam as VideocamIcon,
  Assessment as AssessmentIcon,
  Upload as UploadIcon,
  Link as LinkIcon,
  ContentCopy as ContentCopyIcon
} from '@mui/icons-material';
import { runAgent } from '../services/api';

const Videos = () => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [runningAgent, setRunningAgent] = useState({
    submission: false,
    transcriber: false,
    scoring: false
  });
  
  // Mock video data
  const [videos, setVideos] = useState([
    {
      id: '1',
      student_name: 'Student A',
      student_id: 'studenta@example.com',
      video_url: 'https://example.com/video1.mp4',
      upload_date: '2025-09-28T14:30:00Z',
      status: 'pending',
      transcript: null,
      score: null
    },
    {
      id: '2',
      student_name: 'Student B',
      student_id: 'studentb@example.com',
      video_url: 'https://example.com/video2.mp4',
      upload_date: '2025-09-28T15:45:00Z',
      status: 'transcribed',
      transcript: 'Hello, my name is Student B and I am applying for the AI Skill Bridge program. I have experience with Python, machine learning, and natural language processing. I believe my skills would be a great fit for this program because...',
      score: null
    },
    {
      id: '3',
      student_name: 'Student C',
      student_id: 'studentc@example.com',
      video_url: 'https://example.com/video3.mp4',
      upload_date: '2025-09-27T10:15:00Z',
      status: 'scored',
      transcript: 'Hi there, I\'m Student C. I\'m excited to apply for the AI Skill Bridge program. I have been working with AI models for the past two years, focusing on computer vision and reinforcement learning...',
      score: 85
    }
  ]);
  
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [openVideoDialog, setOpenVideoDialog] = useState(false);
  const [openLinkDialog, setOpenLinkDialog] = useState(false);
  const [generatedLink, setGeneratedLink] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleViewVideo = (video) => {
    setSelectedVideo(video);
    setOpenVideoDialog(true);
  };

  const handleCloseVideoDialog = () => {
    setOpenVideoDialog(false);
  };

  const handleCloseLinkDialog = () => {
    setOpenLinkDialog(false);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(generatedLink);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleRunAgent = async (agentType) => {
    setRunningAgent(prev => ({ ...prev, [agentType]: true }));
    setError(null);
    setSuccessMessage(null);
    
    try {
      let agentId;
      switch (agentType) {
        case 'submission':
          agentId = 'video-submission-agent';
          break;
        case 'transcriber':
          agentId = 'transcriber-agent';
          break;
        case 'scoring':
          agentId = 'video-scoring-agent';
          break;
        default:
          throw new Error('Invalid agent type');
      }
      
      const response = await runAgent(agentId);
      
      // Update UI based on agent response
      if (agentType === 'submission') {
        setGeneratedLink('https://aiskillbridge.com/upload/student123');
        setOpenLinkDialog(true);
      }
      
      setSuccessMessage(response.message || `${agentId} ran successfully!`);
      
      // Simulate data update
      if (agentType === 'transcriber' && videos.some(v => v.status === 'pending')) {
        const updatedVideos = [...videos];
        const pendingVideo = updatedVideos.find(v => v.status === 'pending');
        if (pendingVideo) {
          pendingVideo.status = 'transcribed';
          pendingVideo.transcript = 'This is a mock transcript generated for the video submission. The student discusses their background in AI and machine learning, their projects, and why they are interested in the AI Skill Bridge program.';
          setVideos(updatedVideos);
        }
      }
      
      if (agentType === 'scoring' && videos.some(v => v.status === 'transcribed')) {
        const updatedVideos = [...videos];
        const transcribedVideo = updatedVideos.find(v => v.status === 'transcribed');
        if (transcribedVideo) {
          transcribedVideo.status = 'scored';
          transcribedVideo.score = 88;
          setVideos(updatedVideos);
        }
      }
      
    } catch (err) {
      setError(`Failed to run ${agentType} agent. Please try again.`);
      console.error(`Error running ${agentType} agent:`, err);
    } finally {
      setRunningAgent(prev => ({ ...prev, [agentType]: false }));
    }
  };

  const renderVideoDialog = () => {
    if (!selectedVideo) return null;

    return (
      <Dialog 
        open={openVideoDialog} 
        onClose={handleCloseVideoDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">Video Submission: {selectedVideo.student_name}</Typography>
            <Chip 
              label={selectedVideo.status.toUpperCase()} 
              color={
                selectedVideo.status === 'pending' ? 'warning' : 
                selectedVideo.status === 'transcribed' ? 'info' : 'success'
              } 
              size="small"
            />
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" gutterBottom>Video URL</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <TextField
                fullWidth
                value={selectedVideo.video_url}
                InputProps={{
                  readOnly: true,
                }}
                size="small"
                sx={{ mr: 1 }}
              />
              <IconButton size="small">
                <ContentCopyIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>
          
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" gutterBottom>Upload Date</Typography>
            <Typography variant="body2">
              {new Date(selectedVideo.upload_date).toLocaleString()}
            </Typography>
          </Box>
          
          {selectedVideo.transcript && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom>Transcript</Typography>
              <Paper variant="outlined" sx={{ p: 2, backgroundColor: 'background.default' }}>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                  {selectedVideo.transcript}
                </Typography>
              </Paper>
            </Box>
          )}
          
          {selectedVideo.score !== null && (
            <Box>
              <Typography variant="subtitle2" gutterBottom>Score</Typography>
              <Typography variant="h4" color={selectedVideo.score >= 70 ? 'success.main' : 'error.main'}>
                {selectedVideo.score}/100
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseVideoDialog}>Close</Button>
          {selectedVideo.status === 'pending' && (
            <Button 
              variant="contained" 
              color="primary"
              startIcon={<RefreshIcon />}
              onClick={() => handleRunAgent('transcriber')}
            >
              Transcribe Video
            </Button>
          )}
          {selectedVideo.status === 'transcribed' && (
            <Button 
              variant="contained" 
              color="primary"
              startIcon={<AssessmentIcon />}
              onClick={() => handleRunAgent('scoring')}
            >
              Score Video
            </Button>
          )}
        </DialogActions>
      </Dialog>
    );
  };

  const renderLinkDialog = () => {
    return (
      <Dialog 
        open={openLinkDialog} 
        onClose={handleCloseLinkDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6">Video Upload Link Generated</Typography>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 3 }}>
            Share this link with the student to allow them to upload their video submission:
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <TextField
              fullWidth
              value={generatedLink}
              InputProps={{
                readOnly: true,
                startAdornment: (
                  <LinkIcon color="action" sx={{ mr: 1 }} />
                ),
              }}
              sx={{ mr: 1 }}
            />
            <Button 
              variant="outlined"
              startIcon={<ContentCopyIcon />}
              onClick={handleCopyLink}
            >
              {copySuccess ? 'Copied!' : 'Copy'}
            </Button>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseLinkDialog}>Close</Button>
          <Button 
            variant="contained" 
            color="primary"
            startIcon={<SendIcon />}
          >
            Send Email
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  const renderVideoTable = (status) => {
    const filteredVideos = status ? videos.filter(video => video.status === status) : videos;
    
    if (filteredVideos.length === 0) {
      return (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="body1" color="text.secondary">
            No videos found {status ? `with status: ${status}` : ''}
          </Typography>
        </Box>
      );
    }
    
    return (
      <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Student</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Upload Date</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Score</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }} align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredVideos.map((video) => (
              <TableRow key={video.id}>
                <TableCell>{video.student_name}</TableCell>
                <TableCell>{video.student_id}</TableCell>
                <TableCell>
                  <Chip 
                    label={video.status.toUpperCase()} 
                    color={
                      video.status === 'pending' ? 'warning' : 
                      video.status === 'transcribed' ? 'info' : 'success'
                    } 
                    size="small"
                  />
                </TableCell>
                <TableCell>{new Date(video.upload_date).toLocaleDateString()}</TableCell>
                <TableCell>{video.score !== null ? video.score : '-'}</TableCell>
                <TableCell align="center">
                  <IconButton 
                    color="primary" 
                    onClick={() => handleViewVideo(video)}
                    size="small"
                  >
                    <VisibilityIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  return (
    <Box sx={{ pb: 4 }} className="fade-in">
      <Typography variant="h4" component="h1" gutterBottom fontWeight="500" sx={{ mb: 3 }}>
        Video Submissions
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%', borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <UploadIcon color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6" fontWeight={500}>
                    Video Submission
                  </Typography>
                </Box>
                <Button 
                  variant="contained" 
                  color="primary"
                  startIcon={runningAgent.submission ? <CircularProgress size={20} color="inherit" /> : <RefreshIcon />}
                  onClick={() => handleRunAgent('submission')}
                  disabled={runningAgent.submission}
                  sx={{ borderRadius: 2 }}
                >
                  {runningAgent.submission ? 'Running...' : 'Generate Links'}
                </Button>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Generate upload links for students who have passed the quiz evaluation.
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Eligible Students:</Typography>
                <Typography variant="body2" fontWeight={500}>3</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Links Generated:</Typography>
                <Typography variant="body2" fontWeight={500}>3</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">Videos Submitted:</Typography>
                <Typography variant="body2" fontWeight={500}>{videos.length}</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%', borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <VideocamIcon color="warning" sx={{ mr: 1 }} />
                  <Typography variant="h6" fontWeight={500}>
                    Transcriber
                  </Typography>
                </Box>
                <Button 
                  variant="contained" 
                  color="warning"
                  startIcon={runningAgent.transcriber ? <CircularProgress size={20} color="inherit" /> : <RefreshIcon />}
                  onClick={() => handleRunAgent('transcriber')}
                  disabled={runningAgent.transcriber}
                  sx={{ borderRadius: 2 }}
                >
                  {runningAgent.transcriber ? 'Running...' : 'Transcribe Videos'}
                </Button>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Transcribe submitted videos using OpenAI's transcription service.
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Pending Transcription:</Typography>
                <Typography variant="body2" fontWeight={500}>
                  {videos.filter(v => v.status === 'pending').length}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Transcribed:</Typography>
                <Typography variant="body2" fontWeight={500}>
                  {videos.filter(v => v.status === 'transcribed' || v.status === 'scored').length}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">Success Rate:</Typography>
                <Typography variant="body2" fontWeight={500}>100%</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%', borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <AssessmentIcon color="success" sx={{ mr: 1 }} />
                  <Typography variant="h6" fontWeight={500}>
                    Video Scoring
                  </Typography>
                </Box>
                <Button 
                  variant="contained" 
                  color="success"
                  startIcon={runningAgent.scoring ? <CircularProgress size={20} color="inherit" /> : <RefreshIcon />}
                  onClick={() => handleRunAgent('scoring')}
                  disabled={runningAgent.scoring}
                  sx={{ borderRadius: 2 }}
                >
                  {runningAgent.scoring ? 'Running...' : 'Score Videos'}
                </Button>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Evaluate video transcripts and score candidates based on their responses.
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Pending Scoring:</Typography>
                <Typography variant="body2" fontWeight={500}>
                  {videos.filter(v => v.status === 'transcribed').length}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Scored:</Typography>
                <Typography variant="body2" fontWeight={500}>
                  {videos.filter(v => v.status === 'scored').length}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">Average Score:</Typography>
                <Typography variant="body2" fontWeight={500}>
                  {videos.filter(v => v.score !== null).length > 0 
                    ? Math.round(videos.filter(v => v.score !== null).reduce((acc, v) => acc + v.score, 0) / videos.filter(v => v.score !== null).length) 
                    : '-'}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box sx={{ mb: 3 }}>
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label="All Videos" />
          <Tab label="Pending" />
          <Tab label="Transcribed" />
          <Tab label="Scored" />
        </Tabs>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {tabValue === 0 && renderVideoTable('')}
          {tabValue === 1 && renderVideoTable('pending')}
          {tabValue === 2 && renderVideoTable('transcribed')}
          {tabValue === 3 && renderVideoTable('scored')}
        </>
      )}

      {renderVideoDialog()}
      {renderLinkDialog()}

      <Snackbar 
        open={!!successMessage} 
        autoHideDuration={6000} 
        onClose={() => setSuccessMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={() => setSuccessMessage(null)} severity="success" sx={{ width: '100%' }}>
          {successMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Videos;
