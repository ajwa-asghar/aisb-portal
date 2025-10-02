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
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon,
  Send as SendIcon,
  CheckCircle as CheckCircleIcon,
  Assignment as AssignmentIcon
} from '@mui/icons-material';
import { getQuizzes, runAgent } from '../services/api';

const Quizzes = () => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [openQuizDialog, setOpenQuizDialog] = useState(false);
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const [evaluatingQuiz, setEvaluatingQuiz] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  const fetchQuizzes = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getQuizzes();
      setQuizzes(response.quizzes || []);
    } catch (err) {
      setError('Failed to fetch quizzes. Please try again.');
      console.error('Error fetching quizzes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateQuizzes = async () => {
    setGeneratingQuiz(true);
    setError(null);
    setSuccessMessage(null);
    
    try {
      const response = await runAgent('quiz-generator-agent');
      setSuccessMessage(`Successfully generated quizzes for ${response.processed} students.`);
      fetchQuizzes();
    } catch (err) {
      setError('Failed to generate quizzes. Please try again.');
      console.error('Error generating quizzes:', err);
    } finally {
      setGeneratingQuiz(false);
    }
  };

  const handleEvaluateQuizzes = async () => {
    setEvaluatingQuiz(true);
    setError(null);
    setSuccessMessage(null);
    
    try {
      const response = await runAgent('quiz-evaluator-agent');
      setSuccessMessage(`Successfully evaluated quizzes for ${response.processed} students.`);
      fetchQuizzes();
    } catch (err) {
      setError('Failed to evaluate quizzes. Please try again.');
      console.error('Error evaluating quizzes:', err);
    } finally {
      setEvaluatingQuiz(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleViewQuiz = (quiz) => {
    setSelectedQuiz(quiz);
    setOpenQuizDialog(true);
  };

  const handleCloseQuizDialog = () => {
    setOpenQuizDialog(false);
  };

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const renderQuizDialog = () => {
    if (!selectedQuiz) return null;

    return (
      <Dialog 
        open={openQuizDialog} 
        onClose={handleCloseQuizDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">Quiz for {selectedQuiz.student_name}</Typography>
            <Chip 
              label={selectedQuiz.status.toUpperCase()} 
              color={selectedQuiz.status === 'sent' ? 'info' : selectedQuiz.status === 'active' ? 'warning' : 'success'} 
              size="small"
            />
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {selectedQuiz.questions.map((question, index) => (
            <Box key={question.id} sx={{ mb: 4 }}>
              <Typography variant="subtitle1" fontWeight={500} gutterBottom>
                {index + 1}. {question.question}
              </Typography>
              <FormControl component="fieldset" sx={{ ml: 2 }}>
                <RadioGroup>
                  {question.options.map((option, optIndex) => (
                    <FormControlLabel 
                      key={optIndex}
                      value={optIndex.toString()}
                      control={<Radio />}
                      label={option}
                      checked={optIndex === question.correct_answer}
                      disabled
                    />
                  ))}
                </RadioGroup>
              </FormControl>
              {optIndex => optIndex === question.correct_answer && (
                <Box sx={{ mt: 1, ml: 2, display: 'flex', alignItems: 'center' }}>
                  <CheckCircleIcon color="success" fontSize="small" sx={{ mr: 1 }} />
                  <Typography variant="body2" color="success.main">
                    Correct answer
                  </Typography>
                </Box>
              )}
            </Box>
          ))}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseQuizDialog}>Close</Button>
          <Button 
            variant="contained" 
            color="primary"
            startIcon={<SendIcon />}
          >
            Send Quiz
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  const renderQuizTable = (status) => {
    const filteredQuizzes = quizzes.filter(quiz => quiz.status === status);
    
    if (filteredQuizzes.length === 0) {
      return (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="body1" color="text.secondary">
            No quizzes found with status: {status}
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
              <TableCell sx={{ fontWeight: 'bold' }}>Questions</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Created</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }} align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredQuizzes.map((quiz) => (
              <TableRow key={quiz.id}>
                <TableCell>{quiz.student_name}</TableCell>
                <TableCell>{quiz.student_id}</TableCell>
                <TableCell>{quiz.questions.length} questions</TableCell>
                <TableCell>{new Date(quiz.created_at).toLocaleString()}</TableCell>
                <TableCell align="center">
                  <IconButton 
                    color="primary" 
                    onClick={() => handleViewQuiz(quiz)}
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
        Quiz Management
      </Typography>

      {successMessage && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccessMessage(null)}>
          {successMessage}
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%', borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <AssignmentIcon color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6" fontWeight={500}>
                    Quiz Generator
                  </Typography>
                </Box>
                <Button 
                  variant="contained" 
                  color="primary"
                  startIcon={generatingQuiz ? <CircularProgress size={20} color="inherit" /> : <RefreshIcon />}
                  onClick={handleGenerateQuizzes}
                  disabled={generatingQuiz}
                  sx={{ borderRadius: 2 }}
                >
                  {generatingQuiz ? 'Generating...' : 'Generate Quizzes'}
                </Button>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Generate AI-powered quizzes for students who have applied to the program.
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Total Quizzes:</Typography>
                <Typography variant="body2" fontWeight={500}>{quizzes.length}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Sent:</Typography>
                <Typography variant="body2" fontWeight={500}>
                  {quizzes.filter(q => q.status === 'sent').length}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">Active:</Typography>
                <Typography variant="body2" fontWeight={500}>
                  {quizzes.filter(q => q.status === 'active').length}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%', borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <CheckCircleIcon color="success" sx={{ mr: 1 }} />
                  <Typography variant="h6" fontWeight={500}>
                    Quiz Evaluator
                  </Typography>
                </Box>
                <Button 
                  variant="contained" 
                  color="success"
                  startIcon={evaluatingQuiz ? <CircularProgress size={20} color="inherit" /> : <RefreshIcon />}
                  onClick={handleEvaluateQuizzes}
                  disabled={evaluatingQuiz}
                  sx={{ borderRadius: 2 }}
                >
                  {evaluatingQuiz ? 'Evaluating...' : 'Evaluate Quizzes'}
                </Button>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Evaluate quiz responses and determine which students qualify for the next stage.
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Pending Evaluation:</Typography>
                <Typography variant="body2" fontWeight={500}>
                  {quizzes.filter(q => q.status === 'active').length}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Evaluated:</Typography>
                <Typography variant="body2" fontWeight={500}>
                  {quizzes.filter(q => q.status === 'completed').length}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">Pass Rate:</Typography>
                <Typography variant="body2" fontWeight={500}>
                  75%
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
          <Tab label="All Quizzes" />
          <Tab label="Sent" />
          <Tab label="Active" />
          <Tab label="Completed" />
        </Tabs>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {tabValue === 0 && renderQuizTable('')}
          {tabValue === 1 && renderQuizTable('sent')}
          {tabValue === 2 && renderQuizTable('active')}
          {tabValue === 3 && renderQuizTable('completed')}
        </>
      )}

      {renderQuizDialog()}
    </Box>
  );
};

export default Quizzes;
