import React from 'react';
import {
  AppBar,
  Box,
  Toolbar,
  IconButton,
  Typography,
  Menu,
  MenuItem,
  Tooltip,
  Avatar,
  Badge,
  useTheme,
  alpha
} from '@mui/material';
import {
  Menu as MenuIcon,
  Notifications as NotificationsIcon,
  AccountCircle,
  Search as SearchIcon
} from '@mui/icons-material';

const Header = ({ onDrawerToggle }) => {
  const theme = useTheme();
  const [anchorElUser, setAnchorElUser] = React.useState(null);
  const [anchorElNotifications, setAnchorElNotifications] = React.useState(null);

  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleOpenNotificationsMenu = (event) => {
    setAnchorElNotifications(event.currentTarget);
  };

  const handleCloseNotificationsMenu = () => {
    setAnchorElNotifications(null);
  };

  return (
    <AppBar 
      position="fixed" 
      sx={{ 
        zIndex: (theme) => theme.zIndex.drawer + 1,
        backgroundColor: 'background.paper',
        color: 'text.primary',
        boxShadow: '0 1px 8px rgba(0, 0, 0, 0.1)',
      }}
      elevation={0}
    >
      <Toolbar sx={{ minHeight: { xs: 64, sm: 70 } }}>
        <IconButton
          color="inherit"
          aria-label="open drawer"
          edge="start"
          onClick={onDrawerToggle}
          sx={{ mr: 2, display: { md: 'none' } }}
        >
          <MenuIcon />
        </IconButton>
        
        <Box 
          sx={{ 
            display: { xs: 'none', sm: 'flex' }, 
            alignItems: 'center', 
            backgroundColor: alpha(theme.palette.primary.main, 0.08),
            borderRadius: 2,
            py: 0.5,
            px: 2,
            ml: 2
          }}
        >
          <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />
          <Typography variant="body2" color="text.secondary">
            Search...
          </Typography>
        </Box>
        
        <Box sx={{ flexGrow: 1 }} />
        
        {/* Notifications */}
        <Tooltip title="Notifications">
          <IconButton 
            color="inherit" 
            onClick={handleOpenNotificationsMenu}
            sx={{ 
              ml: 1,
              backgroundColor: (anchorElNotifications) ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
              '&:hover': {
                backgroundColor: alpha(theme.palette.primary.main, 0.1),
              }
            }}
          >
            <Badge badgeContent={3} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>
        </Tooltip>
        <Menu
          sx={{ 
            mt: '45px',
            '& .MuiPaper-root': {
              borderRadius: 2,
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
              width: 320,
            }
          }}
          id="menu-notifications"
          anchorEl={anchorElNotifications}
          anchorOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
          keepMounted
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
          open={Boolean(anchorElNotifications)}
          onClose={handleCloseNotificationsMenu}
        >
          <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography variant="subtitle1" fontWeight={500}>Notifications</Typography>
          </Box>
          <MenuItem onClick={handleCloseNotificationsMenu} sx={{ py: 2 }}>
            <Box>
              <Typography variant="body2" fontWeight={500}>New student application</Typography>
              <Typography variant="caption" color="text.secondary">A new student has applied to the program</Typography>
            </Box>
          </MenuItem>
          <MenuItem onClick={handleCloseNotificationsMenu} sx={{ py: 2 }}>
            <Box>
              <Typography variant="body2" fontWeight={500}>Quiz evaluation complete</Typography>
              <Typography variant="caption" color="text.secondary">5 quizzes have been evaluated</Typography>
            </Box>
          </MenuItem>
          <MenuItem onClick={handleCloseNotificationsMenu} sx={{ py: 2 }}>
            <Box>
              <Typography variant="body2" fontWeight={500}>Video submission received</Typography>
              <Typography variant="caption" color="text.secondary">Student A has submitted a video</Typography>
            </Box>
          </MenuItem>
          <Box sx={{ p: 1.5, textAlign: 'center', borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="body2" color="primary" sx={{ cursor: 'pointer', fontWeight: 500 }}>
              View all notifications
            </Typography>
          </Box>
        </Menu>
        
        {/* User Menu */}
        <Box sx={{ ml: 2 }}>
          <Tooltip title="Account settings">
            <IconButton 
              onClick={handleOpenUserMenu} 
              sx={{ 
                p: 0,
                border: '2px solid',
                borderColor: 'transparent',
                '&:hover': {
                  borderColor: alpha(theme.palette.primary.main, 0.2),
                }
              }}
            >
              <Avatar 
                alt="Admin User" 
                src="/static/images/avatar/1.jpg"
                sx={{ width: 40, height: 40 }}
              />
            </IconButton>
          </Tooltip>
          <Menu
            sx={{ 
              mt: '45px',
              '& .MuiPaper-root': {
                borderRadius: 2,
                minWidth: 180,
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
              }
            }}
            id="menu-appbar"
            anchorEl={anchorElUser}
            anchorOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            keepMounted
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            open={Boolean(anchorElUser)}
            onClose={handleCloseUserMenu}
          >
            <Box sx={{ px: 2, py: 1.5 }}>
              <Typography variant="subtitle2" fontWeight={500}>Admin User</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                admin@aiskillbridge.com
              </Typography>
            </Box>
            <MenuItem onClick={handleCloseUserMenu}>
              <Typography textAlign="center">Profile</Typography>
            </MenuItem>
            <MenuItem onClick={handleCloseUserMenu}>
              <Typography textAlign="center">Account</Typography>
            </MenuItem>
            <MenuItem onClick={handleCloseUserMenu}>
              <Typography textAlign="center">Logout</Typography>
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;