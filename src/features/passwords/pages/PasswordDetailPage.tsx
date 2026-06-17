import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  IconButton,
  Divider,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  ContentCopy as CopyIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  OpenInNew as OpenIcon,
} from '@mui/icons-material';
import { passwordsAPI } from '../../../api/passwords';
import { useToast } from '../../../shared/components/Toast';
import type { Password } from '../../../types';

export function PasswordDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [password, setPassword] = useState<Password | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) loadPassword();
  }, [id]);

  const loadPassword = async () => {
    try {
      const data = await passwordsAPI.getById(id!);
      setPassword(data || null);
    } catch {
      showToast('Failed to load password', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Copied to clipboard', 'success');
    } catch {
      showToast('Failed to copy', 'error');
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    try {
      await passwordsAPI.delete(id);
      showToast('Password deleted', 'success');
      navigate('/passwords');
    } catch {
      showToast('Failed to delete', 'error');
    }
  };

  if (loading) {
    return <Typography variant="body1" color="text.secondary" sx={{ p: 4 }}>Loading...</Typography>;
  }

  if (!password) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h6">Password not found</Typography>
        <Button onClick={() => navigate('/passwords')} sx={{ mt: 2 }}>Back to passwords</Button>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <IconButton onClick={() => navigate('/passwords')}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" fontWeight={700}>
          {password.website}
        </Typography>
      </Box>

      <Card>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
            <Box>
              <Typography variant="body2" color="text.secondary">
                {password.username}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button size="small" startIcon={<CopyIcon />} variant="outlined" onClick={() => handleCopy(password.encryptedPassword)}>
                Copy
              </Button>
              <Button size="small" startIcon={<EditIcon />} variant="outlined" onClick={() => navigate(`/passwords/${id}/edit`)}>
                Edit
              </Button>
              <IconButton color="error" onClick={handleDelete}>
                <DeleteIcon />
              </IconButton>
            </Box>
          </Box>

          <Divider sx={{ mb: 3 }} />

          <Typography variant="overline" color="text.secondary">
            Password
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Typography
              variant="body1"
              sx={{ fontFamily: 'monospace', cursor: 'pointer' }}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? password.encryptedPassword : '••••••••••••'}
            </Typography>
            <Button size="small" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? 'Hide' : 'Show'}
            </Button>
          </Box>

          {password.websiteUrl && (
            <>
              <Typography variant="overline" color="text.secondary">
                Website
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Typography variant="body1">{password.websiteUrl}</Typography>
                <IconButton size="small" onClick={() => window.open(password.websiteUrl, '_blank')}>
                  <OpenIcon fontSize="small" />
                </IconButton>
              </Box>
            </>
          )}

          {password.notes && (
            <>
              <Typography variant="overline" color="text.secondary">
                Notes
              </Typography>
              <Typography variant="body1" sx={{ mb: 2 }}>
                {password.notes}
              </Typography>
            </>
          )}

          <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
            <Chip
              label={password.folderId ? `Folder: ${password.folderId}` : 'No folder'}
              size="small"
              variant="outlined"
            />
            {password.isFavorite && <Chip label="Favorite" size="small" color="warning" />}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
