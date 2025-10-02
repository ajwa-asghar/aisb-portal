import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Switch,
  FormControlLabel,
  TextField,
  Button,
  Divider
} from '@mui/material';
import ApiKeyForm from '../components/Settings/ApiKeyForm';

const Settings = () => {
  return (
    <Box sx={{ pb: 4 }} className="fade-in">
      <Typography variant="h4" component="h1" gutterBottom fontWeight="500" sx={{ mb: 3 }}>
        Settings
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          {/* API Keys Section */}
          <ApiKeyForm />

          {/* Email Settings */}
          <Card sx={{ mb: 4, borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom fontWeight={500}>
                Email Configuration
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Configure email settings for notifications and student communications.
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <FormControlLabel 
                    control={<Switch defaultChecked />} 
                    label="Enable email notifications" 
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Sender Email"
                    variant="outlined"
                    defaultValue="admin@aiskillbridge.com"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Sender Name"
                    variant="outlined"
                    defaultValue="AI Skill Bridge Admin"
                  />
                </Grid>
              </Grid>
              
              <Box sx={{ mt: 3 }}>
                <Button 
                  variant="contained" 
                  color="primary"
                  sx={{ 
                    borderRadius: 2,
                    boxShadow: 2,
                    '&:hover': {
                      boxShadow: 4,
                    }
                  }}
                >
                  Save Email Settings
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* System Settings */}
          <Card sx={{ borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom fontWeight={500}>
                System Settings
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Configure general system settings and preferences.
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <FormControlLabel 
                    control={<Switch defaultChecked />} 
                    label="Enable demo mode" 
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControlLabel 
                    control={<Switch defaultChecked />} 
                    label="Auto-run workflow daily" 
                  />
                </Grid>
                <Grid item xs={12}>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
                    Database
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button 
                      variant="outlined" 
                      color="primary"
                      sx={{ borderRadius: 2 }}
                    >
                      Backup Database
                    </Button>
                    <Button 
                      variant="outlined" 
                      color="error"
                      sx={{ borderRadius: 2 }}
                    >
                      Reset Database
                    </Button>
                  </Box>
                </Grid>
              </Grid>
              
              <Box sx={{ mt: 3 }}>
                <Button 
                  variant="contained" 
                  color="primary"
                  sx={{ 
                    borderRadius: 2,
                    boxShadow: 2,
                    '&:hover': {
                      boxShadow: 4,
                    }
                  }}
                >
                  Save System Settings
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          {/* About Section */}
          <Card sx={{ mb: 4, borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom fontWeight={500}>
                About
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                AI Skill Bridge Admin Dashboard
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Version: 1.0.0
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Built with React, Material UI, and CrewAI
              </Typography>
              
              <Divider sx={{ my: 3 }} />
              
              <Typography variant="subtitle2" gutterBottom>
                System Information
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">Backend Status:</Typography>
                <Typography variant="body2" color="success.main" fontWeight={500}>Connected</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">API Version:</Typography>
                <Typography variant="body2">v1.0</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">Database:</Typography>
                <Typography variant="body2">SQLite</Typography>
              </Box>
            </CardContent>
          </Card>
          
          {/* Support Section */}
          <Card sx={{ borderRadius: 2, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom fontWeight={500}>
                Support
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Need help with the dashboard? Contact our support team.
              </Typography>
              
              <Button 
                variant="contained" 
                color="primary"
                fullWidth
                sx={{ 
                  mb: 2,
                  borderRadius: 2,
                  boxShadow: 2,
                  '&:hover': {
                    boxShadow: 4,
                  }
                }}
              >
                Contact Support
              </Button>
              
              <Button 
                variant="outlined" 
                color="primary"
                fullWidth
                sx={{ borderRadius: 2 }}
              >
                View Documentation
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Settings;
