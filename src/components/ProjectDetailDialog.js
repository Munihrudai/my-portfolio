import React from 'react';
import { Dialog, DialogTitle, DialogContent, Typography, Box, IconButton, Chip, Button } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import LinkIcon from '@mui/icons-material/Link';

const ProjectDetailDialog = ({ open, onClose, project }) => {
  if (!project) return null;

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md" PaperProps={{ sx: { borderRadius: '16px' } }}>
      <DialogTitle sx={{ fontWeight: 'bold', position: 'relative' }}>
        {project.title}
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{ position: 'absolute', right: 8, top: 8 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Box
          component="img"
          src={project.imageUrl}
          alt={project.title}
          sx={{ width: '100%', height: 'auto', borderRadius: '12px', mb: 2 }}
        />
        <Typography variant="body1" color="text.secondary" paragraph>
          {project.fullDescription}
        </Typography>
        <Box sx={{ my: 2 }}>
          <Typography variant="h6" gutterBottom>Technologies Used:</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {project.technologies?.split(',').map(tech => tech.trim() && <Chip key={tech} label={tech.trim()} />)}
          </Box>
        </Box>
        {project.link && (
            <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                <Button variant="contained" startIcon={<LinkIcon />} href={project.link} target="_blank">
                    View Project
                </Button>
            </Box>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ProjectDetailDialog;