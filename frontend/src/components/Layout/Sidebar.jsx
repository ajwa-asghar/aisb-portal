import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography,
  useTheme,
  alpha
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Psychology as PsychologyIcon,
  QuestionAnswer as QuizIcon,
  Videocam as VideoIcon,
  Settings as SettingsIcon,
  BarChart as AnalyticsIcon,
} from '@mui/icons-material';

const drawerWidth = 260;

const menuItems = [
  { 
    title: 'Dashboard', 
    path: '/', 
    icon: <DashboardIcon /> 
  },
  { 
    title: 'Students', 
    path: '/students', 
    icon: <PeopleIcon /> 
  },
  { 
    title: 'Agents', 
    path: '/agents', 
    icon: <PsychologyIcon /> 
  },
  { 
    title: 'Quizzes', 
    path: '/quizzes', 
    icon: <QuizIcon /> 
  },
  { 
    title: 'Video Submissions', 
    path: '/videos', 
    icon: <VideoIcon /> 
  },
  { 
    title: 'Analytics', 
    path: '/analytics', 
    icon: <AnalyticsIcon /> 
  },
  { 
    title: 'Settings', 
    path: '/settings', 
    icon: <SettingsIcon /> 
  },
];

const Sidebar = ({ open, onClose }) => {
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const handleNavigation = (path) => {
    navigate(path);
    if (onClose) {
      onClose();
    }
  };

  const drawer = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center' }}>
        <Box 
          component="div" 
          sx={{ 
            width: 40, 
            height: 40, 
            borderRadius: 1.5, 
            backgroundColor: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '1.2rem',
            mr: 2
          }}
        >
          AI
        </Box>
        <Box>
          <Typography variant="h6" component="div" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
            AI Skill Bridge
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
            Admin Dashboard
          </Typography>
        </Box>
      </Box>
      <Divider />
      <List sx={{ flexGrow: 1, px: 2, py: 1 }}>
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                selected={isActive}
                onClick={() => handleNavigation(item.path)}
                sx={{
                  borderRadius: 2,
                  py: 1.2,
                  '&.Mui-selected': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.1),
                    color: 'primary.main',
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.15),
                    },
                    '& .MuiListItemIcon-root': {
                      color: 'primary.main',
                    },
                  },
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.action.hover, 0.7),
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 40,
                    color: isActive ? 'primary.main' : 'inherit',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText 
                  primary={
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        fontWeight: isActive ? 600 : 400,
                      }}
                    >
                      {item.title}
                    </Typography>
                  } 
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
      <Divider />
      <Box sx={{ p: 3 }}>
        <Box 
          sx={{ 
            p: 2, 
            borderRadius: 2, 
            backgroundColor: alpha(theme.palette.primary.main, 0.05),
            border: '1px dashed',
            borderColor: alpha(theme.palette.primary.main, 0.2)
          }}
        >
          <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 500 }}>
            Need Help?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem', mb: 1.5 }}>
            Check our documentation for guides and API references
          </Typography>
          <Box 
            component="a" 
            href="#" 
            sx={{ 
              color: 'primary.main', 
              fontWeight: 500, 
              fontSize: '0.8rem',
              textDecoration: 'none',
              '&:hover': {
                textDecoration: 'underline'
              }
            }}
          >
            View Documentation
          </Box>
        </Box>
      </Box>
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Typography variant="caption" color="text.secondary">
          © 2025 AI Skill Bridge
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
    >
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={open}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { 
            width: drawerWidth,
            boxSizing: 'border-box',
            boxShadow: '4px 0 10px rgba(0, 0, 0, 0.05)'
          },
        }}
      >
        {drawer}
      </Drawer>
      
      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': { 
            width: drawerWidth,
            boxSizing: 'border-box',
            borderRight: '1px solid rgba(0, 0, 0, 0.08)',
            boxShadow: '4px 0 10px rgba(0, 0, 0, 0.05)'
          },
        }}
        open
      >
        {drawer}
      </Drawer>
    </Box>
  );
};

export default Sidebar;