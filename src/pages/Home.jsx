import { useEffect, useState } from "react";
import {
    Box,
    Container,
    Typography,
    Grid,
    Card,
    CardContent,
    CardActions,
    Button,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Pagination,
    TextField,
    IconButton,
    Menu,
    Chip,
    Dialog,
    DialogTitle,
    DialogActions,
    DialogContent,
    DialogContentText,
    Snackbar,
    Alert
} from "@mui/material";
import axios from "axios";
import { useNavigate } from "react-router";
import GroupIcon from "@mui/icons-material/Group";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import EditNoteIcon from '@mui/icons-material/EditNote';
import MoreVertIcon from "@mui/icons-material/MoreVert";
import TaskAltIcon from '@mui/icons-material/Verified';
import Navbar from "../components/Navbar";

export default function Home({ currentUser, onLogout }) {
    const [page, setPage] = useState("home");
    const [constituencies, setConstituencies] = useState([]);
    const [booths, setBooths] = useState([]);
    const [selectedConstituency, setSelectedConstituency] = useState("");
    const [voterData, setVoterData] = useState([]);
    const [isVerified, setIsVerified] = useState({});
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [menuState, setMenuState] = useState({});
    const [votedMap, setVotedMap] = useState({});
    const [verifiedMap, setVerifiedMap] = useState({});
    const [confirmVoteOpen, setConfirmVoteOpen] = useState(false);
    const [selectedVoterId, setSelectedVoterId] = useState(null);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success'
    });

    const [filters, setFilters] = useState({
        name: "",
        houseNumber: "",
        serialNumber: "",
        booth: "",
        district: ""
    });

    const itemsPerPage = 21;
    const navigate = useNavigate();

    const showSnackbar = (message, severity = 'success') => {
        setSnackbar({
            open: true,
            message,
            severity
        });
    };

    useEffect(() => {
        const fetchVoterData = async () => {
            try {
                const response = await axios.get("http://172.20.10.4:8080/api2/survey/voters");

                // Filter the data to only include verified voters
                const verifiedVoters = response.data.filter(voter => voter.verified);  // Only keep verified voters

                // Create an object where key is fileDataId and value is verification status (for the filtered data)
                const verifiedVotersObj = verifiedVoters.reduce((acc, voter) => {
                    acc[voter.fileDataId] = voter.verified;  // Map fileDataId to verified status
                    return acc;
                }, {});

                setIsVerified(verifiedVotersObj); // Set the state with only verified voters
                console.log("Verified Voters Object (before state update):", verifiedVotersObj); // Log the object before state update

            } catch (error) {
                console.error("Error fetching voters:", error);
            } finally {
                setLoading(false);
            }
        };

        console.log("Fetching voter data...");

        fetchVoterData();
    }, []);





    const handleSnackbarClose = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    const handleMenuOpen = (event, voterId) => {
        event.stopPropagation();
        setMenuState(prev => ({
            ...prev,
            [voterId]: { anchorEl: event.currentTarget, open: true }
        }));
    };

    const handleMenuClose = (event, voterId) => {
        event.stopPropagation();
        setMenuState(prev => ({
            ...prev,
            [voterId]: { anchorEl: null, open: false }
        }));
    };

    const handleVotedClick = async (e, voterId) => {
        e.stopPropagation();
        setSelectedVoterId(voterId);
        setConfirmVoteOpen(true);
        setMenuState(prev => ({
            ...prev,
            [voterId]: { anchorEl: null, open: false }
        }));
    };

    const confirmVoted = async () => {
        try {
            const res = await axios.put(`http://172.20.10.4:8080/api2/file/markAsVoted/${selectedVoterId}`);
            if (res.status === 200) {
                // Update the votedMap immediately to reflect the UI change
                setVotedMap((prev) => {
                    // Ensure the selected voter ID is marked as voted
                    return { ...prev, [selectedVoterId]: true };
                });

                // You can also update the 'voted' field on the current voter in the UI immediately
                // For example:
                setVoterData((prevData) =>
                    prevData.map((voter) =>
                        voter.id === selectedVoterId
                            ? { ...voter, voted: true }
                            : voter
                    )
                );

                showSnackbar('Voter marked as voted successfully', 'success');
            }
        } catch (error) {
            showSnackbar(error?.response.data || 'Failed to mark voter as voted', 'error');
        } finally {
            setConfirmVoteOpen(false);
            setSelectedVoterId(null);
        }
    };


    useEffect(() => {
        handleFetchConstituencies();
    }, []);

    useEffect(() => {
        if (selectedConstituency) {
            setCurrentPage(1);
            handleFetchVoterData();
            handleFetchBooths();
        }
    }, [selectedConstituency]);

    const handleFetchConstituencies = async () => {
        try {
            const res = await axios.get("http://172.20.10.4:8080/api2/file/distinct-constituencies");
            setConstituencies(res.data);
            showSnackbar(`${res.data.length} constituencies loaded`, 'success');
        } catch (e) {
            console.error(e);
            showSnackbar('Failed to load constituencies', 'error');
        }
    };

    const handleFetchBooths = async () => {
        try {
            const res = await axios.get("http://172.20.10.4:8080/api2/file/distinct-booths");
            setBooths(res.data);
            showSnackbar(`${res.data.length} booths loaded`, 'info');
        } catch (e) {
            console.error(e);
            showSnackbar('Failed to load booths', 'error');
        }
    };

    const handleFetchVoterData = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            params.append('assemblyConstituency', selectedConstituency);

            Object.entries(filters).forEach(([key, value]) => {
                if (value && value.trim()) {
                    params.append(key, value.trim());
                }
            });

            const res = await axios.get(`http://172.20.10.4:8080/api2/file/filter2?${params.toString()}`);
            setVoterData(res.data);
            showSnackbar(`${res.data.length} voters found`, 'success');
        } catch (e) {
            console.error(e);
            showSnackbar('Failed to load voter data', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        setPage("home");
        setSelectedConstituency("");
        setFilters({
            name: "",
            houseNumber: "",
            serialNumber: "",
            boothNumber: "",
            district: ""
        });
        setMenuState({});
        setVotedMap({});
        setVerifiedMap({});
    };

    const handleCardClick = (id) => {
        navigate(`/user/survey/${id}`);
    };

    const handleFilterChange = (field, value) => {
        setFilters(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleApplyFilters = () => {
        setCurrentPage(1);
        handleFetchVoterData();
    };

    const handleClearFilters = () => {
        setFilters({
            name: "",
            houseNumber: "",
            serialNumber: "",
            boothNumber: "",
            district: ""
        });
        setCurrentPage(1);
        if (selectedConstituency) {
            handleFetchVoterData();
        }
        setSelectedConstituency();

        showSnackbar('Filters cleared', 'info');
    };

    const hasActiveFilters = Object.values(filters).some(value => value && value.trim());

    return (
        <>
            <Navbar currentUser={currentUser} onLogout={onLogout} />
            {page === "home" && (
                <Box
                    sx={{
                        height: "calc(100vh - 64px)",
                        background: "linear-gradient(135deg, #a8edea, #fed6e3)",
                        px: 3,
                        py: 4,
                        overflow: "auto",
                        boxSizing: "border-box"
                    }}
                >
                    <Container maxWidth={false} sx={{ width: { xs: "100%", lg: "80%" } }}>
                        <Box sx={{ textAlign: "center", mb: 4 }}>
                            <Typography variant="h4" fontWeight={700} gutterBottom>
                                Choose Survey Type
                            </Typography>
                            <Typography color="text.secondary">
                                Select how you would like to conduct your survey
                            </Typography>
                        </Box>

                        <Grid container spacing={4} justifyContent="center" sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, alignItems: "center" }}>
                            <Grid size={{ xs: 12, sm: 5 }}>
                                <Card
                                    sx={{
                                        borderRadius: 1,
                                        height: "100%",
                                        width: "100%",
                                        textAlign: "center",
                                        transition: "transform 0.3s ease, box-shadow 0.3s ease",
                                        ":hover": { transform: "scale(1.04)", boxShadow: 8 },
                                        display: "flex",
                                        flexDirection: "column",
                                        justifyContent: "space-between",
                                        border: "1px solid rgba(255, 255, 255, 0.2)",
                                        background: "rgba(255, 255, 255, 0.1)",
                                        backdropFilter: "blur(10px)",
                                        WebkitBackdropFilter: "blur(10px)",
                                        boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.37)",
                                    }}
                                >
                                    <CardContent sx={{ pt: 4 }}>
                                        <Box
                                            sx={{
                                                backgroundColor: "#e0f7fa",
                                                p: 2,
                                                borderRadius: "50%",
                                                display: "inline-flex",
                                                mb: 2,
                                            }}
                                        >
                                            <EditNoteIcon fontSize="large" color="primary" />
                                        </Box>
                                        <Typography variant="h6" fontWeight={600}>
                                            Survey with Voter ID
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" mt={1}>
                                            Conduct survey using voter identification for verified responses
                                        </Typography>
                                    </CardContent>
                                    <CardActions sx={{ justifyContent: "center", pb: 3 }}>
                                        <Button
                                            variant="contained"
                                            sx={{
                                                backgroundColor: "#34d399",
                                                px: 4,
                                                ":hover": { backgroundColor: "#10b981" },
                                            }}
                                            onClick={() => setPage("voter-id")}
                                        >
                                            Start Survey
                                        </Button>
                                    </CardActions>
                                </Card>
                            </Grid>

                            <Grid size={{ xs: 12, sm: 5 }}>
                                <Card
                                    sx={{
                                        borderRadius: 1,
                                        height: "100%",
                                        textAlign: "center",
                                        transition: "transform 0.3s ease, box-shadow 0.3s ease",
                                        ":hover": { transform: "scale(1.04)", boxShadow: 8 },
                                        display: "flex",
                                        flexDirection: "column",
                                        justifyContent: "space-between",
                                        border: "1px solid rgba(255, 255, 255, 0.2)",
                                        background: "rgba(255, 255, 255, 0.1)",
                                        backdropFilter: "blur(10px)",
                                        WebkitBackdropFilter: "blur(10px)",
                                        boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.37)",
                                    }}
                                >
                                    <CardContent sx={{ pt: 4 }}>
                                        <Box
                                            sx={{
                                                backgroundColor: "#f0fdf4",
                                                p: 2,
                                                borderRadius: "50%",
                                                display: "inline-flex",
                                                mb: 2,
                                            }}
                                        >
                                            <GroupIcon fontSize="large" color="success" />
                                        </Box>
                                        <Typography variant="h6" fontWeight={600}>
                                            Survey without Voter ID
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" mt={1}>
                                            Conduct anonymous survey without voter identification requirements
                                        </Typography>
                                    </CardContent>
                                    <CardActions sx={{ justifyContent: "center", pb: 3 }}>
                                        <Button
                                            variant="outlined"
                                            sx={{
                                                px: 4,
                                                color: "#10b981",
                                                borderColor: "#10b981",
                                                ":hover": {
                                                    backgroundColor: "#d1fae5",
                                                    borderColor: "#10b981",
                                                },
                                            }}
                                            onClick={() => navigate("/user/survey")}
                                        >
                                            Start Survey
                                        </Button>
                                    </CardActions>
                                </Card>
                            </Grid>
                        </Grid>
                    </Container>
                </Box>
            )}

            {page === "voter-id" && (
                <Box
                    sx={{
                        minHeight: "calc(100vh - 64px)",
                        background: "linear-gradient(135deg, #a8edea, #fed6e3)",
                        px: 2,
                        py: 4,
                        overflow: "auto",
                        boxSizing: "border-box"
                    }}
                >
                    <Container maxWidth="xl">
                        <Box sx={{ mb: 3 }}>
                            <Box
                                sx={{ display: "flex", alignItems: "center", cursor: "pointer", mb: 3 }}
                                onClick={handleBack}
                            >
                                <ArrowBackIcon sx={{ mr: 1 }} />
                                <Typography fontWeight={500}>Back to Survey Selection</Typography>
                            </Box>

                            <Box
                                sx={{
                                    display: "flex",
                                    flexWrap: "wrap",
                                    gap: 2,
                                    alignItems: "center",
                                    p: 2,
                                    borderRadius: 2,
                                    border: "1px solid rgba(255, 255, 255, 0.2)",
                                }}
                            >
                                <FormControl sx={{ width: { xs: "100%", md: 200 } }}>
                                    <InputLabel size="small">Constituency</InputLabel>
                                    <Select
                                        value={selectedConstituency}
                                        onChange={(e) => setSelectedConstituency(e.target.value)}
                                        label="Constituency"
                                        size="small"
                                    >
                                        {constituencies.map((constituency, index) => (
                                            <MenuItem key={index} value={constituency}>
                                                {constituency}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>

                                <FormControl sx={{ width: { xs: "100%", md: 200 } }}>
                                    <InputLabel size="small">Booth Number</InputLabel>
                                    <Select
                                        value={filters.booth}
                                        onChange={(e) => handleFilterChange("booth", e.target.value)}
                                        label="Booth Number"
                                        size="small"
                                    >
                                        {booths.map((booth, index) => (
                                            <MenuItem key={index} value={booth}>
                                                {booth}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>

                                {hasActiveFilters && (
                                    <>
                                        <TextField
                                            label="Name"
                                            value={filters.name}
                                            onChange={(e) => handleFilterChange("name", e.target.value)}
                                            size="small"
                                            sx={{ width: { xs: "100%", md: 200 } }}
                                            placeholder="Enter voter name"
                                        />
                                        <TextField
                                            label="House Number"
                                            value={filters.houseNumber}
                                            onChange={(e) => handleFilterChange("houseNumber", e.target.value)}
                                            size="small"
                                            sx={{ width: { xs: "100%", md: 200 } }}
                                            placeholder="Enter house number"
                                        />
                                        <TextField
                                            label="District"
                                            value={filters.district}
                                            onChange={(e) => handleFilterChange("district", e.target.value)}
                                            size="small"
                                            sx={{ width: { xs: "100%", md: 200 } }}
                                            placeholder="Enter district"
                                        />
                                    </>
                                )}

                                <Box sx={{ width: "100%", display: "flex", gap: 1, ml: "auto", justifyContent: "left" }}>
                                    {hasActiveFilters && (
                                        <Button
                                            variant="outlined"
                                            startIcon={<ClearIcon />}
                                            onClick={handleClearFilters}
                                            size="small"
                                            sx={{
                                                color: "#666",
                                                borderColor: "#666",
                                                ":hover": {
                                                    backgroundColor: "#f5f5f5",
                                                    borderColor: "#666",
                                                },
                                            }}
                                        >
                                            Clear
                                        </Button>
                                    )}
                                    <Button
                                        variant="contained"
                                        startIcon={<SearchIcon />}
                                        onClick={handleApplyFilters}
                                        size="small"
                                        sx={{
                                            backgroundColor: "#10b981",
                                            ":hover": { backgroundColor: "#059669" },
                                        }}
                                    >
                                        Search
                                    </Button>
                                </Box>
                            </Box>
                        </Box>

                        <Box>
                            <Typography variant="h4" fontWeight={700} textAlign="center" mb={4}>Voter Database</Typography>
                            {selectedConstituency && (
                                <Typography variant="subtitle1" color="text.secondary" mt={1}>
                                    {voterData.length} voters found in {selectedConstituency}
                                </Typography>
                            )}
                        </Box>

                        {selectedConstituency ? (
                            <>
                                <Box
                                    sx={{
                                        display: "flex",
                                        flexWrap: "wrap",
                                        gap: { xs: 2, lg: 1 },
                                        justifyContent: "center",
                                        mb: 4,
                                    }}
                                >
                                    {loading ? (
                                        <Typography textAlign="center" mt={4}>
                                            Loading voter data...
                                        </Typography>
                                    ) : voterData.length > 0 ? (
                                        voterData
                                            .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                                            .map((v, index) => (
                                                <Box
                                                    key={v?.id}
                                                    onClick={() => handleCardClick(v?.id)}
                                                    sx={{
                                                        cursor: "pointer",
                                                        width: {
                                                            xs: "100%",
                                                            sm: "90%",
                                                            md: "35%",
                                                            lg: "29%"
                                                        },
                                                        backgroundColor: "rgba(255, 255, 255, 0.3)",
                                                        backdropFilter: "blur(12px)",
                                                        WebkitBackdropFilter: "blur(12px)",
                                                        p: 2.5,
                                                        borderRadius: 2,
                                                        boxShadow: "0 4px 30px rgba(0, 0, 0, 0.1)",
                                                        border: "1px solid rgba(255, 255, 255, 0.2)",
                                                        color: "#111",
                                                        transition: "transform 0.2s ease, box-shadow 0.2s ease",
                                                        ":hover": {
                                                            transform: "translateY(-2px)",
                                                            boxShadow: "0 6px 40px rgba(0, 0, 0, 0.15)",
                                                        }
                                                    }}
                                                >
                                                    <Box sx={{ display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                                                        <Box sx={{ display: "flex", gap: 1 }}>
                                                            <Typography fontWeight={600} fontSize={16}>
                                                                {v?.name}
                                                            </Typography>
                                                            {/* Log the voter id and the verification status */}
                                                            {console.log("Voter ID:", v?.id, "Verified Status:", isVerified[v?.id])}
                                                            {/* Check if the voter's id exists in the isVerified object and if it's true */}
                                                            {isVerified[v?.id] && <TaskAltIcon sx={{ color: "#08b108ff" }} />}
                                                        </Box>

                                                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1 }}>
                                                            {v?.voted && <Chip label="Voted" size="small" color="success" />}
                                                            {verifiedMap[v?.id] && <Chip label="Verified" size="small" color="primary" />}
                                                            <IconButton
                                                                size="small"
                                                                onClick={(e) => handleMenuOpen(e, v?.id)}
                                                            >
                                                                <MoreVertIcon />
                                                            </IconButton>
                                                            <Menu
                                                                anchorEl={menuState[v?.id]?.anchorEl}
                                                                open={Boolean(menuState[v?.id]?.open)}
                                                                onClose={(e) => handleMenuClose(e, v?.id)}
                                                                onClick={(e) => e.stopPropagation()}
                                                                slotProps={{
                                                                    paper: {
                                                                        sx: {
                                                                            backgroundColor: "#fff",
                                                                            color: "#111",
                                                                            borderRadius: 2,
                                                                            boxShadow: "none",
                                                                        },
                                                                    }
                                                                }}
                                                            >
                                                                <MenuItem onClick={(e) => handleVotedClick(e, v?.id)}>
                                                                    Voted
                                                                </MenuItem>
                                                            </Menu>
                                                        </Box>
                                                    </Box>

                                                    <Typography variant="body2" my={1}>Voter ID: {v?.voterID}</Typography>
                                                    <Typography variant="body2" mb={1}>Serial Number: {parseInt(v?.serialNumber)}</Typography>
                                                    <Typography variant="body2" mb={1}>Relative: {v?.relationName}</Typography>
                                                    <Typography variant="body2" mb={1}>Booth No: {v?.booth}</Typography>
                                                    <Typography variant="body2">House No: {v?.houseNumber}</Typography>
                                                </Box>
                                            ))
                                    ) : (
                                        <Typography textAlign="center" mt={4}>
                                            No voters found matching the current filters
                                        </Typography>
                                    )}
                                </Box>

                                {voterData.length > 0 && (
                                    <Box sx={{ display: "flex", justifyContent: "center" }}>
                                        <Pagination
                                            count={Math.ceil(voterData.length / itemsPerPage)}
                                            page={currentPage}
                                            onChange={(e, value) => setCurrentPage(value)}
                                            color="primary"
                                        />
                                    </Box>
                                )}
                            </>
                        ) : (
                            <Typography textAlign="center" mt={4}>
                                Please select a constituency to view voter details
                            </Typography>
                        )}
                    </Container>
                </Box>
            )}

            <Dialog open={confirmVoteOpen} onClose={() => setConfirmVoteOpen(false)}>
                <DialogTitle>Confirm Vote</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to mark this voter as Voted?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setConfirmVoteOpen(false)}>Cancel</Button>
                    <Button onClick={confirmVoted} variant="contained" color="primary">
                        Confirm
                    </Button>
                </DialogActions>
            </Dialog>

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
};