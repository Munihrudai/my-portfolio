import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import {
  Box, Typography, Grid, CircularProgress, Paper,
  Dialog, DialogContent, IconButton, ToggleButtonGroup, ToggleButton
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

const CertificateCard = ({ certificate, onClick }) => (
  <Paper
    onClick={onClick}
    sx={{
      p: 2,
      height: '100%',
      borderRadius: '12px',
      cursor: 'pointer',
      transition: 'transform 0.3s, box-shadow 0.3s',
      '&:hover': {
        transform: 'translateY(-5px)',
        boxShadow: (theme) => `0px 10px 20px ${theme.palette.primary.main}20`,
      }
    }}
  >
    <Typography variant="h6" sx={{ fontWeight: 600 }}>{certificate.name}</Typography>
    <Typography variant="body2" color="text.secondary">{certificate.organization}</Typography>
    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
      Issued: {certificate.date}
    </Typography>
  </Paper>
);

const Certificates = () => {
  const [certificates, setCertificates] = useState([]);
  const [sortedCertificates, setSortedCertificates] = useState([]);
  const [sortBy, setSortBy] = useState('time');
  const [loading, setLoading] = useState(true);
  const [selectedCert, setSelectedCert] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        const certsQuery = query(collection(db, "certificates"), orderBy("date", "desc"));
        const querySnapshot = await getDocs(certsQuery);
        const allCerts = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setCertificates(allCerts);
        setSortedCertificates(allCerts);
      } catch (error) {
        console.error("Error fetching certificates: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCertificates();
  }, []);

  const handleSortChange = (event, newSortBy) => {
    if (newSortBy !== null) {
      setSortBy(newSortBy);
      let sorted = [...certificates];
      if (newSortBy === 'a-z') {
        sorted.sort((a, b) => a.name.localeCompare(b.name));
      } else {
        sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
      }
      setSortedCertificates(sorted);
    }
  };

  const handleCardClick = (certificate) => {
    setSelectedCert(certificate);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;

  return (
    <Box sx={{ color: 'text.primary' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          Certificates
        </Typography>
        <ToggleButtonGroup
          value={sortBy}
          exclusive
          onChange={handleSortChange}
        >
          <ToggleButton value="time">By Time</ToggleButton>
          <ToggleButton value="a-z">A-Z</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <Box sx={{ maxWidth: 'lg', mx: 'auto' }}>
        <Grid container spacing={4}>
          {sortedCertificates.map(cert => (
            <Grid item key={cert.id} xs={12} sm={6} md={4}>
              <CertificateCard certificate={cert} onClick={() => handleCardClick(cert)} />
            </Grid>
          ))}
        </Grid>
      </Box>

      <Dialog open={dialogOpen} onClose={handleCloseDialog} fullWidth maxWidth="lg">
        <DialogContent sx={{ position: 'relative', p: 1 }}>
           <IconButton
            aria-label="close"
            onClick={handleCloseDialog}
            sx={{ position: 'absolute', right: 8, top: 8, color: 'white', bgcolor: 'rgba(0,0,0,0.5)' }}
          >
            <CloseIcon />
          </IconButton>
          {selectedCert && (
            <Box
              component="img"
              src={selectedCert.imageUrl}
              alt={`Certificate for ${selectedCert.name}`}
              sx={{ width: '100%', height: 'auto' }}
            />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default Certificates;