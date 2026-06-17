import React from 'react';
import { Box, Typography, Slider, Switch, FormControlLabel, Button, Chip, Divider } from '@mui/material';
import { RestartAlt } from '@mui/icons-material';
import { type PasswordGenerationOptions, getPasswordStrengthLabel } from '../utils/generator';
import { type CharacterSet, getCharacterSetDescription } from '../utils/characterSets';

interface GeneratorOptionsProps {
  options: PasswordGenerationOptions;
  characterSets: CharacterSet[];
  onUpdateOptions: (updates: Partial<PasswordGenerationOptions>) => void;
  onToggleCharSet: (name: string) => void;
  onSetLength: (length: number) => void;
  onReset: () => void;
}

export function GeneratorOptions({
  options,
  characterSets,
  onUpdateOptions,
  onToggleCharSet,
  onSetLength,
  onReset,
}: GeneratorOptionsProps) {
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">Options</Typography>
        <Button
          size="small"
          startIcon={<RestartAlt />}
          onClick={onReset}
        >
          Reset
        </Button>
      </Box>

      <Box sx={{ mb: 3 }}>
        <Typography variant="body2" gutterBottom>
          Length: {options.length} characters
        </Typography>
        <Slider
          value={options.length}
          onChange={(_, value) => onSetLength(value as number)}
          min={4}
          max={128}
          step={1}
          marks={[
            { value: 4, label: '4' },
            { value: 16, label: '16' },
            { value: 32, label: '32' },
            { value: 64, label: '64' },
            { value: 128, label: '128' },
          ]}
        />
      </Box>

      <Divider sx={{ my: 2 }} />

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {characterSets.map(set => (
          <FormControlLabel
            key={set.name}
            control={
              <Switch
                checked={set.enabled}
                onChange={() => onToggleCharSet(set.name)}
              />
            }
            label={
              <Box>
                <Typography variant="body2">
                  {getCharacterSetDescription(set.name)}
                </Typography>
              </Box>
            }
          />
        ))}
      </Box>

      <Divider sx={{ my: 2 }} />

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <FormControlLabel
          control={
            <Switch
              checked={options.excludeAmbiguous}
              onChange={(e) => onUpdateOptions({ excludeAmbiguous: e.target.checked })}
            />
          }
          label={
            <Box>
              <Typography variant="body2">Exclude ambiguous</Typography>
              <Typography variant="caption" color="text.secondary">
                Exclude characters like l, 1, I, 0, O
              </Typography>
            </Box>
          }
        />

        <FormControlLabel
          control={
            <Switch
              checked={options.excludeSimilar}
              onChange={(e) => onUpdateOptions({ excludeSimilar: e.target.checked })}
            />
          }
          label={
            <Box>
              <Typography variant="body2">Exclude similar</Typography>
              <Typography variant="caption" color="text.secondary">
                Exclude similar looking characters
              </Typography>
            </Box>
          }
        />
      </Box>

      <Box sx={{ mt: 2 }}>
        <Typography variant="body2" gutterBottom>
          Minimum requirements
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Chip
            label={`Numbers: ${options.minNumbers}`}
            size="small"
            variant="outlined"
            onDelete={() => onUpdateOptions({ minNumbers: Math.max(0, options.minNumbers - 1) })}
            onClick={() => onUpdateOptions({ minNumbers: options.minNumbers + 1 })}
          />
          <Chip
            label={`Special: ${options.minSpecial}`}
            size="small"
            variant="outlined"
            onDelete={() => onUpdateOptions({ minSpecial: Math.max(0, options.minSpecial - 1) })}
            onClick={() => onUpdateOptions({ minSpecial: options.minSpecial + 1 })}
          />
        </Box>
      </Box>
    </Box>
  );
}
