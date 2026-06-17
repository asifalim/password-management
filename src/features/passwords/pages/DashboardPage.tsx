import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
} from '@mui/material';
import {
  Lock as LockIcon,
  Add as AddIcon,
  Folder as FolderIcon,
  VpnKey as VpnKeyIcon,
} from '@mui/icons-material';
import { passwordsAPI } from '../../../api/passwords';

export function DashboardPage() {
  const navigate = useNavigate();
  const [totalPasswords, setTotalPasswords] = useState(0);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const all = await passwordsAPI.getAll();
      setTotalPasswords(all.length);
    } catch {
      // silent fail
    }
  };

  const statsCards = [
    { label: 'Total Passwords', value: String(totalPasswords), icon: <LockIcon />, color: '#3b82f6' },
    { label: 'Folders', value: '0', icon: <FolderIcon />, color: '#8b5cf6' },
    { label: 'Generated', value: '0', icon: <VpnKeyIcon />, color: '#10b981' },
  ];

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} sx={{ mb: 0.5 }}>
        Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Welcome to your password manager
      </Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statsCards.map((card) => (
          <Grid item xs={12} sm={4} key={card.label}>
            <Card>
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: `${card.color}15`,
                    color: card.color,
                  }}
                >
                  {card.icon}
                </Box>
                <Box>
                  <Typography variant="h4" fontWeight={700}>
                    {card.value}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {card.label}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {totalPasswords === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <LockIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
            No passwords yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Start by adding your first password entry
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/passwords/new')}
          >
            Add Password
          </Button>
        </Card>
      ) : (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            You have {totalPasswords} saved password{totalPasswords !== 1 ? 's' : ''}.
          </Typography>
          <Button
            variant="outlined"
            sx={{ mt: 2 }}
            onClick={() => navigate('/passwords')}
          >
            View all passwords
          </Button>
        </Card>
      )}
    </Box>
  );
}
