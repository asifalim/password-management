import React from 'react';
import { Box, Typography, Paper, Chip, LinearProgress, Card, CardContent, Grid, Button, Alert, Divider } from '@mui/material';
import { ContentCopy, CheckCircle, Error, TrendingUp, Security, Speed } from '@mui/icons-material';
import { useClipboardAnalytics } from '../hooks/useClipboardAnalytics';

interface ClipboardOperation {
  id: string;
  type: string;
  timestamp: number;
  success: boolean;
  error?: string;
  content?: string;
}

interface ClipboardAnalytics {
  totalOperations: number;
  successfulOperations: number;
  failedOperations: number;
  successRate: number;
  averageOperationTime: number;
  peakUsage: number;
  dailyAverage: number;
  mostCopiedContent?: string;
  mostUsedTime?: string;
  recentOperations?: ClipboardOperation[];
}

export function ClipboardAnalytics() {
  const { analytics, isLoading, error, refreshAnalytics } = useClipboardAnalytics() as any;

  const formatTime = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const getSuccessRateColor = (rate: number) => {
    if (rate >= 90) return 'success' as const;
    if (rate >= 70) return 'warning' as const;
    return 'error' as const;
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <LinearProgress sx={{ width: '50%' }} />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        Error loading analytics: {error}
      </Alert>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" component="h2">
          Clipboard Analytics
        </Typography>
        <Button variant="outlined" onClick={refreshAnalytics} startIcon={<TrendingUp />}>
          Refresh
        </Button>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <ContentCopy color="primary" />
                <Box>
                  <Typography variant="h4" component="div">
                    {analytics.totalOperations}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Operations
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <CheckCircle color="success" />
                <Box>
                  <Typography variant="h4" component="div">
                    {analytics.successfulOperations}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Successful Operations
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Error color="error" />
                <Box>
                  <Typography variant="h4" component="div">
                    {analytics.failedOperations}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Failed Operations
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Speed color="info" />
                <Box>
                  <Typography variant="h4" component="div">
                    {analytics.successRate?.toFixed(1)}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Success Rate
                  </Typography>
                </Box>
              </Box>
              <LinearProgress
                variant="determinate"
                value={analytics.successRate || 0}
                color={getSuccessRateColor(analytics.successRate || 0)}
                sx={{ mt: 2 }}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>
              Recent Operations
            </Typography>
            {analytics.recentOperations?.map((operation: ClipboardOperation) => (
              <Box key={operation.id} sx={{ mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip
                    icon={operation.success ? <CheckCircle /> : <Error />}
                    label={operation.type.toUpperCase()}
                    color={operation.success ? 'success' : 'error'}
                    size="small"
                  />
                  <Typography variant="caption" color="text.secondary">
                    {new Date(operation.timestamp).toLocaleString()}
                  </Typography>
                </Box>
                {operation.error && (
                  <Typography variant="caption" color="error.main" display="block" sx={{ ml: 1 }}>
                    Error: {operation.error}
                  </Typography>
                )}
                <Divider sx={{ mt: 1 }} />
              </Box>
            ))}
            {(!analytics.recentOperations || analytics.recentOperations.length === 0) && (
              <Typography variant="body2" color="text.secondary">
                No recent operations
              </Typography>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>
              Usage Statistics
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Average Operation Time
                </Typography>
                <Typography variant="h6">
                  {formatTime(analytics.averageOperationTime || 0)}
                </Typography>
              </Box>

              <Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Peak Usage
                </Typography>
                <Typography variant="h6">
                  {analytics.peakUsage || 0} operations/hour
                </Typography>
              </Box>

              <Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Daily Average
                </Typography>
                <Typography variant="h6">
                  {analytics.dailyAverage || 0} operations/day
                </Typography>
              </Box>
            </Box>

            {analytics.mostCopiedContent && (
              <Box sx={{ mt: 2, p: 2, backgroundColor: 'background.default', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Most Copied Content
                </Typography>
                <Typography variant="body1">
                  {analytics.mostCopiedContent}
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
