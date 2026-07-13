import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';

export function ExecutionHistoryTab() {
  const history = [
    {
      id: 'RUN-992',
      time: '2026-02-24 10:30',
      status: 'Success',
      duration: '2.5s',
    },
    {
      id: 'RUN-991',
      time: '2026-02-24 10:15',
      status: 'Failed',
      duration: '1.2s',
    },
  ];

  return (
    <Box sx={{ p: 2 }}>
      <Paper
        elevation={0}
        sx={{ border: '1px solid #ebebeb', borderRadius: 2 }}
      >
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: '#fafafa' }}>
              <TableRow>
                <TableCell sx={{ color: '#aaa' }}>Run ID</TableCell>
                <TableCell sx={{ color: '#aaa' }}>Execution Time</TableCell>
                <TableCell sx={{ color: '#aaa' }}>Status</TableCell>
                <TableCell sx={{ color: '#aaa' }}>Duration</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {history.map((item) => (
                <TableRow key={item.id}>
                  <TableCell sx={{ fontWeight: 'bold' }}>{item.id}</TableCell>
                  <TableCell>{item.time}</TableCell>
                  <TableCell>
                    <Box
                      sx={{
                        color:
                          item.status === 'Success' ? '#4caf50' : '#f44336',
                        fontWeight: 'bold',
                      }}
                    >
                      {item.status}
                    </Box>
                  </TableCell>
                  <TableCell>{item.duration}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}
