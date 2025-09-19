import React, { useState, useEffect } from 'react';
import { doc, getDoc, collection, addDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { Box, Typography, Grid, TextField, Button, CircularProgress, Alert } from '@mui/material';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';

// Reusable component for the info cards
const InfoCard = ({ icon, title, lines }) => (
  <Box sx={{ textAlign: 'center', p: 2 }}>
    <Box sx={{
      width: 60,
      height: 60,
      borderRadius: '50%',
      bgcolor: 'rgba(255, 180, 0, 0.1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      mx: 'auto',
      mb: 2,
    }}>
      {icon}
    </Box>
    <Typography variant="h6" sx={{ fontWeight: 600 }}>{title}</Typography>
    {lines && lines.map((line, index) => (
      line && <Typography key={index} color="text.secondary">{line}</Typography>
    ))}
  </Box>
);

// Custom styles for the form text fields
const formTextFieldStyles = {
    '& .MuiInputBase-root': {
        backgroundColor: '#1a1a1a',
    },
    '& .MuiOutlinedInput-root': {
        '& fieldset': {
            borderColor: 'rgba(255, 255, 255, 0.2)',
        },
        '&:hover fieldset': {
            borderColor: 'primary.main',
        },
    },
};


const Contact = () => {
  const [pageContent, setPageContent] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [formStatus, setFormStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const docRef = doc(db, 'content', 'siteConfig');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setPageContent(docSnap.data());
        }
      } catch (error) {
        console.error("Error fetching contact data: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormStatus({ type: '', message: '' });
    try {
      await addDoc(collection(db, 'messages'), {
        ...formData,
        timestamp: new Date()
      });
      setFormStatus({ type: 'success', message: 'Message sent successfully! Thank you.' });
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      console.error("Error sending message: ", error);
      setFormStatus({ type: 'error', message: 'Failed to send message. Please try again later.' });
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;

  return (
    <Box sx={{ color: 'text.primary' }}>
      <Box sx={{ textAlign: 'center', mb: 5 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          Contact Me
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 1, maxWidth: '600px', mx: 'auto' }}>
          {pageContent?.contactIntro || "Feel free to get in touch. I am always open to discussing new projects or opportunities."}
        </Typography>
      </Box>

      {/* This Box now centers the Info Cards grid */}
      <Box sx={{ maxWidth: 'lg', mx: 'auto' }}>
        <Grid container spacing={4} sx={{ mb: 6 }} justifyContent="center">
          <Grid item xs={12} sm={6} md={4}><InfoCard icon={<PhoneIcon color="primary" />} title="Call Me" lines={[pageContent?.phone1, pageContent?.phone2]} /></Grid>
          <Grid item xs={12} sm={6} md={4}><InfoCard icon={<EmailIcon color="primary" />} title="E-mail" lines={[pageContent?.email1, pageContent?.email2]} /></Grid>
          <Grid item xs={12} sm={6} md={4}><InfoCard icon={<LocationOnIcon color="primary" />} title="Location" lines={[pageContent?.location]} /></Grid>
        </Grid>
      </Box>

      {/* Get In Touch Form */}
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 3, textAlign: 'center' }}>
          Get In Touch
        </Typography>
        <Box component="form" onSubmit={handleFormSubmit} sx={{ p: { xs: 2, sm: 4 }, maxWidth: '900px', mx: 'auto' }}>
          <Grid container spacing={4}>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Name" name="name" value={formData.name} onChange={handleFormChange} required sx={formTextFieldStyles} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Email" name="email" type="email" value={formData.email} onChange={handleFormChange} required sx={formTextFieldStyles} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Subject" name="subject" value={formData.subject} onChange={handleFormChange} required sx={formTextFieldStyles} />
            </Grid>
            <Grid item xs={12}>
              {/* CORRECTED: Increased rows for a larger message box */}
              <TextField fullWidth label="Message" name="message" multiline rows={8} value={formData.message} onChange={handleFormChange} required sx={formTextFieldStyles} />
            </Grid>
          </Grid>
          <Box sx={{ textAlign: 'center' }}>
            <Button type="submit" variant="contained" size="large" sx={{ mt: 4 }} disabled={formLoading}>
              {formLoading ? <CircularProgress size={24} color="inherit" /> : 'Send Message'}
            </Button>
          </Box>
          {formStatus.message && (
            <Alert severity={formStatus.type} sx={{ mt: 3, borderRadius: '8px' }}>
              {formStatus.message}
            </Alert>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default Contact;

