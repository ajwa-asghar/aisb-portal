import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  TextField,
  InputAdornment,
  Card,
  CardContent,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  useTheme,
  alpha,
  IconButton,
  Tooltip
} from '@mui/material';
import { 
  Search as SearchIcon,
  FilterList as FilterIcon,
  MoreVert as MoreVertIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon
} from '@mui/icons-material';

// Mock data for students
const mockStudents = [
  {
    id: '1',
    name: 'Test Admin',
    email: 'ajwaasghar22@gmail.com',
    stage: 'applied',
    score_quiz: null,
    score_video: null,
    created_at: '2025-09-28T10:00:00Z'
  },
  {
    id: '2',
    name: 'Student A',
    email: 'studenta@example.com',
    stage: 'quiz_sent',
    score_quiz: null,
    score_video: null,
    created_at: '2025-09-28T10:05:00Z'
  },
  {
    id: '3',
    name: 'Student B',
    email: 'studentb@example.com',
    stage: 'quiz_active',
    score_quiz: null,
    score_video: null,
    created_at: '2025-09-28T10:10:00Z'
  },
  {
    id: '4',
    name: 'Student C',
    email: 'studentc@example.com',
    stage: 'video_requested',
    score_quiz: 85,
    score_video: null,
    created_at: '2025-09-27T14:30:00Z'
  },
  {
    id: '5',
    name: 'Student D',
    email: 'studentd@example.com',
    stage: 'video_pending',
    score_quiz: 92,
    score_video: null,
    created_at: '2025-09-27T11:20:00Z'
  },
  {
    id: '6',
    name: 'Student E',
    email: 'studente@example.com',
    stage: 'transcribed',
    score_quiz: 88,
    score_video: null,
    created_at: '2025-09-26T16:45:00Z'
  },
  {
    id: '7',
    name: 'Student F',
    email: 'studentf@example.com',
    stage: 'qualified',
    score_quiz: 95,
    score_video: 90,
    created_at: '2025-09-26T09:15:00Z'
  },
  {
    id: '8',
    name: 'Student G',
    email: 'studentg@example.com',
    stage: 'interview_ready',
    score_quiz: 98,
    score_video: 95,
    created_at: '2025-09-25T13:40:00Z'
  },
  {
    id: '9',
    name: 'Student H',
    email: 'studenth@example.com',
    stage: 'quiz_rejected',
    score_quiz: 65,
    score_video: null,
    created_at: '2025-09-25T10:30:00Z'
  },
  {
    id: '10',
    name: 'Student I',
    email: 'studenti@example.com',
    stage: 'video_rejected',
    score_quiz: 82,
    score_video: 60,
    created_at: '2025-09-24T14:20:00Z'
  }
];

const stageLabels = {
  applied: 'Applied',
  quiz_sent: 'Quiz Sent',
  quiz_active: 'Quiz Active',
  video_requested: 'Video Requested',
  video_pending: 'Video Pending',
  transcribed: 'Transcribed',
  qualified: 'Qualified',
  interview_ready: 'Interview Ready',
  quiz_rejected: 'Quiz Rejected',
  video_rejected: 'Video Rejected'
};

const stageColors = {
  applied: 'default',
  quiz_sent: 'info',
  quiz_active: 'info',
  video_requested: 'warning',
  video_pending: 'warning',
  transcribed: 'warning',
  qualified: 'success',
  interview_ready: 'success',
  quiz_rejected: 'error',
  video_rejected: 'error'
};

const Students = () => {
  const theme = useTheme();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState('');

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  const handleStageFilterChange = (event) => {
    setStageFilter(event.target.value);
    setPage(0);
  };

  const filteredStudents = mockStudents.filter(student => {
    const matchesSearch = 
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStage = stageFilter === '' || student.stage === stageFilter;
    
    return matchesSearch && matchesStage;
  });

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <Box sx={{ pb: 4 }} className="fade-in">
      <Typography variant="h4" component="h1" gutterBottom fontWeight="500" sx={{ mb: 3 }}>
        Student Management
      </Typography>

      <Card sx={{ mb: 4, borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
        <CardContent sx={{ p: 3 }}>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={5}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Search by name or email"
                value={searchTerm}
                onChange={handleSearchChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                  sx: { borderRadius: 2 }
                }}
              />
            </Grid>
            <Grid item xs={12} md={5}>
              <FormControl fullWidth variant="outlined">
                <InputLabel id="stage-filter-label">Filter by Stage</InputLabel>
                <Select
                  labelId="stage-filter-label"
                  id="stage-filter"
                  value={stageFilter}
                  onChange={handleStageFilterChange}
                  label="Filter by Stage"
                  sx={{ borderRadius: 2 }}
                  startAdornment={
                    <InputAdornment position="start">
                      <FilterIcon sx={{ color: 'action.active', ml: 1 }} />
                    </InputAdornment>
                  }
                >
                  <MenuItem value="">
                    <em>All Stages</em>
                  </MenuItem>
                  {Object.entries(stageLabels).map(([value, label]) => (
                    <MenuItem key={value} value={value}>
                      {label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <Button 
                variant="contained" 
                color="primary" 
                fullWidth
                sx={{ 
                  height: '56px',
                  borderRadius: 2,
                  boxShadow: 2,
                  '&:hover': {
                    boxShadow: 4,
                  }
                }}
              >
                Add Student
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <TableContainer 
        component={Paper} 
        sx={{ 
          mb: 4, 
          borderRadius: 2, 
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
          overflow: 'hidden'
        }}
      >
        <Table sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow sx={{ backgroundColor: alpha(theme.palette.primary.main, 0.05) }}>
              <TableCell sx={{ fontWeight: 'bold' }}>Name</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Stage</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>Quiz Score</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>Video Score</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Created</TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredStudents
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((student) => (
                <TableRow 
                  key={student.id}
                  sx={{ 
                    '&:hover': { 
                      backgroundColor: alpha(theme.palette.primary.main, 0.02) 
                    } 
                  }}
                >
                  <TableCell component="th" scope="row">
                    <Typography variant="body2" fontWeight={500}>{student.name}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{student.email}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={stageLabels[student.stage] || student.stage} 
                      color={stageColors[student.stage] || 'default'}
                      size="small"
                      sx={{ fontWeight: 500 }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" fontWeight={500}>
                      {student.score_quiz !== null ? student.score_quiz : '-'}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" fontWeight={500}>
                      {student.score_video !== null ? student.score_video : '-'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{formatDate(student.created_at)}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                      <Tooltip title="View Details">
                        <IconButton size="small" sx={{ mr: 1 }}>
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit">
                        <IconButton size="small" sx={{ mr: 1 }}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="More Actions">
                        <IconButton size="small">
                          <MoreVertIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>
      
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={filteredStudents.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        sx={{
          '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
            margin: 0,
          },
        }}
      />
    </Box>
  );
};

export default Students;