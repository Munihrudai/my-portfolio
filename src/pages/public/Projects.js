import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, getDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import { Box, Typography, CircularProgress, Grid, Button, Stack } from '@mui/material';
import ProjectCard from '../../components/ProjectCard';
import ProjectDetailDialog from '../../components/ProjectDetailDialog';

const Projects = () => {
  const [pageContent, setPageContent] = useState(null);
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeFilter, setActiveFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const contentDocRef = doc(db, 'content', 'siteConfig');
        const contentDocSnap = await getDoc(contentDocRef);
        if (contentDocSnap.exists()) {
          setPageContent(contentDocSnap.data());
        }

        const projectsQuery = query(collection(db, "projects"), orderBy("title"));
        const projectsSnapshot = await getDocs(projectsQuery);
        const projectsData = projectsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setProjects(projectsData);
        setFilteredProjects(projectsData);
        
        const uniqueCategories = ['All', ...new Set(projectsData.map(p => p.category))];
        setCategories(uniqueCategories);

      } catch (error) {
        console.error("Error fetching portfolio data: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);
  
  const handleFilterClick = (category) => {
    setActiveFilter(category);
    if (category === 'All') {
      setFilteredProjects(projects);
    } else {
      setFilteredProjects(projects.filter(p => p.category === category));
    }
  };

  const handleCardClick = (project) => {
    setSelectedProject(project);
    setDialogOpen(true);
  };
  
  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedProject(null);
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;

  return (
    <Box sx={{ color: 'text.primary' }}>
      <Box sx={{ textAlign: 'center', mb: 5 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          Portfolio
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 1, maxWidth: '600px', mx: 'auto' }}>
          {pageContent?.portfolioIntro || "A collection of my work. Click on any project to see more details."}
        </Typography>
      </Box>

      <Stack direction="row" spacing={1} justifyContent="center" sx={{ mb: 4 }} useFlexGap flexWrap="wrap">
        {categories.map(category => (
          <Button
            key={category}
            variant={activeFilter === category ? 'contained' : 'outlined'}
            onClick={() => handleFilterClick(category)}
          >
            {category}
          </Button>
        ))}
      </Stack>

      <Box sx={{ maxWidth: 'lg', mx: 'auto' }}>
        <Grid container spacing={4}>
          {filteredProjects.map(project => (
            <Grid item key={project.id} xs={12} sm={6} md={4}>
              <ProjectCard project={project} onClick={() => handleCardClick(project)} />
            </Grid>
          ))}
        </Grid>
      </Box>
      
      <ProjectDetailDialog open={dialogOpen} onClose={handleCloseDialog} project={selectedProject} />
    </Box>
  );
};

export default Projects;