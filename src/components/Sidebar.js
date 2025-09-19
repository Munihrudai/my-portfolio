import React from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Typography, Divider } from '@mui/material';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';
import HomeIcon from '@mui/icons-material/Home';
import PersonIcon from '@mui/icons-material/Person';
import DescriptionIcon from '@mui/icons-material/Description';
import ConstructionIcon from '@mui/icons-material/Construction';
import SchoolIcon from '@mui/icons-material/School';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import MailIcon from '@mui/icons-material/Mail';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import LogoutIcon from '@mui/icons-material/Logout';

const drawerWidth = 280;

const Sidebar = () => {
  const { currentUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { text: 'Home', path: '/', icon: <HomeIcon /> },
    { text: 'About', path: '/about', icon: <PersonIcon /> },
    { text: 'Resume', path: '/resume', icon: <DescriptionIcon /> },
    { text: 'Skills', path: '/skills', icon: <ConstructionIcon /> },
    { text: 'Projects', path: '/projects', icon: <AccountTreeIcon />},
    { text: 'Certificates', path: '/certificates', icon: <SchoolIcon /> },
    { text: 'Achievements', path: '/achievements', icon: <EmojiEventsIcon /> },
    { text: 'Contact', path: '/contact', icon: <MailIcon /> },
  ];

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error("Failed to log out", error);
    }
  };

  return (
    <Drawer
      variant="permanent"
      sx={{ width: drawerWidth, flexShrink: 0, '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box', borderRight: 'none' } }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', p: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 'bold', textAlign: 'center', my: 2, color: 'primary.main' }}>
          My Portfolio
        </Typography>
        <Divider sx={{ my: 1, borderColor: 'rgba(255, 255, 255, 0.1)' }} />
        <List>
          {navItems.map((item) => (
            <ListItem key={item.text} disablePadding>
              <ListItemButton component={RouterLink} to={item.path} selected={location.pathname === item.path}>
                <ListItemIcon sx={{ color: 'text.secondary' }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          ))}
          {currentUser && (
            <>
              <Divider sx={{ my: 1, borderColor: 'rgba(255, 255, 255, 0.1)' }} />
              <ListItem disablePadding>
                <ListItemButton component={RouterLink} to="/admin" selected={location.pathname === '/admin'}>
                  <ListItemIcon sx={{ color: 'text.secondary' }}><AdminPanelSettingsIcon /></ListItemIcon>
                  <ListItemText primary="Admin" />
                </ListItemButton>
              </ListItem>
              <ListItem disablePadding>
                <ListItemButton onClick={handleLogout}>
                  <ListItemIcon sx={{ color: 'text.secondary' }}><LogoutIcon /></ListItemIcon>
                  <ListItemText primary="Logout" />
                </ListItemButton>
              </ListItem>
            </>
          )}
        </List>
        <Box sx={{ mt: 'auto', textAlign: 'center' }}>
          <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1 }}>
            © {new Date().getFullYear()} My Portfolio
          </Typography>
        </Box>
      </Box>
    </Drawer>
  );
};

export default Sidebar;