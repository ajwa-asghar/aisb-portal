import React from 'react';
import { Box, Card, CardContent, Typography, CircularProgress, useTheme } from '@mui/material';
import { 
  PeopleAlt as PeopleIcon, 
  QuestionAnswer as QuizIcon,
  Videocam as VideoIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';

const iconMap = {
  students: PeopleIcon,
  quizzes: QuizIcon,
  videos: VideoIcon,
  interviews: CheckCircleIcon,
};

const StatusCard = ({ title, value, icon, change, loading = false }) => {
  const theme = useTheme();
  const IconComponent = iconMap[icon] || PeopleIcon;
  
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
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            {title}
          </Typography>
          <Box 
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              backgroundColor: 'primary.light',
              borderRadius: '50%',
              width: 48,
              height: 48,
              color: 'primary.contrastText'
            }}
          >
            <IconComponent fontSize="medium" />
          </Box>
        </Box>
        
        {loading ? (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <CircularProgress size={24} sx={{ mr: 1 }} />
            <Typography variant="body2" color="text.secondary">
              Loading...
            </Typography>
          </Box>
        ) : (
          <>
            <Typography variant="h3" component="div" sx={{ fontWeight: 'bold', mb: 1 }}>
              {value}
            </Typography>
            
            {change && (
              <Typography 
                variant="body2" 
                sx={{ 
                  color: change.startsWith('+') ? 'success.main' : 'error.main',
                  display: 'flex',
                  alignItems: 'center',
                  fontWeight: 500,
                  mt: 1
                }}
              >
                {change} from last month
              </Typography>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default StatusCard;