import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import {
  Box,
  Container,
  FormControl,
  FormControlLabel,
  FormLabel,
  RadioGroup,
  Radio,
  Typography,
  TextField,
  MenuItem,
  Select,
  InputLabel,
  Button,
  IconButton,
  Snackbar,
  Alert
} from "@mui/material";
import axios from "axios";
import { useNavigate } from "react-router";
import { useParams } from "react-router";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

const surveyData = {
  "questions": [
    {
      "question": "What is the Voter's status?",
      "options": [
        "In Current Address",
        "Moved to another address in the same constituency",
        "Moved to different constituency",
        "Working abroad",
        "Passed away"
      ],
      "required": true
    },
    {
      "question": "Voter Type:",
      "options": ["Party Member", "Party Supporter", "Public", "Another Party Member"]
    },
    {
      "question": "WhatsApp No.?",
      "type": "text"
    },
    {
      "question": "Who did you vote for 2016?",
      "options": [
        "AIADMK", "DMK", "BJP", "INC", "NTK", "VCK", "MDMK", "CPI", "CPM",
        "PMK", "DMDK", "Muslim Parties (Specify)", "Others (Specify)", "Independent (Specify)", "NOTA"
      ]
    },
    {
      "question": "Who did you vote for 2021?",
      "options": [
        "AIADMK", "DMK", "BJP", "INC", "NTK", "VCK", "MDMK", "CPI", "CPM",
        "PMK", "DMDK", "MNM", "Muslim Parties (Specify)", "Others (Specify)", "Independent (Specify)", "NOTA"
      ]
    },
    {
      "question": "Who will you vote for 2026?",
      "options": [
        "AIADMK", "DMK", "BJP", "INC", "NTK", "TVK", "VCK", "MDMK", "CPI", "CPM",
        "PMK", "DMDK", "MNM", "Muslim Parties (Specify)", "Others (Specify)", "Independent (Specify)", "NOTA"
      ]
    },
    {
      "question": "How is the performance of the then Chief Minister Edappadi K. Palaniswami from 2017-2021?",
      "options": ["Bad", "Average", "Good", "Very good"]
    },
    {
      "question": "How is the performance of the current Chief Minister Stalin from 2021-2026?",
      "options": ["Bad", "Average", "Good", "Very good"]
    },
    {
      "question": "How is the performance of your current MLA?",
      "options": ["Bad", "Average", "Good", "Very good"]
    }
  ]
};

export default function Survey({ currentUser, onLogout }) {
  const { id } = useParams();
  const [voter, setVoter] = useState(null);
  const [verifiedMap, setVerifiedMap] = useState({});
  const [responses, setResponses] = useState({});
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  const navigate = useNavigate();

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({
      open: true,
      message,
      severity
    });
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  useEffect(() => {
    if (id) {
      handleGetVoterData(id);
    }
  }, [id]);

  const handleGetVoterData = async (id) => {
    try {
      const response = await axios.get(`http://172.20.10.4:8080/api2/file/getFileData/${id}`);
      setVoter(response.data);
      showSnackbar('Voter data loaded successfully', 'success');
    } catch (e) {
      console.log(e);
      showSnackbar('Failed to load voter data', 'error');
    }
  };

  const handleChange = (question, value) => {
    setResponses(prev => ({ ...prev, [question]: value }));
  };

  const handleSubmit = async () => {
  try {
    const formData = new FormData();

    formData.append("booth", voter?.booth || responses.booth || "");
    formData.append("constituency", voter?.assemblyConstituency || responses.assemblyConstituency || "");
    formData.append("houseNumber", voter?.houseNumber || responses.houseNumber || "");
    formData.append("gender", voter?.gender || responses.gender || "");
    formData.append("name", voter?.name || responses.name || "");
    formData.append("voterId", responses["Voter ID"] || voter?.voterId || "");
    formData.append("fileDataId", id || "");

    formData.append("voterStatus", responses["What is the Voter's status?"] || "");
    formData.append("whatsappNumber", responses["WhatsApp No.?"] || "");
    formData.append("ques1", responses["Who did you vote for 2016?"] || "");
    formData.append("ques2", responses["Who did you vote for 2021?"] || "");
    formData.append("ques3", responses["Who will you vote for 2026?"] || "");
    formData.append("ques4", responses["How is the performance of the then Chief Minister Edappadi K. Palaniswami from 2017-2021?"] || "");
    formData.append("ques5", responses["How is the performance of the current Chief Minister Stalin from 2021-2026?"] || "");
    formData.append("ques6", responses["How is the performance of your current MLA?"] || "");

    // After the form submission is successful, mark the voter as verified
    const response = await axios.post("http://172.20.10.4:8080/api2/survey/submit", formData, {
      headers: {
        "Content-Type": "application/json"
      }
    });

    console.log(response.data);
    showSnackbar('Survey submitted successfully!', 'success');

    // Mark this voter as verified after submission
    setVerifiedMap(prev => ({
      ...prev,
      [responses["Voter ID"]]: true,  // Mark the voter ID as verified
    }));

    setTimeout(() => {
      navigate("/user/home");
    }, 2000);

  } catch (e) {
    console.log("Submit error:", e);
    showSnackbar('Failed to submit survey', 'error');
  }
};




  const handleBack = () => {
    navigate("/user/home");
  };

  const handleClear = () => {
    setResponses({});
    showSnackbar('Form cleared', 'info');
  };

  return (
    <>
      <Navbar currentUser={currentUser} onLogout={onLogout} />
      <Box
        sx={{
          height: "auto",
          minHeight: "100vh",
          background: "linear-gradient(135deg, #a8edea, #fed6e3)",
          px: 3,
          py: 4,
          overflow: "auto",
          boxSizing: "border-box",
        }}
      >
        <Container maxWidth="lg">
          <Box display="flex" alignItems="center" mt={3} mb={2}>
            <IconButton onClick={handleBack}>
              <ArrowBackIcon />
            </IconButton>
            <Typography>Back to home page</Typography>
          </Box>
          <Typography variant="h5" textAlign="center">Survey</Typography>

          <Box
            sx={{
              width: "100%",
              mt: 3,
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            {id ? (
              <Box
                sx={{
                  width: { xs: "90%", md: "70%" },
                  bgcolor: "white",
                  borderRadius: 2,
                  p: 2,
                  mx: "auto",
                  display: "flex",
                  flexDirection: "column",
                  gap: 2
                }}
              >
                <Typography variant="h6" fontWeight={700} textAlign="center">Voter Details</Typography>
                <Typography><strong>Name:</strong> {voter?.name}</Typography>
                <Typography><strong>Age:</strong> {parseInt(voter?.age)}</Typography>
                <Typography><strong>Gender:</strong> {voter?.gender}</Typography>
                <Typography><strong>House Number:</strong> {voter?.houseNumber}</Typography>
                <Typography><strong>Assembly Constituency:</strong> {voter?.assemblyConstituency}</Typography>
                <Typography><strong>Booth Number:</strong> {voter?.booth}</Typography>
              </Box>
            ) : (
              <Box
                sx={{
                  width: { xs: "90%", md: "70%" },
                  bgcolor: "white",
                  borderRadius: 2,
                  p: 2,
                  mx: "auto",
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                }}
              >
                <Typography variant="h6" fontWeight={700} textAlign="center">
                  Voter Basic Details
                </Typography>

                <TextField
                  label="What is your full name?"
                  placeholder="Enter full name"
                  value={responses?.name || ""}
                  onChange={(e) => handleChange("name", e.target.value)}
                  fullWidth
                  required
                />

                <TextField
                  label="What is your age?"
                  placeholder="Enter age"
                  type="number"
                  value={responses?.age || ""}
                  onChange={(e) => handleChange("age", e.target.value)}
                  fullWidth
                />

                <FormControl fullWidth>
                  <InputLabel>What is your gender?</InputLabel>
                  <Select
                    value={responses?.gender || ""}
                    label="What is your gender?"
                    onChange={(e) => handleChange("gender", e.target.value)}
                  >
                    <MenuItem value="Male">Male</MenuItem>
                    <MenuItem value="Female">Female</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </Select>
                </FormControl>

                <TextField
                  label="What is your house number?"
                  placeholder="Enter house number"
                  value={responses?.houseNumber || ""}
                  onChange={(e) => handleChange("houseNumber", e.target.value)}
                  fullWidth
                />
              </Box>
            )}

            {voter && (
              <Box
                sx={{
                  width: { xs: "90%", md: "70%" },
                  bgcolor: "white",
                  borderRadius: 2,
                  p: 2,
                  mx: "auto",
                }}
              >
                <FormControl fullWidth>
                  <FormLabel>Voter ID</FormLabel>
                  <TextField
                    variant="outlined"
                    size="small"
                    sx={{ mt: 1 }}
                    placeholder="Enter Voter ID"
                    fullWidth
                    value={responses["Voter ID"] || voter.voterId || ""}
                    onChange={(e) => handleChange("Voter ID", e.target.value)}
                  />
                </FormControl>
              </Box>
            )}

            {surveyData?.questions.map((q, index) => (
              <Box
                key={index}
                sx={{
                  width: { xs: "90%", md: "70%" },
                  bgcolor: "white",
                  borderRadius: 2,
                  p: 2,
                  mx: "auto",
                }}
              >
                <FormControl fullWidth required={q.required || false}>
                  <FormLabel>{q.question}</FormLabel>
                  {q.type === "text" ? (
                    <TextField
                      variant="outlined"
                      size="small"
                      sx={{ mt: 1 }}
                      placeholder={q.question}
                      fullWidth
                      value={responses[q.question] || ""}
                      onChange={e => handleChange(q.question, e.target.value)}
                    />
                  ) : (
                    <RadioGroup
                      value={responses[q.question] || ""}
                      onChange={(e) => handleChange(q.question, e.target.value)}
                    >
                      {q.options?.map((option, idx) => (
                        <FormControlLabel
                          key={idx}
                          value={option}
                          control={<Radio />}
                          label={option}
                          sx={{
                            margin: '4px 0',
                            padding: '8px 12px',
                            borderRadius: '8px',
                            transition: 'all 0.2s ease-in-out',
                            border: '1px solid transparent',
                            '&:hover': {
                              transform: 'scale(1.02)',
                              backgroundColor: 'rgba(25, 118, 210, 0.04)',
                              border: '1px solid rgba(25, 118, 210, 0.2)',
                              boxShadow: '0 2px 8px rgba(25, 118, 210, 0.15)',
                            },
                            '& .MuiFormControlLabel-label': {
                              fontSize: '0.95rem',
                              transition: 'font-weight 0.2s ease-in-out',
                            },
                            '&:hover .MuiFormControlLabel-label': {
                              fontWeight: 500,
                            },
                            '& .MuiRadio-root': {
                              transition: 'color 0.2s ease-in-out',
                            },
                            '&:hover .MuiRadio-root': {
                              color: '#1976d2',
                            }
                          }}
                        />
                      ))}
                    </RadioGroup>
                  )}
                </FormControl>
              </Box>
            ))}

            <Box
              sx={{
                width: { xs: "90%", md: "70%" },
                mx: "auto",
                mt: 3,
                display: "flex",
                justifyContent: "center",
                gap: 2,
              }}
            >
              <Button 
                variant="contained" 
                color="primary" 
                onClick={handleSubmit}
                sx={{
                  px: 4,
                  py: 1.5,
                  fontSize: '1rem',
                  fontWeight: 600,
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(25, 118, 210, 0.3)',
                  }
                }}
              >
                Submit
              </Button>
              <Button 
                variant="outlined" 
                color="secondary" 
                onClick={handleClear}
                sx={{
                  px: 4,
                  py: 1.5,
                  fontSize: '1rem',
                  fontWeight: 600,
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(156, 39, 176, 0.2)',
                  }
                }}
              >
                Clear
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}