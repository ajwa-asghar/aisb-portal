import React from 'react';
import { 
  Box, 
  Card, 
  CardContent, 
  Typography, 
  Stepper, 
  Step, 
  StepLabel, 
  StepContent,
  Button,
  useTheme,
  alpha
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Check as CheckIcon
} from '@mui/icons-material';

// Ultra-simplified version with no state management or side effects
const WorkflowStatus = ({ workflowSteps, activeStep = 0 }) => {
  const theme = useTheme();

  const StepIcon = ({ active, completed }) => {
    if (completed) {
      return (
        <Box
          sx={{
            backgroundColor: theme.palette.success.main,
            borderRadius: '50%',
            width: 24,
            height: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
          }}
        >
          <CheckIcon sx={{ fontSize: 16 }} />
        </Box>
      );
    }
    
    if (active) {
      return (
        <Box
          sx={{
            backgroundColor: theme.palette.primary.main,
            borderRadius: '50%',
            width: 24,
            height: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
          }}
        >
          <Box
            sx={{
              width: 8,
              height: 8,
              backgroundColor: 'white',
              borderRadius: '50%',
            }}
          />
        </Box>
      );
    }
    
    return (
      <Box
        sx={{
          border: `2px solid ${alpha(theme.palette.text.disabled, 0.5)}`,
          borderRadius: '50%',
          width: 24,
          height: 24,
        }}
      />
    );
  };

  return (
    <Card 
      sx={{ 
        height: '100%',
        borderRadius: 2,
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6" fontWeight={500}>Workflow Status</Typography>
          <Button 
            variant="contained" 
            color="primary" 
            startIcon={<PlayIcon />}
            sx={{ 
              borderRadius: 2,
              boxShadow: 2,
              '&:hover': {
                boxShadow: 4,
              }
            }}
          >
            Run Full Workflow
          </Button>
        </Box>

        <Stepper activeStep={activeStep} orientation="vertical" sx={{ ml: 1 }}>
          {workflowSteps.map((step, index) => (
            <Step key={step.label} completed={index < activeStep}>
              <StepLabel StepIconComponent={(props) => <StepIcon {...props} active={index === activeStep} completed={index < activeStep} />}>
                <Typography variant="subtitle1" fontWeight={500}>{step.label}</Typography>
              </StepLabel>
              <StepContent>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    {step.description}
                  </Typography>
                </Box>
                {step.stats && (
                  <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                    {Object.entries(step.stats).map(([key, value]) => (
                      <Box 
                        key={key}
                        sx={{ 
                          backgroundColor: alpha(theme.palette.primary.main, 0.1),
                          p: 1.5, 
                          borderRadius: 2,
                          minWidth: 100,
                          textAlign: 'center'
                        }}
                      >
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                          {key}
                        </Typography>
                        <Typography variant="body2" fontWeight="bold" color="text.primary">
                          {value}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                )}
              </StepContent>
            </Step>
          ))}
        </Stepper>
      </CardContent>
    </Card>
  );
};

export default WorkflowStatus;