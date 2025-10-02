import React from 'react';
import { 
  Card, 
  CardContent, 
  Typography, 
  Box, 
  Button, 
  Chip,
  Divider,
  useTheme,
  alpha
} from '@mui/material';
import { 
  PlayArrow as PlayIcon,
  CheckCircleOutline as SuccessIcon,
  ErrorOutline as ErrorIcon,
  HourglassEmpty as PendingIcon
} from '@mui/icons-material';

// Ultra-simplified version with no state management or side effects
const AgentStatusCard = ({ agent }) => {
  const theme = useTheme();
  const status = agent.status || 'idle';

  const getStatusColor = () => {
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

  const getStatusIcon = () => {
    switch (status) {
      case 'completed':
        return <SuccessIcon fontSize="small" sx={{ mr: 0.5 }} />;
      case 'failed':
        return <ErrorIcon fontSize="small" sx={{ mr: 0.5 }} />;
      case 'running':
        return <PendingIcon fontSize="small" sx={{ mr: 0.5 }} />;
      default:
        return null;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <Card 
      sx={{ 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column',
        borderRadius: 2,
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)',
        }
      }}
    >
      <CardContent sx={{ flexGrow: 1, p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" fontWeight={500}>{agent.name}</Typography>
          <Chip 
            icon={getStatusIcon()}
            label={status.charAt(0).toUpperCase() + status.slice(1)} 
            color={getStatusColor()} 
            size="small"
            variant={status === 'idle' ? 'outlined' : 'filled'}
            sx={{ 
              fontWeight: 500,
              px: 1,
              '& .MuiChip-label': {
                px: 0.5
              }
            }}
          />
        </Box>
        
        <Typography 
          variant="body2" 
          color="text.secondary" 
          sx={{ 
            mb: 2,
            minHeight: 40,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}
        >
          {agent.description}
        </Typography>
        
        <Divider sx={{ my: 2 }} />
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="body2" color="text.secondary">Last run:</Typography>
          <Typography variant="body2" fontWeight={500}>{formatDate(agent.lastRun)}</Typography>
        </Box>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="body2" color="text.secondary">Processed:</Typography>
          <Typography variant="body2" fontWeight={500}>{agent.processed || 0} items</Typography>
        </Box>
        
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
          <Button 
            variant="contained" 
            color="primary" 
            fullWidth
            startIcon={<PlayIcon />}
            sx={{ 
              borderRadius: 2,
              py: 1,
              boxShadow: 2,
              '&:hover': {
                boxShadow: 4,
              }
            }}
          >
            Run Agent
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default AgentStatusCard;