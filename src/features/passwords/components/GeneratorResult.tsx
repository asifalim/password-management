import React from 'react';
import { Box, Typography, Paper, IconButton, Button, LinearProgress, Chip } from '@mui/material';
import { ContentCopy, Refresh, Visibility, VisibilityOff } from '@mui/icons-material';
import { type PasswordGenerationResult, getPasswordStrengthLabel, getPasswordStrengthColor, estimateCrackTime } from '../utils/generator';
import { secureCopyToClipboard } from '../../../shared/lib/clipboard';
import { toast } from 'react-toastify';

interface GeneratorResultProps {
  result: PasswordGenerationResult | null;
  isGenerating: boolean;
  onCopy: (result: PasswordGenerationResult) => void;
  onRegenerate: () => void;
  copiedId: string | null;
}

export function GeneratorResult({
  result,
  isGenerating,
  onCopy,
  onRegenerate,
  copiedId,
}: GeneratorResultProps) {
  const [showPassword, setShowPassword] = React.useState(false);

  if (isGenerating) {
    return (
      <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h4" color="text.secondary">
          Generating...
        </Typography>
        <LinearProgress sx={{ mt: 2 }} />
      </Paper>
    );
  }

  if (!result) {
    return (
      <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          Click "Generate Password" to create a strong password
        </Typography>
      </Paper>
    );
  }

  const maskedPassword = '•'.repeat(result.password.length);

  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">Generated Password</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Chip
            label={getPasswordStrengthLabel(result.strength)}
            color={getPasswordStrengthColor(result.strength)}
            size="small"
          />
          <Chip
            label={`${result.entropy.toFixed(1)} bits`}
            size="small"
            variant="outlined"
          />
        </Box>
      </Box>

      <Paper
        variant="outlined"
        sx={{
          p: 2,
          backgroundColor: 'background.default',
          fontFamily: 'monospace',
          fontSize: '1.5rem',
          textAlign: 'center',
          mb: 2,
          wordBreak: 'break-all',
          letterSpacing: '0.05em',
        }}
      >
        <Typography variant="h5" component="code">
          {showPassword ? result.password : maskedPassword}
        </Typography>
      </Paper>

      <LinearProgress
        variant="determinate"
        value={result.strength}
        color={getPasswordStrengthColor(result.strength)}
        sx={{ height: 6, borderRadius: 3, mb: 2 }}
      />

      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
        <IconButton
          onClick={() => setShowPassword(!showPassword)}
          color={showPassword ? 'primary' : 'default'}
          size="small"
        >
          {showPassword ? <VisibilityOff /> : <Visibility />}
        </IconButton>

        <Button
          variant="contained"
          startIcon={copiedId === result.password ? undefined : <ContentCopy />}
          onClick={() => onCopy(result)}
          color={copiedId === result.password ? 'success' : 'primary'}
          size="small"
        >
          {copiedId === result.password ? 'Copied!' : 'Copy'}
        </Button>

        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={onRegenerate}
          size="small"
        >
          Regenerate
        </Button>
      </Box>
    </Paper>
  );
}
