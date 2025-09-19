import React, { useState } from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

const ProjectCard = ({ project, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Box
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      sx={{
        position: 'relative',
        height: 250,
        borderRadius: '16px',
        overflow: 'hidden',
        cursor: 'pointer',
        '& img': {
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transition: 'transform 0.3s ease-in-out',
          transform: isHovered ? 'scale(1.1)' : 'scale(1)',
        },
      }}
    >
      <img src={project.imageUrl} alt={project.title} />
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: isHovered ? 'rgba(0, 0, 0, 0.7)' : 'rgba(0, 0, 0, 0)',
          opacity: isHovered ? 1 : 0,
          transition: 'background-color 0.3s ease, opacity 0.3s ease',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          color: 'white',
          p: 2,
        }}
      >
        <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 'bold' }}>
          {project.category}
        </Typography>
        <Typography variant="h6" sx={{ fontWeight: 'bold', textAlign: 'center' }}>
          {project.title}
        </Typography>
        <IconButton sx={{ mt: 1, backgroundColor: 'primary.main', '&:hover': { backgroundColor: 'primary.dark' } }}>
          <AddIcon sx={{ color: 'background.default' }} />
        </IconButton>
      </Box>
    </Box>
  );
};

export default ProjectCard;