import React, { useState, useEffect, useCallback } from 'react';
import { collection, doc, getDoc, setDoc, addDoc, getDocs, deleteDoc, updateDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import axios from 'axios';
import {
  Box, Typography, Paper, Tabs, Tab, TextField, Button, CircularProgress,
  List, ListItem, ListItemText, IconButton, Dialog, DialogTitle, DialogContent,
  DialogActions, Divider, Select, MenuItem, FormControl, InputLabel, Slider
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

// --- Reusable Components & Styles ---
function TabPanel(props) {
  const { children, value, index } = props;
  return (<div role="tabpanel" hidden={value !== index}>{value === index && <Box sx={{ p: 3 }}>{children}</Box>}</div>);
}

const textFieldStyles = {
  mb: 2,
  '& .MuiInputBase-root': { color: 'text.primary' },
  '& .MuiInputLabel-root': { color: 'text.secondary' },
  '& .MuiOutlinedInput-root': {
    '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.23)' },
    '&:hover fieldset': { borderColor: 'primary.main' },
  },
};

const CrudSection = ({ collectionName, fields, displayField, sortField }) => {
  const [items, setItems] = useState([]);
  const [newItem, setNewItem] = useState({});
  const [currentItem, setCurrentItem] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);

  const singularLabel = collectionName.endsWith('ies') ? `${collectionName.slice(0, -3)}y` : (collectionName.endsWith('s') ? collectionName.slice(0, -1) : collectionName);

  const fetchData = useCallback(async () => {
    const q = query(collection(db, collectionName), orderBy(sortField || fields[0].name));
    const snapshot = await getDocs(q);
    setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  }, [collectionName, sortField, fields]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const uploadImage = async (image) => {
    if (!image) return null;
    const formData = new FormData();
    formData.append('file', image);
    formData.append('upload_preset', process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET);
    const response = await axios.post(`https://api.cloudinary.com/v1_1/${process.env.REACT_APP_CLOUDINARY_CLOUD_NAME}/image/upload`, formData);
    return response.data.secure_url;
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let itemToAdd = { ...newItem };
      if (imageFile) {
        const imageUrl = await uploadImage(imageFile);
        itemToAdd.imageUrl = imageUrl;
      }
      await addDoc(collection(db, collectionName), itemToAdd);
      setNewItem({});
      setImageFile(null);
      fetchData();
    } catch (error) { console.error("Error adding item: ", error); }
    finally { setLoading(false); }
  };

  const handleDeleteItem = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await deleteDoc(doc(db, collectionName, id));
        fetchData();
      } catch (error) { console.error("Error deleting item: ", error); }
    }
  };

  const handleOpenEditDialog = (item) => {
    setCurrentItem(item);
    setEditDialogOpen(true);
  };
  
  const handleUpdateItem = async () => {
    if (!currentItem) return;
    setLoading(true);
    try {
        const { id, ...dataToUpdate } = currentItem;
        const itemRef = doc(db, collectionName, id);
        await updateDoc(itemRef, dataToUpdate);
        setEditDialogOpen(false);
        fetchData();
    } catch (error) { console.error("Error updating item: ", error); }
    finally { setLoading(false); }
  };

  const renderField = (item, setItem) => (field) => {
    if (field.type === 'select') {
      return (
        <FormControl fullWidth sx={textFieldStyles}>
          <InputLabel>{field.label}</InputLabel>
          <Select
            label={field.label}
            name={field.name}
            value={item[field.name] || ''}
            onChange={(e) => setItem({ ...item, [e.target.name]: e.target.value })}
          >
            {field.options.map(option => <MenuItem key={option} value={option}>{option}</MenuItem>)}
          </Select>
        </FormControl>
      );
    }
    if (field.type === 'slider') {
      return (
          <Box>
            <Typography gutterBottom>{field.label}</Typography>
            <Slider
                value={item[field.name] || 0}
                onChange={(e, value) => setItem({ ...item, [field.name]: value })}
                valueLabelDisplay="auto"
                step={5} marks min={0} max={100}
            />
          </Box>
      );
    }
    if (field.type === 'file') {
      return (
        <Box>
          <Button variant="outlined" component="label" sx={{ mb: 1 }}>{field.label}<input type="file" hidden onChange={(e) => setImageFile(e.target.files[0])} /></Button>
          {imageFile && <Typography variant="caption" sx={{ ml: 2 }}>{imageFile.name}</Typography>}
        </Box>
      );
    }
    return (
      <TextField
        fullWidth
        label={field.label}
        name={field.name}
        value={item[field.name] || ''}
        onChange={(e) => setItem({ ...item, [e.target.name]: e.target.value })}
        sx={textFieldStyles}
        required={field.required !== false}
      />
    );
  };

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2, textTransform: 'capitalize' }}>Add New {singularLabel}</Typography>
      <Box component="form" onSubmit={handleAddItem} sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {fields.map(field => <React.Fragment key={field.name}>{renderField(newItem, setNewItem)(field)}</React.Fragment>)}
        <Button type="submit" variant="contained" disabled={loading}>{loading ? <CircularProgress size={24} /> : `Add ${singularLabel}`}</Button>
      </Box>
      <List sx={{ mt: 3 }}>
        {items.map(item => (
          <ListItem key={item.id} secondaryAction={
            <>
              <IconButton edge="end" onClick={() => handleOpenEditDialog(item)}><EditIcon /></IconButton>
              <IconButton edge="end" onClick={() => handleDeleteItem(item.id)}><DeleteIcon /></IconButton>
            </>
          }>
            <ListItemText primary={item[displayField]} secondary={item.category || item.organization || ''} />
          </ListItem>
        ))}
      </List>
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} fullWidth>
        <DialogTitle sx={{ textTransform: 'capitalize' }}>Edit {singularLabel}</DialogTitle>
        <DialogContent>
            {currentItem && (
                 <Box sx={{pt: 1}}>
                    {fields.filter(f => f.type !== 'file').map(field => <React.Fragment key={field.name}>{renderField(currentItem, setCurrentItem)(field)}</React.Fragment>)}
                 </Box>
            )}
        </DialogContent>
        <DialogActions>
            <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateItem} variant="contained" disabled={loading}>{loading ? <CircularProgress size={24}/> : "Save Changes"}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};


// --- Main Admin Dashboard Component ---
const AdminDashboard = () => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [siteContent, setSiteContent] = useState({});
  const [files, setFiles] = useState({});
  const [projects, setProjects] = useState([]);
  const [newProject, setNewProject] = useState({ title: '', fullDescription: '', link: '', category: '', technologies: '' });
  const [projectImage, setProjectImage] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);

  const fetchData = useCallback(async () => {
    const contentRef = doc(db, 'content', 'siteConfig');
    const contentSnap = await getDoc(contentRef);
    if (contentSnap.exists()) setSiteContent(contentSnap.data());

    const projectsQuery = query(collection(db, "projects"), orderBy("title"));
    const projectsSnap = await getDocs(projectsQuery);
    setProjects(projectsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const uploadFile = async (file) => {
    if (!file) return null;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET);
    const response = await axios.post(`https://api.cloudinary.com/v1_1/${process.env.REACT_APP_CLOUDINARY_CLOUD_NAME}/image/upload`, formData);
    return response.data.secure_url;
  };

  const handleFileChange = (e) => {
    setFiles({ ...files, [e.target.name]: e.target.files[0] });
  };
  
  const handleContentChange = (e) => setSiteContent({ ...siteContent, [e.target.name]: e.target.value });

  const handleSaveContent = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let contentToSave = { ...siteContent };
      for (const key in files) {
        const url = await uploadFile(files[key]);
        if (url) contentToSave[key] = url;
      }
      await setDoc(doc(db, 'content', 'siteConfig'), contentToSave, { merge: true });
      setFiles({});
      alert('Content saved successfully!');
    } catch (error) { 
        console.error("Error saving content: ", error); 
        alert('Failed to save content.');
    } finally { 
        setLoading(false); 
    }
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    if (!projectImage) { alert("Please select a project image."); return; }
    setLoading(true);
    try {
      const imageUrl = await uploadFile(projectImage);
      await addDoc(collection(db, 'projects'), { ...newProject, imageUrl });
      setNewProject({ title: '', fullDescription: '', link: '', category: '', technologies: '' });
      setProjectImage(null);
      fetchData();
    } catch (error) { console.error("Error adding project: ", error); }
    finally { setLoading(false); }
  };

  const handleDeleteProject = async (id) => {
    if(window.confirm('Are you sure you want to delete this project?')) {
        try {
          await deleteDoc(doc(db, 'projects', id));
          fetchData();
        } catch (error) { console.error("Error deleting project: ", error); }
    }
  };
  
  const handleOpenEditDialog = (project) => {
    setCurrentItem(project);
    setEditDialogOpen(true);
  };
  
  const handleUpdateProject = async () => {
    if (!currentItem) return;
    setLoading(true);
    try {
      const { id, ...dataToUpdate } = currentItem;
      const projectRef = doc(db, 'projects', id);
      await updateDoc(projectRef, dataToUpdate);
      setEditDialogOpen(false);
      fetchData();
    } catch (error) { console.error("Error updating project: ", error); }
    finally { setLoading(false); }
  };

  return (
    <Paper sx={{ borderRadius: '16px' }}>
      <Typography variant="h4" sx={{ p: 3, fontWeight: 'bold' }}>Admin Dashboard</Typography>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={(e, val) => setTabValue(val)} variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile>
          <Tab label="General Content" />
          <Tab label="Projects" />
          <Tab label="Skills" />
          <Tab label="Education" />
          <Tab label="Experience" />
          <Tab label="Certificates" />
          <Tab label="Achievements" />
        </Tabs>
      </Box>

      {/* GENERAL CONTENT TAB */}
      <TabPanel value={tabValue} index={0}>
        <Box component="form" onSubmit={handleSaveContent}>
          <Typography variant="h6" sx={{ mb: 2 }}>Home Page</Typography>
          <TextField fullWidth label="Your Name (for Pages)" name="name" value={siteContent.name || ''} onChange={handleContentChange} sx={textFieldStyles} />
          <TextField fullWidth label="Your Tagline" name="tagline" value={siteContent.tagline || ''} onChange={handleContentChange} sx={textFieldStyles} />
          <Button variant="outlined" component="label" sx={{ mb: 2 }}>Upload Hero Background Image<input type="file" name="heroImageUrl" hidden onChange={handleFileChange} /></Button>
          
          <Divider sx={{ my: 4 }} />
          <Typography variant="h6" sx={{ mb: 2 }}>About Page</Typography>
          <TextField fullWidth label="About Page Introduction" name="aboutIntro" value={siteContent.aboutIntro || ''} onChange={handleContentChange} sx={textFieldStyles} />
          <TextField fullWidth multiline rows={4} label="About Page Biography" name="aboutMe" value={siteContent.aboutMe || ''} onChange={handleContentChange} sx={textFieldStyles} />
          <TextField fullWidth label="Interests (Comma-Separated)" name="interests" value={siteContent.interests || ''} onChange={handleContentChange} sx={textFieldStyles} />
          <Button variant="outlined" component="label" sx={{ mb: 2 }}>Upload About Page Picture<input type="file" name="aboutPictureUrl" hidden onChange={handleFileChange} /></Button>

          <Divider sx={{ my: 4 }} />
          <Typography variant="h6" sx={{ mb: 2 }}>Resume Page</Typography>
          <Button variant="outlined" component="label" sx={{ mb: 2 }}>Upload Resume Image<input type="file" name="resumeImageUrl" hidden onChange={handleFileChange} /></Button>

          <Divider sx={{ my: 4 }} />
          <Typography variant="h6" sx={{ mb: 2 }}>Contact Page</Typography>
          <TextField fullWidth label="Contact Page Introduction" name="contactIntro" value={siteContent.contactIntro || ''} onChange={handleContentChange} sx={textFieldStyles} />
          <TextField fullWidth label="Phone Number 1" name="phone1" value={siteContent.phone1 || ''} onChange={handleContentChange} sx={textFieldStyles} />
          <TextField fullWidth label="Phone Number 2" name="phone2" value={siteContent.phone2 || ''} onChange={handleContentChange} sx={textFieldStyles} />
          <TextField fullWidth label="Email Address 1" name="email1" value={siteContent.email1 || ''} onChange={handleContentChange} sx={textFieldStyles} />
          <TextField fullWidth label="Email Address 2" name="email2" value={siteContent.email2 || ''} onChange={handleContentChange} sx={textFieldStyles} />
          <TextField fullWidth label="Location" name="location" value={siteContent.location || ''} onChange={handleContentChange} sx={textFieldStyles} />
          
          <Button type="submit" variant="contained" disabled={loading} sx={{ mt: 3 }}>{loading ? <CircularProgress size={24} /> : 'Save General Content'}</Button>
        </Box>
      </TabPanel>

      {/* PROJECTS TAB */}
      <TabPanel value={tabValue} index={1}>
        <Box component="form" onSubmit={handleAddProject}>
          <Typography variant="h6" sx={{ mb: 2 }}>Add New Project</Typography>
          <TextField fullWidth label="Project Title" value={newProject.title} onChange={(e) => setNewProject({...newProject, title: e.target.value})} sx={textFieldStyles} required/>
          <TextField fullWidth label="Category" value={newProject.category} onChange={(e) => setNewProject({...newProject, category: e.target.value})} sx={textFieldStyles} required/>
          <TextField fullWidth multiline rows={4} label="Full Description" value={newProject.fullDescription} onChange={(e) => setNewProject({...newProject, fullDescription: e.target.value})} sx={textFieldStyles}/>
          <TextField fullWidth label="Technologies (Comma-Separated)" value={newProject.technologies} onChange={(e) => setNewProject({...newProject, technologies: e.target.value})} sx={textFieldStyles} />
          <TextField fullWidth label="Project Link" value={newProject.link} onChange={(e) => setNewProject({...newProject, link: e.target.value})} sx={textFieldStyles} />
          <Button variant="outlined" component="label" sx={{ mb: 1 }}>Upload Project Image<input type="file" hidden onChange={(e) => setProjectImage(e.target.files[0])} /></Button>
          {projectImage && <Typography variant="caption" sx={{ml: 2}}>{projectImage.name}</Typography>}
          <Button type="submit" variant="contained" disabled={loading} sx={{ mt: 2 }}>{loading ? <CircularProgress size={24} /> : 'Add Project'}</Button>
        </Box>
        <List sx={{ mt: 3 }}>
          {projects.map(project => (
            <ListItem key={project.id} secondaryAction={<><IconButton onClick={() => handleOpenEditDialog(project)}><EditIcon /></IconButton><IconButton onClick={() => handleDeleteProject(project.id)}><DeleteIcon /></IconButton></>}>
              <ListItemText primary={project.title} secondary={project.category} />
            </ListItem>
          ))}
        </List>
      </TabPanel>

      {/* SKILLS TAB */}
      <TabPanel value={tabValue} index={2}>
        <CrudSection
          collectionName="skills"
          fields={[
            { name: 'name', label: 'Skill Name' },
            { name: 'category', label: 'Category', type: 'select', options: ['Technical', 'Non-Technical'] },
            { name: 'level', label: 'Proficiency Level', type: 'slider' },
          ]}
          displayField="name"
          sortField="name"
        />
      </TabPanel>

      {/* EDUCATION TAB */}
      <TabPanel value={tabValue} index={3}>
         <CrudSection
          collectionName="education"
          fields={[
            { name: 'order', label: 'Order (e.g., 1, 2, 3)' },
            { name: 'period', label: 'Period (e.g., 2020-2024)' },
            { name: 'title', label: 'Degree or Title' },
            { name: 'organization', label: 'Institution Name' },
          ]}
          displayField="title"
          sortField="order"
        />
      </TabPanel>
      
      {/* EXPERIENCE TAB */}
      <TabPanel value={tabValue} index={4}>
         <CrudSection
          collectionName="experience"
          fields={[
            { name: 'order', label: 'Order (e.g., 1, 2, 3)' },
            { name: 'period', label: 'Period (e.g., 2024-Present)' },
            { name: 'title', label: 'Job Title' },
            { name: 'organization', label: 'Company Name' },
          ]}
          displayField="title"
          sortField="order"
        />
      </TabPanel>

      {/* CERTIFICATES TAB */}
      <TabPanel value={tabValue} index={5}>
        <CrudSection
          collectionName="certificates"
          fields={[
            { name: 'name', label: 'Certificate Name' },
            { name: 'organization', label: 'Issuing Organization' },
            { name: 'date', label: 'Date (YYYY-MM-DD)' },
            { name: 'imageUrl', label: 'Upload Certificate Image', type: 'file' },
          ]}
          displayField="name"
          sortField="date"
        />
      </TabPanel>

      {/* ACHIEVEMENTS TAB */}
      <TabPanel value={tabValue} index={6}>
        <CrudSection
          collectionName="achievements"
          fields={[
            { name: 'title', label: 'Achievement Title' },
            { name: 'category', label: 'Category', type: 'select', options: ['Award', 'Competition', 'Publication', 'Milestone'] },
            { name: 'issuer', label: 'Issuer (e.g., University Name)' },
            { name: 'date', label: 'Date (YYYY-MM-DD)' },
            { name: 'link', label: 'Link (Optional)', required: false },
          ]}
          displayField="title"
          sortField="date"
        />
      </TabPanel>
      
      {/* EDIT PROJECT DIALOG */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} fullWidth>
        <DialogTitle>Edit Project</DialogTitle>
        <DialogContent>
          {currentItem && (
            <Box component="form" sx={{ pt: 2 }}>
              <TextField fullWidth label="Project Title" value={currentItem.title || ''} onChange={(e) => setCurrentItem({...currentItem, title: e.target.value})} sx={textFieldStyles} />
              <TextField fullWidth label="Category" value={currentItem.category || ''} onChange={(e) => setCurrentItem({...currentItem, category: e.target.value})} sx={textFieldStyles} />
              <TextField fullWidth multiline rows={4} label="Full Description" value={currentItem.fullDescription || ''} onChange={(e) => setCurrentItem({...currentItem, fullDescription: e.target.value})} sx={textFieldStyles} />
              <TextField fullWidth label="Technologies" value={currentItem.technologies || ''} onChange={(e) => setCurrentItem({...currentItem, technologies: e.target.value})} sx={textFieldStyles} />
              <TextField fullWidth label="Project Link" value={currentItem.link || ''} onChange={(e) => setCurrentItem({...currentItem, link: e.target.value})} sx={textFieldStyles} />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleUpdateProject} variant="contained">{loading ? <CircularProgress size={24} /> : 'Save Changes'}</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default AdminDashboard;