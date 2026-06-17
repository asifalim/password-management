import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  Button,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Chip,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Lock as LockIcon,
  Language as WebsiteIcon,
} from '@mui/icons-material';
import { passwordsAPI } from '../../../api/passwords';
import type { Password } from '../../../types';

export function PasswordListPage() {
  const navigate = useNavigate();
  const [passwords, setPasswords] = useState<Password[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPasswords();
  }, []);

  const loadPasswords = async () => {
    setLoading(true);
    try {
      const data = await passwordsAPI.getAll();
      setPasswords(data);
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  };

  const filtered = search
    ? passwords.filter(
        (p) =>
          p.website.toLowerCase().includes(search.toLowerCase()) ||
          p.username.toLowerCase().includes(search.toLowerCase()),
      )
    : passwords;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Passwords
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage your stored credentials
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/passwords/new')}
        >
          Add Password
        </Button>
      </Box>

      <TextField
        fullWidth
        placeholder="Search passwords..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ mb: 3 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
      />

      {loading ? (
        <Typography variant="body1" color="text.secondary" textAlign="center" py={4}>
          Loading...
        </Typography>
      ) : filtered.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <LockIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
          <Typography variant="body1" color="text.secondary">
            {search ? 'No passwords match your search.' : 'No passwords found. Add your first password to get started.'}
          </Typography>
        </Card>
      ) : (
        <Card>
          <List disablePadding>
            {filtered.map((p, i) => (
              <React.Fragment key={p.id}>
                {i > 0 && <Box component="hr" sx={{ border: 'none', borderTop: '1px solid', borderColor: 'divider', m: 0 }} />}
                <ListItemButton onClick={() => navigate(`/passwords/${p.id}`)}>
                  <ListItemIcon>
                    <WebsiteIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary={p.website}
                    secondary={p.username}
                  />
                  {p.isFavorite && <Chip label="Favorite" size="small" color="warning" variant="outlined" />}
                </ListItemButton>
              </React.Fragment>
            ))}
          </List>
        </Card>
      )}
    </Box>
  );
}
