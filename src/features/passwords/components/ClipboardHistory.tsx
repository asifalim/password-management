import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  IconButton, 
  Paper, 
  List, 
  ListItem, 
  ListItemText, 
  ListItemIcon,
  Chip,
  Collapse,
  Fade,
  useTheme
} from '@mui/material';
import { 
  ContentCopy, 
  CheckCircle, 
  Warning, 
  Error,
  Delete,
  History,
  Visibility,
  FileCopy
} from '@mui/icons-material';
import { getClipboardHistory, clearClipboardHistory, type ClipboardOperation } from '../../../shared/lib/clipboard';

interface ClipboardHistoryProps {
  maxItems?: number;
  showEmpty?: boolean;
  autoRefresh?: boolean;
  refreshInterval?: number;
}

export function ClipboardHistory({
  maxItems = 10,
  showEmpty = true,
  autoRefresh = true,
  refreshInterval = 5000,
}: ClipboardHistoryProps) {
  const [history, setHistory] = useState<ClipboardOperation[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const theme = useTheme();

  const refreshHistory = () => {
    const clipboardHistory = getClipboardHistory();
    setHistory(clipboardHistory.slice(0, maxItems));
  };

  const handleClearHistory = () => {
    clearClipboardHistory();
    setHistory([]);
  };

  const getOperationIcon = (operation: ClipboardOperation) => {
    switch (operation.type) {
      case 'copy':
        return operation.success ? (
          <CheckCircle color="success" fontSize="small" />
        ) : (
          <Error color="error" fontSize="small" />
        );
      case 'paste':
        return <FileCopy color="info" fontSize="small" />;
      case 'cut':
        return <ContentCopy color="warning" fontSize="small" />;
      default:
        return <History color="disabled" fontSize="small" />;
    }
  };

  const getOperationColor = (operation: ClipboardOperation) => {
    if (!operation.success) return 'error.main';
    return 'success.main';
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - timestamp) / 1000);

    if (diffInSeconds < 60) {
      return `${diffInSeconds}s ago`;
    } else if (diffInSeconds < 3600) {
      return `${Math.floor(diffInSeconds / 60)}m ago`;
    } else if (diffInSeconds < 86400) {
      return `${Math.floor(diffInSeconds / 3600)}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const getContentPreview = (operation: ClipboardOperation) => {
    if (operation.contentLength) {
      return `${operation.contentLength} characters`;
    }
    return 'No content';
  };

  useEffect(() => {
    refreshHistory();

    if (autoRefresh && refreshInterval > 0) {
      const timer = setInterval(refreshHistory, refreshInterval);
      return () => clearInterval(timer);
    }
  }, [maxItems, autoRefresh, refreshInterval]);

  if (history.length === 0 && !showEmpty) {
    return null;
  }

  return (
    <Paper
      elevation={2}
      sx={{
        p: 2,
        borderRadius: 2,
        backgroundColor: theme.palette.background.paper,
        border: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <History color="primary" />
          <Typography variant="h6" component="h2">
            Clipboard History
          </Typography>
          <Chip 
            label={history.length} 
            size="small" 
            color="primary" 
            variant="outlined"
          />
        </Box>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton
            size="small"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-label="expand history"
          >
            <Visibility />
          </IconButton>
          <IconButton
            size="small"
            onClick={handleClearHistory}
            disabled={history.length === 0}
            aria-label="clear history"
          >
            <Delete />
          </IconButton>
        </Box>
      </Box>

      <Fade in={history.length > 0} timeout={500}>
        <Box>
          <List dense>
            {history.map((operation, index) => (
              <React.Fragment key={operation.id}>
                <ListItem
                  sx={{
                    borderRadius: 1,
                    mb: 0.5,
                    backgroundColor: operation.success 
                      ? theme.palette.success.light + '20'
                      : theme.palette.error.light + '20',
                    '&:hover': {
                      backgroundColor: operation.success
                        ? theme.palette.success.light + '40'
                        : theme.palette.error.light + '40',
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    {getOperationIcon(operation)}
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2" fontWeight="medium">
                          {operation.type.toUpperCase()}
                        </Typography>
                        <Chip
                          label={formatTimestamp(operation.timestamp)}
                          size="small"
                          color={operation.success ? 'success' : 'error'}
                          variant="outlined"
                        />
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          {getContentPreview(operation)}
                        </Typography>
                        {operation.error && (
                          <Typography variant="caption" color="error.main" display="block">
                            Error: {operation.error}
                          </Typography>
                        )}
                      </Box>
                    }
                  />
                </ListItem>
                {isExpanded && index < history.length - 1 && (
                  <Box sx={{ height: 1, ml: 2, borderLeft: `1px solid ${theme.palette.divider}` }} />
                )}
              </React.Fragment>
            ))}
          </List>

          {history.length > 0 && (
            <Box sx={{ mt: 2, textAlign: 'center' }}>
              <Typography variant="caption" color="text.secondary">
                Showing last {Math.min(history.length, maxItems)} operations
              </Typography>
            </Box>
          )}
        </Box>
      </Fade>

      {history.length === 0 && showEmpty && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <History sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
          <Typography variant="body2" color="text.secondary">
            No clipboard history available
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Copy or paste content to see history
          </Typography>
        </Box>
      )}
    </Paper>
  );
}
