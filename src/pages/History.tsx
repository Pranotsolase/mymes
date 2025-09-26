import { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  IconButton,
  Paper,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
} from '@mui/material';
import { Delete as DeleteIcon, FilterList as FilterIcon } from '@mui/icons-material';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';
import type { TiffinRecord } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { getUserTiffinRecords, deleteUserTiffinRecord } from '../utils/storage';

const History = () => {
  const [records, setRecords] = useState<TiffinRecord[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<TiffinRecord | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'morning' | 'night'>('all');
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      try {
        // Load user-specific records
        const storedRecords = getUserTiffinRecords(user.username);
        console.log("Loading records for user:", user.username, "Records:", storedRecords);
        // Sort by date, newest first
        storedRecords.sort((a, b) => b.timestamp - a.timestamp);
        setRecords(storedRecords);
      } catch (error) {
        console.error("Error loading records:", error);
        setRecords([]);
        toast.error("Failed to load records");
      }
    } else {
      console.log("No user logged in");
      setRecords([]);
    }
  }, [user]);

  const handleDeleteClick = (record: TiffinRecord) => {
    setSelectedRecord(record);
    setConfirmDelete(true);
  };

  const handleConfirmDelete = () => {
    if (!selectedRecord || !user) return;
    
    // Remove from user-specific storage
    deleteUserTiffinRecord(user.username, selectedRecord.id);
    
    const updatedRecords = records.filter(record => record.id !== selectedRecord.id);
    setRecords(updatedRecords);
    
    toast.success('Record deleted successfully');
    setConfirmDelete(false);
    setSelectedRecord(null);
  };

  const handleCancelDelete = () => {
    setConfirmDelete(false);
    setSelectedRecord(null);
  };

  const handleFilterChange = (newFilter: 'all' | 'morning' | 'night') => {
    setFilter(newFilter);
    setFilterOpen(false);
  };

  const filteredRecords = records.filter(record => {
    const matchesFilter = filter === 'all' || record.type === filter;
    const matchesSearch = searchTerm === '' || 
      record.date.includes(searchTerm) || 
      record.amount.toString().includes(searchTerm) ||
      record.type.includes(searchTerm);
    
    return matchesFilter && matchesSearch;
  });

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Tiffin History</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            size="small"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ width: 200 }}
          />
          <IconButton onClick={() => setFilterOpen(true)}>
            <FilterIcon />
          </IconButton>
        </Box>
      </Box>

      <Paper elevation={2}>
        <List>
          {filteredRecords.length > 0 ? (
            filteredRecords.map((record, index) => (
              <Box key={record.id}>
                {index > 0 && <Divider />}
                <ListItem
                  secondaryAction={
                    <IconButton edge="end" onClick={() => handleDeleteClick(record)}>
                      <DeleteIcon />
                    </IconButton>
                  }
                >
                  <ListItemText
                    primary={
                      <Typography variant="body1">
                        <strong>{record.type === 'morning' ? 'Morning' : 'Night'} Tiffin</strong> - ₹{record.amount}
                      </Typography>
                    }
                    secondary={format(parseISO(record.date), 'MMMM dd, yyyy')}
                  />
                </ListItem>
              </Box>
            ))
          ) : (
            <ListItem>
              <ListItemText primary="No records found" />
            </ListItem>
          )}
        </List>
      </Paper>

      {/* Delete Confirmation Dialog */}
      <Dialog 
        open={confirmDelete} 
        onClose={handleCancelDelete}
        disableRestoreFocus
        disableAutoFocus
        disableEnforceFocus
      >
        
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this tiffin record? This action cannot be undone.
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelDelete}>Cancel</Button>
          <Button onClick={handleConfirmDelete} color="error">Delete</Button>
        </DialogActions>
      </Dialog>

      {/* Filter Dialog */}
      <Dialog 
        open={filterOpen} 
        onClose={() => setFilterOpen(false)}
        disableRestoreFocus
        disableAutoFocus
        disableEnforceFocus
      >
        <DialogTitle>Filter Records</DialogTitle>
        <DialogContent>
          <List>
            <ListItemButton onClick={() => handleFilterChange('all')}>
              <ListItemText primary="All Records" />
            </ListItemButton>
            <ListItemButton onClick={() => handleFilterChange('morning')}>
              <ListItemText primary="Morning Tiffin Only" />
            </ListItemButton>
            <ListItemButton onClick={() => handleFilterChange('night')}>
              <ListItemText primary="Night Tiffin Only" />
            </ListItemButton>
          </List>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default History;