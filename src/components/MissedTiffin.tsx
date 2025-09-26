import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import type { TiffinRecord } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { addUserTiffinRecord } from '../utils/storage';

interface MissedTiffinProps {
  open: boolean;
  onClose: () => void;
}

const MissedTiffin = ({ open, onClose }: MissedTiffinProps) => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [amount, setAmount] = useState('');
  const [selectedType, setSelectedType] = useState<'morning' | 'night'>('morning');
  const { user } = useAuth();

  const handleSave = () => {
    if (!selectedDate) {
      toast.error('Please select a date');
      return;
    }

    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (!user) {
      toast.error('User not authenticated');
      return;
    }

    const record: TiffinRecord = {
      id: Date.now().toString(),
      type: selectedType,
      amount: Number(amount),
      date: format(selectedDate, 'yyyy-MM-dd'),
      timestamp: Date.now(),
    };

    // Save to user-specific storage
    addUserTiffinRecord(user.username, record);
    console.log("Missed tiffin record saved for user:", user.username, "Record:", record);

    toast.success('Missed tiffin record saved successfully');
    handleClose();
  };

  const handleClose = () => {
    setAmount('');
    setSelectedDate(new Date());
    setSelectedType('morning');
    onClose();
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleClose}
      disableRestoreFocus
      disableAutoFocus
      disableEnforceFocus
    >
      <DialogTitle>Add Missed Tiffin Record</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <DatePicker
              label="Select Date"
              value={selectedDate}
              onChange={(newDate) => setSelectedDate(newDate)}
            />
          </LocalizationProvider>

          <FormControl fullWidth>
            <InputLabel id="tiffin-type-label">Tiffin Type</InputLabel>
            <Select
              labelId="tiffin-type-label"
              value={selectedType}
              label="Tiffin Type"
              onChange={(e) => setSelectedType(e.target.value as 'morning' | 'night')}
            >
              <MenuItem value="morning">Morning</MenuItem>
              <MenuItem value="night">Night</MenuItem>
            </Select>
          </FormControl>

          <TextField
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
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button onClick={handleSave} variant="contained">
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default MissedTiffin;