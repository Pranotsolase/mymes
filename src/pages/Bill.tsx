import { useMemo, useState } from 'react';
import {
  Typography,
  Card,
  CardContent,
  Box,
  Button,
} from '@mui/material';
import { format, parseISO, startOfMonth, endOfMonth } from 'date-fns';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { FileDownload as ExportIcon } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { getUserTiffinRecords } from '../utils/storage';

const Bill = () => {
  const [selectedMonth] = useState<Date | null>(new Date());
  const { user } = useAuth();

  const monthlyReport = useMemo(() => {
    if (!selectedMonth || !user) {
      console.log("No selected month or user:", { selectedMonth, user });
      return null;
    }

    try {
      const startDate = startOfMonth(selectedMonth);
      const endDate = endOfMonth(selectedMonth);

      // Get user-specific records
      const allRecords = getUserTiffinRecords(user.username);
      console.log("Bill - Loading records for user:", user.username, "Records:", allRecords);

      // Filter records for the selected month
      const monthRecords = allRecords.filter((record) => {
        try {
          const recordDate = parseISO(record.date);
          return recordDate >= startDate && recordDate <= endDate;
        } catch (error) {
          console.error("Error parsing date:", record.date, error);
          return false;
        }
      });

      const morningRecords = monthRecords.filter(
        (record) => record.type === 'morning'
      );
      const nightRecords = monthRecords.filter((record) => record.type === 'night');

      const morningTotal = morningRecords.reduce(
        (sum, record) => sum + record.amount,
        0
      );
      const nightTotal = nightRecords.reduce(
        (sum, record) => sum + record.amount,
        0
      );

      return {
        month: format(startDate, 'MMMM yyyy'),
        morningTotal,
        nightTotal,
        grandTotal: morningTotal + nightTotal,
        morningCount: morningRecords.length,
        nightCount: nightRecords.length,
        averageCost:
          (morningTotal + nightTotal) /
          (morningRecords.length + nightRecords.length || 1),
      };
    } catch (error) {
      console.error("Error processing bill data:", error);
      return null;
    }
  }, [selectedMonth]);

  const exportToPDF = () => {
    if (!monthlyReport) return;
    
    const doc = new jsPDF();
    
    doc.setFontSize(20);
    doc.text('Tiffin Bill Report', 20, 20);
    
    doc.setFontSize(16);
    doc.text(monthlyReport.month, 20, 35);
    
    doc.setFontSize(12);
    doc.text(`Morning Total: ₹${monthlyReport.morningTotal}`, 20, 50);
    doc.text(`Night Total: ₹${monthlyReport.nightTotal}`, 20, 60);
    doc.text(`Grand Total: ₹${monthlyReport.grandTotal}`, 20, 70);
    
    doc.text('Statistics:', 20, 90);
    doc.text(`Morning Attendance: ${monthlyReport.morningCount} days`, 20, 100);
    doc.text(`Night Attendance: ${monthlyReport.nightCount} days`, 20, 110);
    doc.text(
      `Average Cost per Meal: ₹${monthlyReport.averageCost.toFixed(2)}`,
      20,
      120
    );
    
    doc.save(`tiffin-bill-${monthlyReport.month.toLowerCase()}.pdf`);
  };

  const exportToExcel = () => {
    if (!monthlyReport) return;
    
    const worksheet = XLSX.utils.json_to_sheet([
      {
        Month: monthlyReport.month,
        'Morning Total': monthlyReport.morningTotal,
        'Night Total': monthlyReport.nightTotal,
        'Grand Total': monthlyReport.grandTotal,
        'Morning Attendance': monthlyReport.morningCount,
        'Night Attendance': monthlyReport.nightCount,
        'Average Cost': monthlyReport.averageCost.toFixed(2),
      },
    ]);

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Bill Report');
    XLSX.writeFile(
      workbook,
      `tiffin-bill-${monthlyReport.month.toLowerCase()}.xlsx`
    );
  };

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Monthly Bill</Typography>
        {monthlyReport && (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<ExportIcon />}
              onClick={exportToPDF}
            >
              PDF
            </Button>
            <Button
              variant="outlined"
              startIcon={<ExportIcon />}
              onClick={exportToExcel}
            >
              Excel
            </Button>
          </Box>
        )}
      </Box>

      {!monthlyReport ? (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6">
              No data available. Please select a month or log in.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h5" gutterBottom>
                {monthlyReport.month} Report
              </Typography>
              <Typography variant="h6" color="primary" gutterBottom>
                Morning Total = ₹{monthlyReport.morningTotal}
              </Typography>
              <Typography variant="h6" color="primary" gutterBottom>
                Night Total = ₹{monthlyReport.nightTotal}
              </Typography>
              <Typography variant="h6" color="primary">
                Grand Total = ₹{monthlyReport.grandTotal}
              </Typography>
            </CardContent>
          </Card>

          <Typography variant="h5" gutterBottom>
            Statistics
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
            <Box sx={{ flex: 1 }}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Attendance
                  </Typography>
                  <Typography>Morning: {monthlyReport.morningCount} days</Typography>
                  <Typography>Night: {monthlyReport.nightCount} days</Typography>
                </CardContent>
              </Card>
            </Box>
            <Box sx={{ flex: 1 }}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Average Cost
                  </Typography>
                  <Typography>
                    ₹{monthlyReport.averageCost.toFixed(2)} per meal
                  </Typography>
                </CardContent>
              </Card>
            </Box>
          </Box>
        </>
      )}
    </>
  );
};

export default Bill;