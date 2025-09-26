import type { TiffinRecord } from '../types';

// Get user-specific key for localStorage
const getUserKey = (username: string, key: string) => `${username}_${key}`;

// Get tiffin records for a specific user
export const getUserTiffinRecords = (username: string): TiffinRecord[] => {
  const key = getUserKey(username, 'tiffinRecords');
  return JSON.parse(localStorage.getItem(key) || '[]');
};

// Save tiffin records for a specific user
export const saveUserTiffinRecords = (username: string, records: TiffinRecord[]): void => {
  const key = getUserKey(username, 'tiffinRecords');
  localStorage.setItem(key, JSON.stringify(records));
};

// Add a new tiffin record for a specific user
export const addUserTiffinRecord = (username: string, record: TiffinRecord): void => {
  const records = getUserTiffinRecords(username);
  records.push(record);
  saveUserTiffinRecords(username, records);
};

// Delete a tiffin record for a specific user
export const deleteUserTiffinRecord = (username: string, recordId: string): void => {
  const records = getUserTiffinRecords(username);
  const updatedRecords = records.filter(record => record.id !== recordId);
  saveUserTiffinRecords(username, updatedRecords);
};