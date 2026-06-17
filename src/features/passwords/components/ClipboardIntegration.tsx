import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Tabs, 
  Tab, 
  Button,
  Divider,
  Alert,
  Chip,
  LinearProgress,
  Card,
  CardContent,
  Grid
} from '@mui/material';
import { 
  ContentCopy, 
  Security, 
  History, 
  Analytics,
  Settings,
  Warning,
  CheckCircle,
  Error
} from '@mui/icons-material';
import { ClipboardButton } from './ClipboardButton';
import { ClipboardWarning } from './ClipboardWarning';
import { ClipboardHistory } from './ClipboardHistory';
import { ClipboardAnalytics } from './ClipboardAnalytics';
import { SecureClipboardModal } from './SecureClipboardModal';
import { ClipboardPermissionPrompt } from './ClipboardPermissionPrompt';
import { useClipboard } from '../hooks/useClipboard';
import { useClipboardSecurity } from '../hooks/useClipboardSecurity';
import { checkClipboardSecurity } from '../utils/clipboardSecurity';
import { validateClipboardContent } from '../utils/clipboardValidation';
import { toast } from 'react-toastify';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel({ children, value, index }: TabPanelProps) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`clipboard-tabpanel-${index}`}
      aria-labelledby={`clipboard-tab-${index}`}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

export function ClipboardIntegration() {
  const [tabValue, setTabValue] = useState(0);
  const [showPermissionPrompt, setShowPermissionPrompt] = useState(false);
  const [showSecureModal, setShowSecureModal] = useState(false);
  const [securityEvents, setSecurityEvents] = useState<any[]>([]);
  const [validationResults, setValidationResults] = useState<any>(null);

  const { isAvailable, isSecure, permissions, history, copy, clear } = useClipboard();
  const { 
    isSecure: securityIsSecure, 
    securityScore, 
    events,
    settings
  } = useClipboardSecurity();

  useEffect(() => {
    refreshSecurityEvents();
  }, []);

  const refreshSecurityEvents = () => {
    const events = checkClipboardSecurity();
    setSecurityEvents(events);
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleCopyTest = async () => {
    try {
      await copy('test_password_123');
      toast.success('Test copy completed');
    } catch (error) {
      toast.error('Test copy failed');
    }
  };

  const handleValidateContent = () => {
    const result = validateClipboardContent('test_password_123');
    setValidationResults(result);
  };

  const getSecurityStatusColor = () => {
    if (!isAvailable) return 'error';
    if (!isSecure || !securityIsSecure) return 'warning';
    if (securityScore >= 80) return 'success';
    return 'warning';
  };

  const getSecurityStatusIcon = () => {
    if (!isAvailable) return <Error />;
    if (!isSecure || !securityIsSecure) return <Warning />;
    if (securityScore >= 80) return <CheckCircle />;
    return <Warning />;
  };

  const getSecurityStatusText = () => {
    if (!isAvailable) return 'Clipboard not available';
    if (!isSecure || !securityIsSecure) return 'Security issues detected';
    if (securityScore >= 80) return 'Secure';
    return 'Low security score';
  };

  return (
    <Box sx={{ p: 3 }}>
      <Paper elevation={2} sx={{ borderRadius: 3, overflow: 'hidden' }}>
        <Box sx={{ p: 3, backgroundColor: 'primary.main', color: 'white' }}>
          <Typography variant="h5" component="h1">
            Clipboard Integration
          </Typography>
          <Typography variant="body2" sx={{ mt: 1, opacity: 0.9 }}>
            Comprehensive clipboard management with security features
          </Typography>
        </Box>

        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="clipboard tabs">
            <Tab
              icon={<ContentCopy />}
              label="Basic Operations"
              aria-controls="clipboard-tabpanel-0"
              id="clipboard-tab-0"
            />
            <Tab
              icon={<Security />}
              label="Security"
              aria-controls="clipboard-tabpanel-1"
              id="clipboard-tab-1"
            />
            <Tab
              icon={<History />}
              label="History"
              aria-controls="clipboard-tabpanel-2"
              id="clipboard-tab-2"
            />
            <Tab
              icon={<Analytics />}
              label="Analytics"
              aria-controls="clipboard-tabpanel-3"
              id="clipboard-tab-3"
            />
            <Tab
              icon={<Settings />}
              label="Settings"
              aria-controls="clipboard-tabpanel-4"
              id="clipboard-tab-4"
            />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Basic Clipboard Operations
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                    <ClipboardButton
                      content="test_password_123"
                      size="medium"
                      showToast={true}
                    />
                    <ClipboardButton
                      content="test_password_456"
                      size="medium"
                      showToast={true}
                    />
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Typography variant="h6" gutterBottom>
                    Status
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    {getSecurityStatusIcon()}
                    <Typography variant="body2">
                      {getSecurityStatusText()}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    <Chip
                      label={`Available: ${isAvailable ? 'Yes' : 'No'}`}
                      size="small"
                      color={isAvailable ? 'success' : 'error'}
                    />
                    <Chip
                      label={`Secure: ${isSecure ? 'Yes' : 'No'}`}
                      size="small"
                      color={isSecure ? 'success' : 'warning'}
                    />
                    <Chip
                      label={`Score: ${securityScore}%`}
                      size="small"
                      color={securityScore >= 80 ? 'success' : 'warning'}
                    />
                  </Box>

                  <Button
                    variant="contained"
                    onClick={handleCopyTest}
                    disabled={!isAvailable || !isSecure}
                    fullWidth
                    sx={{ mb: 2 }}
                  >
                    Test Copy Operation
                  </Button>

                  <Button
                    variant="outlined"
                    onClick={() => setShowSecureModal(true)}
                    fullWidth
                  >
                    Open Secure Clipboard
                  </Button>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Quick Actions
                  </Typography>

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Button
                      variant="outlined"
                      startIcon={<Security />}
                      onClick={() => setShowPermissionPrompt(true)}
                      disabled={!isAvailable}
                    >
                      Check Permissions
                    </Button>

                    <Button
                      variant="outlined"
                      startIcon={<History />}
                      onClick={() => setTabValue(2)}
                    >
                      View History
                    </Button>

                    <Button
                      variant="outlined"
                      startIcon={<Analytics />}
                      onClick={() => setTabValue(4)}
                    >
                      View Analytics
                    </Button>

                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<ContentCopy />}
                      onClick={clear}
                      disabled={history.length === 0}
                    >
                      Clear Clipboard
                    </Button>
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Typography variant="h6" gutterBottom>
                    Validation
                  </Typography>
                  <Button
                    variant="outlined"
                    onClick={handleValidateContent}
                    fullWidth
                  >
                    Validate Content
                  </Button>

                  {validationResults && (
                    <Box sx={{ mt: 2, p: 2, backgroundColor: 'background.default', borderRadius: 1 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Validation Results:
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Typography variant="body2">
                          Valid: {validationResults.isValid ? 'Yes' : 'No'}
                        </Typography>
                        <Chip
                          label={`Score: ${validationResults.score}%`}
                          size="small"
                          color={validationResults.score >= 80 ? 'success' : 'warning'}
                        />
                      </Box>
                      {validationResults.errors.length > 0 && (
                        <Box>
                          <Typography variant="caption" color="error.main">
                            Errors:
                          </Typography>
                          <ul style={{ margin: 0, paddingLeft: 16 }}>
                            {validationResults.errors.map((error: string, index: number) => (
                              <li key={index}>
                                <Typography variant="caption" color="error.main">
                                  {error}
                                </Typography>
                              </li>
                            ))}
                          </ul>
                        </Box>
                      )}
                      {validationResults.warnings.length > 0 && (
                        <Box>
                          <Typography variant="caption" color="warning.main">
                            Warnings:
                          </Typography>
                          <ul style={{ margin: 0, paddingLeft: 16 }}>
                            {validationResults.warnings.map((warning: string, index: number) => (
                              <li key={index}>
                                <Typography variant="caption" color="warning.main">
                                  {warning}
                                </Typography>
                              </li>
                            ))}
                          </ul>
                        </Box>
                      )}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Security Status
                  </Typography>
                  <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      {getSecurityStatusIcon()}
                      <Typography variant="h6">
                        {getSecurityStatusText()}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={securityScore}
                      color={getSecurityStatusColor()}
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      Security Score: {securityScore}%
                    </Typography>
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Typography variant="h6" gutterBottom>
                    Security Events
                  </Typography>
                  {securityEvents.length > 0 ? (
                    <Box>
                      {securityEvents.map((event) => (
                        <Alert
                          key={event.id}
                          severity={event.severity === 'critical' ? 'error' : event.severity === 'high' ? 'warning' : 'info'}
                          sx={{ mb: 1 }}
                        >
                          <Typography variant="body2">
                            {event.message}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(event.timestamp).toLocaleString()}
                          </Typography>
                        </Alert>
                      ))}
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No security events detected
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Permissions
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Clipboard Permission:
                    </Typography>
                    <Chip
                      label={permissions || 'Not available'}
                      size="small"
                      color={permissions === 'granted' ? 'success' : 'warning'}
                    />
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Typography variant="h6" gutterBottom>
                    Security Settings
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2">Auto-clear:</Typography>
                      <Typography variant="body2" fontWeight="medium">
                        {settings.autoClear ? 'Enabled' : 'Disabled'}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2">Clear Delay:</Typography>
                      <Typography variant="body2" fontWeight="medium">
                        {settings.clearDelay}ms
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2">Require Permission:</Typography>
                      <Typography variant="body2" fontWeight="medium">
                        {settings.requirePermission ? 'Yes' : 'No'}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2">Encrypt Content:</Typography>
                      <Typography variant="body2" fontWeight="medium">
                        {settings.encryptContent ? 'Yes' : 'No'}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2">Show Warnings:</Typography>
                      <Typography variant="body2" fontWeight="medium">
                        {settings.showWarnings ? 'Yes' : 'No'}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <ClipboardHistory maxItems={20} autoRefresh={true} />
        </TabPanel>

        <TabPanel value={tabValue} index={3}>
          <ClipboardAnalytics />
        </TabPanel>

        <TabPanel value={tabValue} index={4}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Clipboard Integration Settings
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Configure clipboard integration behavior and security settings.
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" gutterBottom>
                Integration Status
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">Integration Active:</Typography>
                  <Chip label="Active" color="success" size="small" />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">Version:</Typography>
                  <Typography variant="body2" fontWeight="medium">1.0.0</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">Last Updated:</Typography>
                  <Typography variant="body2" fontWeight="medium">Today</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </TabPanel>
      </Paper>

      <ClipboardWarning show={true} />

      <SecureClipboardModal
        open={showSecureModal}
        onClose={() => setShowSecureModal(false)}
        title="Secure Clipboard Operations"
        content="test_content"
        showHistory={true}
        showSecurity={true}
        showWarnings={true}
      />

      <ClipboardPermissionPrompt
        open={showPermissionPrompt}
        onClose={() => setShowPermissionPrompt(false)}
        onGrant={() => {
          setShowPermissionPrompt(false);
          toast.success('Clipboard permissions granted');
        }}
      />
    </Box>
  );
}
