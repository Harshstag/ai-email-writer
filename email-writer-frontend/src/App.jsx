import React, { useState } from "react";
import "./App.css";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import IconButton from "@mui/material/IconButton";
import Divider from "@mui/material/Divider";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import Avatar from "@mui/material/Avatar";
import Tooltip from "@mui/material/Tooltip";

import SendIcon from "@mui/icons-material/Send";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import axios from "axios";

function App() {
  const [emailContent, setEmailContent] = useState("");
  const [tone, setTone] = useState("professional");
  const [result, setResult] = useState("");
  const [suggestions, setSuggestions] = useState("");
  const [length, setLength] = useState("medium");
  const [loading, setLoading] = useState(false);
  const [snackOpen, setSnackOpen] = useState(false);
  const [mode, setMode] = useState("dark");

  const toggleMode = () => setMode((m) => (m === "dark" ? "light" : "dark"));

  const theme = createTheme({
    palette: {
      mode,
      // switch primary to a brighter blue so AppBar becomes blue
      primary: { main: "#primary" },
      secondary: { main: "#f5f7ff" },
      background: {
        default: mode === "dark" ? "#071122" : "#f5f7ff",
        paper: mode === "dark" ? "#0b1220" : "#ffffff",
      },
    },
    shape: {
      // increase global rounding for a modern look
      borderRadius: 12,
    },
  });

  const generateReply = async () => {
    if (!emailContent.trim()) {
      setResult("Please paste the original email content to generate a reply.");
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:9090/api/email/generate",
        { emailContent, tone, suggestions: suggestions || "", length }
      );
      const data = response?.data;
      setResult(
        typeof data === "string" ? data : JSON.stringify(data, null, 2)
      );
    } catch (err) {
      console.error(err);
      const toneIntro =
        {
          professional:
            "Thank you for your message. I appreciate the information.",
          formal:
            "I hope this message finds you well. Thank you for reaching out.",
          casual: "Thanks for the message — I appreciate the update!",
          friendly: "Thanks so much for your email! I hope you're doing well.",
          concise: "Thanks. Here's a short reply regarding your points.",
        }[tone] || "Thank you for your message.";
      setResult(
        `${toneIntro}\n\nI read your email and here are my thoughts:\n- (Add your points here)\n\n`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text || "");
      setSnackOpen(true);
    } catch (e) {
      console.log(e);
    }
  };

  const closeSnack = () => setSnackOpen(false);

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ bgcolor: "background.default", minHeight: "100vh", pb: 6 }}>
        <AppBar position="static" color="transparent" elevation={0}>
          <Container maxWidth="md">
            <Box
              sx={{
                bgcolor: "primary.main",
                borderRadius: (theme) => theme.shape.borderRadius,
                mt: 1,
                px: 1,
              }}
            >
              <Toolbar disableGutters sx={{ gap: 2, px: 0 }}>
                <Avatar
                  sx={{ bgcolor: "secondary.main", width: 38, height: 38 }}
                >
                  ER
                </Avatar>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" sx={{ color: "#ffffffff" }}>
                    AI Email Assistant
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ opacity: 0.9, color: "#ffffffff" }}
                  >
                    by HarshStag
                  </Typography>
                </Box>
                <Tooltip title="Magic tone">
                  <IconButton sx={{ color: "primary.contrastText" }}>
                    <AutoAwesomeIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip
                  title={
                    mode === "dark"
                      ? "Switch to light mode"
                      : "Switch to dark mode"
                  }
                >
                  <IconButton
                    sx={{
                      color: (theme) =>
                        mode === "dark"
                          ? "#ffffff"
                          : theme.palette.primary.contrastText,
                    }}
                    onClick={toggleMode}
                    aria-label="toggle theme"
                  >
                    {mode === "dark" ? (
                      <Brightness7Icon />
                    ) : (
                      <Brightness4Icon />
                    )}
                  </IconButton>
                </Tooltip>
              </Toolbar>
            </Box>
          </Container>
        </AppBar>

        <Container maxWidth="md" sx={{ mt: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={12}>
              <Paper sx={{ p: 2 }} elevation={4}>
                <Stack spacing={2}>
                  <Typography variant="subtitle1">Original email</Typography>

                  <TextField
                    label="Paste original email"
                    placeholder="Hi, I wanted to follow up on..."
                    multiline
                    minRows={8}
                    fullWidth
                    value={emailContent}
                    onChange={(e) => setEmailContent(e.target.value)}
                    variant="outlined"
                    sx={{
                      backgroundColor: "background.paper",
                      borderRadius: (theme) => theme.shape.borderRadius,
                      "& .MuiInputLabel-root": {
                        color: (theme) => theme.palette.text.secondary,
                      },
                      "& .MuiInputLabel-root.Mui-focused": {
                        color: (theme) =>
                          mode === "dark"
                            ? "#ffffff"
                            : theme.palette.secondary.main,
                      },
                      "& .MuiSelect-select, & .MuiInputBase-input": {
                        color: (theme) =>
                          mode === "dark"
                            ? "#ffffff"
                            : theme.palette.text.primary,
                      },
                      "& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline":
                        { borderColor: (theme) => theme.palette.divider },
                      "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline":
                        {
                          borderColor: (theme) =>
                            mode === "dark"
                              ? "#ffffff"
                              : theme.palette.secondary.main,
                        },
                    }}
                  />

                  <Box>
                    <Typography variant="body2" sx={{ mb: 0.5 }}>
                      My Suggestion
                    </Typography>
                    <Box
                      sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}
                    >
                      <TextField
                        placeholder="Short suggestion..."
                        multiline
                        minRows={2}
                        maxRows={2}
                        fullWidth
                        value={suggestions}
                        onChange={(e) => setSuggestions(e.target.value)}
                        variant="outlined"
                        size="small"
                        sx={{
                          backgroundColor: "background.paper",
                          borderRadius: (theme) => theme.shape.borderRadius,
                        }}
                      />
                      {/* 'Use generated' button removed per request; suggestion is editable manually and will be sent with Generate */}
                    </Box>
                  </Box>

                  <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                    <FormControl
                      size="small"
                      sx={{
                        minWidth: 180,
                        "& .MuiInputLabel-root": {
                          color: (theme) => theme.palette.text.secondary,
                        },
                        "& .MuiInputLabel-root.Mui-focused": {
                          color: (theme) =>
                            mode === "dark"
                              ? "#ffffff"
                              : theme.palette.secondary.main,
                        },
                        "& .MuiSelect-select": {
                          color: (theme) =>
                            mode === "dark"
                              ? "#ffffff"
                              : theme.palette.text.primary,
                        },
                      }}
                    >
                      <InputLabel id="tone-label">Tone</InputLabel>
                      <Select
                        labelId="tone-label"
                        value={tone}
                        label="Tone"
                        onChange={(e) => setTone(e.target.value)}
                      >
                        <MenuItem value="professional">Professional</MenuItem>
                        <MenuItem value="formal">Formal</MenuItem>
                        <MenuItem value="friendly">Friendly</MenuItem>
                        <MenuItem value="casual">Casual</MenuItem>
                        <MenuItem value="concise">Concise</MenuItem>
                      </Select>
                    </FormControl>

                    <FormControl
                      size="small"
                      sx={{
                        minWidth: 180,
                        "& .MuiInputLabel-root": {
                          color: (theme) => theme.palette.text.secondary,
                        },
                        "& .MuiInputLabel-root.Mui-focused": {
                          color: (theme) =>
                            mode === "dark"
                              ? "#ffffff"
                              : theme.palette.secondary.main,
                        },
                        "& .MuiSelect-select": {
                          color: (theme) =>
                            mode === "dark"
                              ? "#ffffff"
                              : theme.palette.text.primary,
                        },
                      }}
                    >
                      <InputLabel id="length-label">Length</InputLabel>
                      <Select
                        labelId="length-label"
                        value={length}
                        label="Length"
                        onChange={(e) => setLength(e.target.value)}
                      >
                        <MenuItem value="short">Short</MenuItem>
                        <MenuItem value="medium">Medium</MenuItem>
                        <MenuItem value="long">Long</MenuItem>
                      </Select>
                    </FormControl>

                    <Box sx={{ flexGrow: 1 }} />

                    <Button
                      variant="contained"
                      sx={{ borderRadius: (theme) => theme.shape.borderRadius }}
                      startIcon={
                        loading ? (
                          <CircularProgress size={18} color="inherit" />
                        ) : (
                          <SendIcon />
                        )
                      }
                      onClick={generateReply}
                      disabled={loading}
                      color="primary"
                    >
                      {loading ? "Generating" : "Generate Reply"}
                    </Button>
                  </Box>
                </Stack>
              </Paper>
            </Grid>

            <Grid item xs={12} md={12}>
              <Paper sx={{ p: 2 }} elevation={2}>
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}
                >
                  <Typography variant="subtitle1" sx={{ flexGrow: 1 }}>
                    Generated Reply
                  </Typography>
                  <IconButton
                    onClick={() => handleCopy(result)}
                    disabled={!result}
                  >
                    <ContentCopyIcon />
                  </IconButton>
                </Box>

                <Divider sx={{ mb: 1 }} />

                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    whiteSpace: "pre-wrap",
                    minHeight: 220,
                    borderRadius: 2,
                  }}
                >
                  {result || (
                    <Typography color="text.secondary">
                      Your generated reply will appear here.
                    </Typography>
                  )}
                </Paper>
              </Paper>
            </Grid>
          </Grid>
        </Container>

        <Snackbar open={snackOpen} autoHideDuration={2200} onClose={closeSnack}>
          <Alert onClose={closeSnack} severity="success" sx={{ width: "100%" }}>
            Copied to clipboard
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}

export default App;
