import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  Button,
  useTheme,
  alpha
} from '@mui/material';
import { CheckCircle, Error, Refresh } from '@mui/icons-material';
import { healthCheck } from '../../services/api';

const BackendStatus = () => {
  const theme = useTheme();
  const [status, setStatus] = useState('loading');
  const [data, setData] = useState(null);
  const [lastChecked, setLastChecked] = useState(null);

  const checkBackendStatus = async () => {
    setStatus('loading');
    try {
      const response = await healthCheck();
      setData(response);
      setStatus('connected');
      setLastChecked(new Date());
    } catch (error) {
      console.error('Backend connection failed:', error);
      setStatus('error');
      setLastChecked(new Date());
    }
  };

  useEffect(() => {
    checkBackendStatus();
    // Check status every 60 seconds
    const interval = setInterval(checkBackendStatus, 60000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (date) => {
    if (!date) return '';
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date);
  };

  const renderStatusIcon = () => {
    switch (status) {
      case 'connected':
        return <CheckCircle color="success" />;
      case 'error':
        return <Error color="error" />;
      case 'loading':
      default:
        return <CircularProgress size={24} />;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'connected':
        return 'Connected';
      case 'error':
        return 'Connection Error';
      case 'loading':
      default:
        return 'Checking connection...';
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'connected':
        return theme.palette.success.main;
      case 'error':
        return theme.palette.error.main;
      case 'loading':
      default:
        return theme.palette.info.main;
    }
  };

  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 2,
        backgroundColor: alpha(getStatusColor(), 0.1),
        border: '1px solid',
        borderColor: alpha(getStatusColor(), 0.2),
        mb: 3
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {renderStatusIcon()}
          <Typography variant="subtitle1" sx={{ ml: 1, fontWeight: 500, color: getStatusColor() }}>
            {getStatusText()}
          </Typography>
        </Box>
        <Button
          startIcon={<Refresh />}
          size="small"
          onClick={checkBackendStatus}
          disabled={status === 'loading'}
          sx={{ borderRadius: 2 }}
        >
          Refresh
        </Button>
      </Box>

      {status === 'connected' && data && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="body2" color="text.secondary">
              API Status:
            </Typography>
            <Typography variant="body2" fontWeight={500}>
              {data.status}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="body2" color="text.secondary">
              Students:
            </Typography>
            <Typography variant="body2" fontWeight={500}>
              {data.student_count || 0}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="body2" color="text.secondary">
              Implemented Steps:
            </Typography>
            <Typography variant="body2" fontWeight={500}>
              {data.implemented_steps?.length || 0}
            </Typography>
          </Box>
        </Box>
      )}

      {status === 'error' && (
        <Typography variant="body2" color="error.main" sx={{ mb: 1 }}>
          Could not connect to backend server. Please check if the server is running.
        </Typography>
      )}

      {lastChecked && (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
          Last checked: {formatTime(lastChecked)}
        </Typography>
      )}
    </Box>
  );
};

export default BackendStatus;
