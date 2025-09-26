import { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Switch,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material';
import { setupReminders } from '../utils/notifications';

const ReminderSettings = () => {
  const [preferences, setPreferences] = useState({
    morning: false,
    night: false,
  });

  useEffect(() => {
    const savedPreferences = localStorage.getItem('reminderPreferences');
    if (savedPreferences) {
      setPreferences(JSON.parse(savedPreferences));
    }
  }, []);

  const handleToggle = async (type: 'morning' | 'night') => {
    const newPreferences = {
      ...preferences,
      [type]: !preferences[type as keyof typeof preferences],
    };
    setPreferences(newPreferences);
    await setupReminders(newPreferences.morning, newPreferences.night);
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Reminders
        </Typography>
        <List>
          <ListItem>
            <ListItemText
              primary="Morning Reminder"
              secondary="Daily at 9:00 AM"
            />
            <ListItemSecondaryAction>
              <Switch
                edge="end"
                checked={preferences.morning}
                onChange={() => handleToggle('morning')}
              />
            </ListItemSecondaryAction>
          </ListItem>
          <ListItem>
            <ListItemText
              primary="Night Reminder"
              secondary="Daily at 8:00 PM"
            />
            <ListItemSecondaryAction>
              <Switch
                edge="end"
                checked={preferences.night}
                onChange={() => handleToggle('night')}
              />
            </ListItemSecondaryAction>
          </ListItem>
        </List>
      </CardContent>
    </Card>
  );
};

export default ReminderSettings;