import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Divider,
  LinearProgress,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  TextField,
  Paper,
  Tabs,
  Tab
} from '@mui/material';
import { 
  PlayArrow as PlayIcon, 
  Settings as SettingsIcon,
  History as HistoryIcon
} from '@mui/icons-material';
import { runAgent, runFullWorkflow, runCrewAIWorkflow } from '../services/api';

const agents = [
  {
    id: 'application-agent',
    name: 'Application Agent',
    description: 'Processes new applications and sends quiz invitations to candidates.',
    details: 'This agent queries the database for students with stage="applied", sends quiz invitation emails, and updates their stage to "quiz_sent".',
    inputs: ['Students with stage="applied"'],
    outputs: ['Students with stage="quiz_sent"', 'Email logs'],
    status: 'idle',
    lastRun: '2025-09-28T10:30:00Z',
    processed: 12,
    config: {
      batch_size: 10,
      retry_count: 3
    }
  },
  {
    id: 'quiz-generator-agent',
    name: 'Quiz Generator Agent',
    description: 'Generates personalized quizzes for applicants using OpenAI.',
    details: 'This agent queries students with stage="quiz_sent", generates quiz questions using OpenAI, sends emails with quiz links, and updates stages to "quiz_active".',
    inputs: ['Students with stage="quiz_sent"'],
    outputs: ['Quiz assignments', 'Students with stage="quiz_active"', 'Email logs'],
    status: 'idle',
    lastRun: '2025-09-28T11:15:00Z',
    processed: 8,
    config: {
      questions_count: 15,
      time_limit_minutes: 30,
      openai_model: 'gpt-4'
    }
  },
  {
    id: 'quiz-evaluator-agent',
    name: 'Quiz Evaluator Agent',
    description: 'Evaluates quiz responses and determines next steps for candidates.',
    details: 'This agent evaluates quiz responses, calculates scores, and updates student stages to either "video_requested" (if passed) or "quiz_rejected" (if failed).',
    inputs: ['Students with stage="quiz_active"', 'Quiz responses'],
    outputs: ['Students with updated stages and scores', 'Email logs'],
    status: 'idle',
    lastRun: '2025-09-28T12:00:00Z',
    processed: 5,
    config: {
      passing_threshold: 70,
      top_percentage: 10,
      openai_model: 'gpt-4'
    }
  },
  {
    id: 'video-submission-agent',
    name: 'Video Submission Agent',
    description: 'Manages video submission process for qualified candidates.',
    details: 'This agent creates secure upload links for video submissions and sends instructions to candidates who passed the quiz stage.',
    inputs: ['Students with stage="video_requested"'],
    outputs: ['Upload links', 'Students with stage="video_pending"', 'Email logs'],
    status: 'idle',
    lastRun: '2025-09-28T13:30:00Z',
    processed: 3,
    config: {
      video_length_seconds: 60,
      expiry_hours: 48
    }
  },
  {
    id: 'transcriber-agent',
    name: 'Transcriber Agent',
    description: 'Transcribes video submissions using OpenAI.',
    details: 'This agent downloads submitted videos, transcribes them using OpenAI, and stores the transcriptions for evaluation.',
    inputs: ['Students with stage="video_pending"', 'Video submissions'],
    outputs: ['Video transcriptions', 'Students with stage="transcribed"'],
    status: 'idle',
    lastRun: '2025-09-28T14:45:00Z',
    processed: 2,
    config: {
      confidence_threshold: 0.7,
      openai_model: 'whisper-1'
    }
  },
  {
    id: 'video-scoring-agent',
    name: 'Video Scoring Agent',
    description: 'Evaluates video transcripts and scores candidates.',
    details: 'This agent scores video transcripts based on content, clarity, enthusiasm, and specificity, then updates student stages.',
    inputs: ['Students with stage="transcribed"', 'Video transcriptions'],
    outputs: ['Video scores', 'Students with updated stages'],
    status: 'idle',
    lastRun: '2025-09-28T15:30:00Z',
    processed: 2,
    config: {
      passing_threshold: 75,
      top_percentage: 3,
      openai_model: 'gpt-4'
    }
  },
  {
    id: 'final-notification-agent',
    name: 'Final Notification Agent',
    description: 'Sends final notifications to candidates.',
    details: 'This agent sends interview invitations to qualified candidates and rejection notices to those who did not pass the video evaluation.',
    inputs: ['Students with stage="qualified" or "video_rejected"'],
    outputs: ['Students with stage="interview_ready" or final status', 'Email logs'],
    status: 'idle',
    lastRun: '2025-09-28T16:15:00Z',
    processed: 2,
    config: {
      interview_template_id: 'interview_invite',
      rejection_template_id: 'final_rejection'
    }
  }
];

const mockRunHistory = [
  { id: 1, agent_id: 'application-agent', timestamp: '2025-09-28T10:30:00Z', status: 'completed', processed: 12, duration_seconds: 45 },
  { id: 2, agent_id: 'quiz-generator-agent', timestamp: '2025-09-28T11:15:00Z', status: 'completed', processed: 8, duration_seconds: 120 },
  { id: 3, agent_id: 'quiz-evaluator-agent', timestamp: '2025-09-28T12:00:00Z', status: 'completed', processed: 5, duration_seconds: 90 },
  { id: 4, agent_id: 'video-submission-agent', timestamp: '2025-09-28T13:30:00Z', status: 'completed', processed: 3, duration_seconds: 30 },
  { id: 5, agent_id: 'transcriber-agent', timestamp: '2025-09-28T14:45:00Z', status: 'completed', processed: 2, duration_seconds: 180 },
  { id: 6, agent_id: 'video-scoring-agent', timestamp: '2025-09-28T15:30:00Z', status: 'completed', processed: 2, duration_seconds: 60 },
  { id: 7, agent_id: 'final-notification-agent', timestamp: '2025-09-28T16:15:00Z', status: 'completed', processed: 2, duration_seconds: 15 }
];

const Agents = () => {
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState({});
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [runningWorkflow, setRunningWorkflow] = useState(false);

  const handleOpenAgent = (agent) => {
    setSelectedAgent(agent);
    setTabValue(0);
  };

  const handleCloseAgent = () => {
    setSelectedAgent(null);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleRunAgent = async (agentId) => {
    setLoading(prev => ({ ...prev, [agentId]: true }));
    setError(null);
    setSuccess(null);
    
    try {
      await runAgent(agentId);
      setSuccess(`${agentId} ran successfully!`);
    } catch (err) {
      setError(`Failed to run ${agentId}: ${err.message}`);
    } finally {
      setLoading(prev => ({ ...prev, [agentId]: false }));
    }
  };

  const handleRunFullWorkflow = async (useCrewAI = false) => {
    setRunningWorkflow(true);
    setError(null);
    setSuccess(null);
    
    try {
      if (useCrewAI) {
        await runCrewAIWorkflow();
        setSuccess('CrewAI workflow ran successfully!');
      } else {
        await runFullWorkflow();
        setSuccess('Full workflow ran successfully!');
      }
    } catch (err) {
      setError(`Failed to run workflow: ${err.message}`);
    } finally {
      setRunningWorkflow(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'running':
        return 'warning';
      case 'completed':
        return 'success';
      case 'failed':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Agent Management
        </Typography>
        <Box>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={() => handleRunFullWorkflow(false)}
            disabled={runningWorkflow}
            sx={{ mr: 2 }}
          >
            Run Full Workflow
          </Button>
          <Button 
            variant="outlined" 
            color="primary" 
            onClick={() => handleRunFullWorkflow(true)}
            disabled={runningWorkflow}
          >
            Run CrewAI Workflow
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        {agents.map((agent) => (
          <Grid item xs={12} sm={6} md={4} key={agent.id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">{agent.name}</Typography>
                  <Chip 
                    label={loading[agent.id] ? 'Running' : agent.status.charAt(0).toUpperCase() + agent.status.slice(1)} 
                    color={loading[agent.id] ? 'warning' : getStatusColor(agent.status)} 
                    size="small"
                    variant={agent.status === 'idle' && !loading[agent.id] ? 'outlined' : 'filled'}
                  />
                </Box>
                
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {agent.description}
                </Typography>
                
                {loading[agent.id] && <LinearProgress sx={{ mb: 2 }} />}
                
                <Divider sx={{ my: 2 }} />
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">Last run:</Typography>
                  <Typography variant="body2">{formatDate(agent.lastRun)}</Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">Processed:</Typography>
                  <Typography variant="body2">{agent.processed} items</Typography>
                </Box>
              </CardContent>
              
              <Box sx={{ p: 2, pt: 0, display: 'flex', justifyContent: 'space-between' }}>
                <Button 
                  variant="outlined" 
                  size="small"
                  startIcon={<SettingsIcon />}
                  onClick={() => handleOpenAgent(agent)}
                >
                  Details
                </Button>
                <Button 
                  variant="contained" 
                  color="primary" 
                  size="small"
                  startIcon={<PlayIcon />}
                  onClick={() => handleRunAgent(agent.id)}
                  disabled={loading[agent.id]}
                >
                  Run Agent
                </Button>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Agent Details Dialog */}
      <Dialog
        open={!!selectedAgent}
        onClose={handleCloseAgent}
        maxWidth="md"
        fullWidth
      >
        {selectedAgent && (
          <>
            <DialogTitle>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {selectedAgent.name}
                <Chip 
                  label={loading[selectedAgent.id] ? 'Running' : selectedAgent.status.charAt(0).toUpperCase() + selectedAgent.status.slice(1)} 
                  color={loading[selectedAgent.id] ? 'warning' : getStatusColor(selectedAgent.status)} 
                  size="small"
                />
              </Box>
            </DialogTitle>
            <DialogContent>
              <Paper sx={{ mb: 2 }}>
                <Tabs value={tabValue} onChange={handleTabChange} centered>
                  <Tab label="Details" />
                  <Tab label="Configuration" />
                  <Tab label="Run History" />
                </Tabs>
              </Paper>

              {/* Details Tab */}
              {tabValue === 0 && (
                <>
                  <DialogContentText sx={{ mb: 2 }}>
                    {selectedAgent.details}
                  </DialogContentText>
                  
                  <Typography variant="subtitle2" sx={{ mt: 3, mb: 1 }}>Inputs</Typography>
                  <Box sx={{ mb: 2 }}>
                    {selectedAgent.inputs.map((input, index) => (
                      <Chip 
                        key={index} 
                        label={input} 
                        variant="outlined" 
                        size="small" 
                        sx={{ mr: 1, mb: 1 }} 
                      />
                    ))}
                  </Box>
                  
                  <Typography variant="subtitle2" sx={{ mt: 3, mb: 1 }}>Outputs</Typography>
                  <Box sx={{ mb: 2 }}>
                    {selectedAgent.outputs.map((output, index) => (
                      <Chip 
                        key={index} 
                        label={output} 
                        variant="outlined" 
                        size="small" 
                        sx={{ mr: 1, mb: 1 }} 
                      />
                    ))}
                  </Box>
                  
                  <Typography variant="subtitle2" sx={{ mt: 3, mb: 1 }}>Statistics</Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                        <Typography variant="caption" color="text.secondary">Last Run</Typography>
                        <Typography variant="body2" fontWeight="bold">
                          {formatDate(selectedAgent.lastRun)}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                        <Typography variant="caption" color="text.secondary">Processed</Typography>
                        <Typography variant="body2" fontWeight="bold">
                          {selectedAgent.processed} items
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                        <Typography variant="caption" color="text.secondary">Success Rate</Typography>
                        <Typography variant="body2" fontWeight="bold">
                          100%
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                        <Typography variant="caption" color="text.secondary">Avg. Duration</Typography>
                        <Typography variant="body2" fontWeight="bold">
                          45s
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </>
              )}

              {/* Configuration Tab */}
              {tabValue === 1 && (
                <Box sx={{ mt: 2 }}>
                  {Object.entries(selectedAgent.config).map(([key, value]) => (
                    <TextField
                      key={key}
                      label={key.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      value={value}
                      fullWidth
                      margin="normal"
                      variant="outlined"
                      InputProps={{
                        readOnly: true,
                      }}
                    />
                  ))}
                </Box>
              )}

              {/* Run History Tab */}
              {tabValue === 2 && (
                <Box sx={{ mt: 2 }}>
                  {mockRunHistory
                    .filter(history => history.agent_id === selectedAgent.id)
                    .map((history) => (
                      <Box 
                        key={history.id} 
                        sx={{ 
                          p: 2, 
                          mb: 2, 
                          border: '1px solid', 
                          borderColor: 'divider',
                          borderRadius: 1
                        }}
                      >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="subtitle2">
                            Run #{history.id}
                          </Typography>
                          <Chip 
                            label={history.status.charAt(0).toUpperCase() + history.status.slice(1)} 
                            color={getStatusColor(history.status)} 
                            size="small"
                          />
                        </Box>
                        <Box sx={{ display: 'flex', gap: 3, mb: 1 }}>
                          <Box>
                            <Typography variant="caption" color="text.secondary">Timestamp</Typography>
                            <Typography variant="body2">{formatDate(history.timestamp)}</Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" color="text.secondary">Processed</Typography>
                            <Typography variant="body2">{history.processed} items</Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" color="text.secondary">Duration</Typography>
                            <Typography variant="body2">{history.duration_seconds}s</Typography>
                          </Box>
                        </Box>
                      </Box>
                    ))}
                </Box>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseAgent}>Close</Button>
              <Button 
                variant="contained" 
                color="primary"
                startIcon={<PlayIcon />}
                onClick={() => handleRunAgent(selectedAgent.id)}
                disabled={loading[selectedAgent.id]}
              >
                Run Agent
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default Agents;

