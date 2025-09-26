import { useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Typography,
  Card,
  CardContent,
  Divider,
} from '@mui/material';
import ReminderSettings from '../components/ReminderSettings';
import MissedTiffin from '../components/MissedTiffin';
import { WbSunny as MorningIcon, NightsStay as NightIcon, EventBusy as MissedIcon } from '@mui/icons-material';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import type { TiffinRecord } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { addUserTiffinRecord } from '../utils/storage';

const Home = () => {
  const [open, setOpen] = useState(false);
  const [missedTiffinOpen, setMissedTiffinOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [selectedType, setSelectedType] = useState<'morning' | 'night'>('morning');

  const handleOpen = (type: 'morning' | 'night') => {
    setSelectedType(type);
    setOpen(true);
    setAmount('');
  };

  const handleClose = () => {
    setOpen(false);
  };

  const { user } = useAuth();
  
  const handleSave = () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    const record: TiffinRecord = {
      id: Date.now().toString(),
      type: selectedType,
      amount: Number(amount),
      date: format(new Date(), 'yyyy-MM-dd'),
      timestamp: Date.now(),
    };

    // Save to user-specific storage
    if (user) {
      addUserTiffinRecord(user.username, record);
      console.log("Record saved for user:", user.username, "Record:", record);
      toast.success('Record saved successfully');
      handleClose();
    } else {
      console.log("No user authenticated");
      toast.error('User not authenticated');
    }
  };

  return (
    <>
      <Typography variant="h4" gutterBottom>
        Today's Tiffin
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gap: 3,
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
        }}
      >
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<MorningIcon />}
              onClick={() => handleOpen('morning')}
              fullWidth
              sx={{ py: 3 }}
            >
              Morning Tiffin
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<NightIcon />}
              onClick={() => handleOpen('night')}
              fullWidth
              sx={{ py: 3 }}
            >
              Night Tiffin
            </Button>
          </CardContent>
        </Card>
      </Box>

      <Box sx={{ mt: 4 }}>
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <Button
              variant="outlined"
              size="large"
              startIcon={<MissedIcon />}
              onClick={() => setMissedTiffinOpen(true)}
              fullWidth
              sx={{ py: 3 }}
            >
              Add Missed Tiffin
            </Button>
          </CardContent>
        </Card>
      </Box>

      <Box sx={{ mt: 4 }}>
        <Divider sx={{ my: 3 }} />
        <ReminderSettings />
      </Box>

      <MissedTiffin 
        open={missedTiffinOpen} 
        onClose={() => setMissedTiffinOpen(false)} 
      />

      <Dialog 
        open={open} 
        onClose={handleClose}
        disableRestoreFocus
        disableAutoFocus
        disableEnforceFocus
      >
        <DialogTitle>
          {selectedType === 'morning' ? 'Morning' : 'Night'} Tiffin Amount
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Amount (₹)"
            type="number"
            fullWidth
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            InputProps={{
              inputProps: { min: 0 }
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Home;