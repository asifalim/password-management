import React, { useState, useCallback } from 'react';
import { Box, Typography, Paper, Button, Divider, Chip, Alert } from '@mui/material';
import { Refresh, ContentCopy, CheckCircle, Security } from '@mui/icons-material';
import { usePasswordGenerator } from '../hooks/usePasswordGenerator';
import { GeneratorOptions } from './GeneratorOptions';
import { GeneratorResult } from './GeneratorResult';
import { getPasswordStrengthLabel, getPasswordStrengthColor, estimateCrackTime, type PasswordGenerationResult } from '../utils/generator';
import { secureCopyToClipboard } from '../../../shared/lib/clipboard';
import { toast } from 'react-toastify';

export function PasswordGenerator() {
  const {
    password, options, characterSets, isGenerating, error,
    generate, updateOptions, toggleCharSet, resetOptions, setLength,
  } = usePasswordGenerator();

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleGenerate = useCallback(() => {
    generate();
  }, [generate]);

  const handleCopy = useCallback(async (result: PasswordGenerationResult) => {
    try {
      await secureCopyToClipboard(result.password);
      setCopiedId(result.password);
      toast.success('Password copied to clipboard');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error('Failed to copy password');
    }
  }, []);

  const handleRegenerate = useCallback(() => {
    generate();
  }, [generate]);

  return (
    <Paper elevation={2} sx={{ borderRadius: 3, overflow: 'hidden' }}>
      <Box sx={{ p: 3, backgroundColor: 'primary.main', color: 'white' }}>
        <Typography variant="h5" component="h2">
          Password Generator
        </Typography>
        <Typography variant="body2" sx={{ mt: 1, opacity: 0.9 }}>
          Generate strong, unique passwords for your accounts
        </Typography>
      </Box>

      <Box sx={{ p: 3 }}>
        <GeneratorResult
          result={password}
          isGenerating={isGenerating}
          onCopy={handleCopy}
          onRegenerate={handleRegenerate}
          copiedId={copiedId}
        />

        <Divider sx={{ my: 3 }} />

        <GeneratorOptions
          options={options}
          characterSets={characterSets}
          onUpdateOptions={updateOptions}
          onToggleCharSet={toggleCharSet}
          onSetLength={setLength}
          onReset={resetOptions}
        />

        <Divider sx={{ my: 3 }} />

        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <Button
            variant="contained"
            size="large"
            startIcon={<Refresh />}
            onClick={handleGenerate}
            disabled={isGenerating}
            sx={{ minWidth: 200 }}
          >
            {isGenerating ? 'Generating...' : 'Generate Password'}
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}

        {password && (
          <Box sx={{ mt: 3, p: 2, backgroundColor: 'background.default', borderRadius: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Password Analysis
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Chip
                icon={<Security />}
                label={getPasswordStrengthLabel(password.strength)}
                color={getPasswordStrengthColor(password.strength)}
                size="small"
              />
              <Chip
                label={`Entropy: ${password.entropy.toFixed(1)} bits`}
                size="small"
                variant="outlined"
              />
              <Chip
                label={`Length: ${password.password.length} chars`}
                size="small"
                variant="outlined"
              />
              <Chip
                label={`Crack time: ${estimateCrackTime(password.entropy)}`}
                size="small"
                variant="outlined"
              />
            </Box>
          </Box>
        )}

        <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block', textAlign: 'center' }}>
          Generated passwords are cryptographically secure and never stored or transmitted.
        </Typography>
      </Box>
    </Paper>
  );
}
