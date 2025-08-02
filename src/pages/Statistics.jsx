import Navbar from "../components/Navbar";
import { useEffect, useState } from "react";
import {
    Box,
    Container,
    Typography,
    Paper,
    Grid,
    FormControlLabel,
    FormControl,
    InputLabel,
    MenuItem,
    Button,
    Select,
    Switch
} from "@mui/material";
import { Snackbar, SnackbarContent } from "@mui/material";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import AIADMK from "../assets/aiadmk.png";
import DMK from "../assets/dmk.png";
import BJP from "../assets/bjp.jpg";
import INC from "../assets/inc.png";
import NTK from "../assets/ntk.png";
import VCK from "../assets/vck.png";
import MDMK from "../assets/mdmk.jpg";
import TVK from "../assets/tvk.jpg";
import ADMK from "../assets/images.jpeg"
import CPI from "../assets/cpi.png";
import CPM from "../assets/cpi.png";
import PMK from "../assets/pmk.jpg";
import DMDK from "../assets/dmdk.png";

export default function Statistics({ currentUser, onLogout }) {
    const [voteCounts, setVoteCounts] = useState([]);
    const [selectedConstituency, setSelectedConstituency] = useState("");
    const [selectedBooth, setSelectedBooth] = useState("");
    const [constituencies, setConstituencies] = useState([]);
    const [booths, setBooths] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showPercentage, setShowPercentage] = useState({
        ques1: false,
        ques2: false,
        ques3: false
    });

    // Counter states
    const [totalConstituencies, setTotalConstituencies] = useState(0);
    const [totalBooths, setTotalBooths] = useState(0);
    const [totalVoters, setTotalVoters] = useState(0);

    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState("");
    const [snackbarSeverity, setSnackbarSeverity] = useState("success");

    // Animated Counter Hook
    const useAnimatedCounter = (targetValue, duration = 2000) => {
        const [count, setCount] = useState(0);
        
        useEffect(() => {
            if (targetValue === 0) return;
            
            const startTime = Date.now();
            const endTime = startTime + duration;
            
            const updateCount = () => {
                const currentTime = Date.now();
                const progress = Math.min((currentTime - startTime) / duration, 1);
                
                // Easing function for smooth animation
                const easeOutCubic = 1 - Math.pow(1 - progress, 3);
                const currentCount = Math.floor(easeOutCubic * targetValue);
                
                setCount(currentCount);
                
                if (progress < 1) {
                    requestAnimationFrame(updateCount);
                } else {
                    setCount(targetValue);
                }
            };
            
            requestAnimationFrame(updateCount);
        }, [targetValue, duration]);
        
        return count;
    };

    // Use the animated counter hook
    const animatedConstituenciesCount = useAnimatedCounter(totalConstituencies);
    const animatedBoothsCount = useAnimatedCounter(totalBooths);
    const animatedVotersCount = useAnimatedCounter(totalVoters);

    const handleSnackbarClose = () => {
        setSnackbarOpen(false);
    };
    
    const showSnackbar = (message, severity) => {
        setSnackbarMessage(message);
        setSnackbarSeverity(severity);
        setSnackbarOpen(true);
    };

    useEffect(() => {
        handleFetchConstituencies();
        handleFetchBooths();
        handleFetchCounters();
    }, []);

    const handleConstituencyChange = (event) => {
        setSelectedConstituency(event.target.value);
    };

    // Handle booth selection
    const handleBoothChange = (event) => {
        setSelectedBooth(event.target.value);
    };
    
    useEffect(() => {
        if (selectedConstituency && selectedBooth) {
            handleFetchVoteCount();
            handleFetchFilteredCounters();
        } else if (selectedConstituency) {
            handleFetchVoteCounts();
            handleFetchConstituencyCounters();
        } else {
            handleFetchVoteCounts();
            handleFetchCounters();
        }
    }, [selectedConstituency, selectedBooth]);

    const handleFetchVoteCount = async () => {
        try {
            // Construct the query parameters dynamically
            const params = {
                constituency: selectedConstituency,
            };

            // Only add booth to params if it is selected
            if (selectedBooth) {
                params.booth = selectedBooth;
            }

            const response = await axios.get('http://localhost:8080/api2/survey/filterByConstituencyAndBooth', { params });

            console.log("Fetched data:", response.data); // Log to check the API response
            setVoteCounts(response.data);
        } catch (e) {
            console.error(e);
        }
    };

    const handleFetchVoteCounts = async () => {
        try {
            const response = await axios.get("http://localhost:8080/api2/survey/voteCounts");
            setVoteCounts(response.data);
        } catch (e) {
            console.log(e);
        }
    };

    const handleFetchConstituencies = async () => {
        try {
            const res = await axios.get("http://localhost:8080/api2/file/distinct-constituencies");
            setConstituencies(res.data);
            showSnackbar(`${res.data.length} constituencies loaded`, 'success');
        } catch (e) {
            console.error(e);
            showSnackbar('Failed to load constituencies', 'error');
        }
    };

    const handleFetchBooths = async () => {
        try {
            const res = await axios.get("http://localhost:8080/api2/file/distinct-booths");
            setBooths(res.data);
            showSnackbar(`${res.data.length} booths loaded`, 'info');
        } catch (e) {
            console.error(e);
            showSnackbar('Failed to load booths', 'error');
        }
    };

    const handleFetchCounters = async () => {
        try {
            const constituenciesRes = await axios.get("http://localhost:8080/api2/file/total-constituencies");
            setTotalConstituencies(constituenciesRes.data);

            const boothsRes = await axios.get("http://localhost:8080/api2/file/total-booths");
            setTotalBooths(boothsRes.data);

            const votersRes = await axios.get("http://localhost:8080/api2/file/total-voters");
            setTotalVoters(votersRes.data);

            showSnackbar('Counter data loaded successfully', 'success');
        } catch (e) {
            console.error('Error fetching counter data:', e);
            showSnackbar('Failed to load counter data', 'error');
        }
    };

    const handleFetchConstituencyCounters = async () => {
        try {
            const params = { constituency: selectedConstituency };
            
            const boothsRes = await axios.get("http://localhost:8080/api2/file/booths-by-constituency", { params });
            setTotalBooths(boothsRes.data);

            const votersRes = await axios.get("http://localhost:8080/api2/file/voters-by-constituency", { params });
            setTotalVoters(votersRes.data);

            const constituenciesRes = await axios.get("http://localhost:8080/api2/file/total-constituencies");
            setTotalConstituencies(constituenciesRes.data);
        } catch (e) {
            console.error('Error fetching constituency counter data:', e);
        }
    };

    const handleFetchFilteredCounters = async () => {
        try {
            const params = { 
                constituency: selectedConstituency,
                booth: selectedBooth 
            };
            
            const votersRes = await axios.get("http://localhost:8080/api2/file/voters-by-constituency-booth", { params });
            setTotalVoters(votersRes.data);

            const constituenciesRes = await axios.get("http://localhost:8080/api2/file/total-constituencies");
            setTotalConstituencies(constituenciesRes.data);

            const boothsRes = await axios.get("http://localhost:8080/api2/file/booths-by-constituency", { 
                params: { constituency: selectedConstituency } 
            });
            setTotalBooths(boothsRes.data);
        } catch (e) {
            console.error('Error fetching filtered counter data:', e);
        }
    };

    const preparePoliticalChartData = (questionData) => {
        if (!questionData) return [];

        const sortedEntries = Object.entries(questionData)
            .filter(([party, votes]) => party !== "")
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3);

        if (sortedEntries.length === 0) return [];

        const totalVotes = sortedEntries.reduce((sum, [, votes]) => sum + votes, 0);

        const dataWithPercentage = sortedEntries.map(([party, votes]) => ({
            party,
            votes,
            percentage: ((votes / totalVotes) * 100).toFixed(1),
            fill: getPartyColor(party),
            logo: getPartyLogo(party)
        }));

        if (dataWithPercentage.length === 1) {
            return dataWithPercentage;
        } else if (dataWithPercentage.length === 2) {
            return [dataWithPercentage[1], dataWithPercentage[0]];
        } else if (dataWithPercentage.length === 3) {
            return [dataWithPercentage[2], dataWithPercentage[0], dataWithPercentage[1]];
        }

        return dataWithPercentage;
    };

    const preparePieChartData = (questionData) => {
        if (!questionData || typeof questionData !== 'object') {
            console.log('Invalid question data:', questionData);
            return [];
        }

        const pieColors = {
            "very good": "#4CAF50",
            "good": "#8BC34A", 
            "average": "#FFC107",
            "bad": "#FF5722",
            "excellent": "#2E7D32",
            "poor": "#D32F2F",
            "fair": "#FF9800"
        };

        const entries = Object.entries(questionData)
            .filter(([category, votes]) => {
                return category !== "" && 
                       category !== null && 
                       category !== undefined && 
                       votes !== null && 
                       votes !== undefined &&
                       !isNaN(votes) &&
                       votes >= 0;
            })
            .map(([category, votes]) => ({
                name: category.charAt(0).toUpperCase() + category.slice(1),
                value: parseInt(votes) || 0,
                fill: pieColors[category.toLowerCase()] || "#9E9E9E"
            }));

        console.log('Prepared pie chart data:', entries);
        return entries;
    };

    const getPartyColor = (party) => {
        const colors = {
            "DMK": "#FF6B35",
            "AIADMK": "#4ECDC4",
            "BJP": "#FF8E53",
            "Congress": "#45B7D1",
            "Others": "#96CEB4"
        };
        return colors[party] || "#8884d8";
    };

    const getPartyLogo = (party) => {
        // Normalize party name to uppercase to handle case sensitivity
        const normalizedParty = party.trim().toUpperCase();  // Trim spaces and convert to uppercase
        console.log("Normalized Party:", normalizedParty);  // Debugging log

        const logos = {
            "AIADMK": AIADMK,
            "DMK": DMK,
            "BJP": BJP,
            "INC": INC,
            "NTK": NTK,
            "VCK": VCK,
            "TVK": TVK,
            "ADMK": ADMK,
            "MDMK": MDMK,
            "CPI": CPI,
            "CPM": CPM,
            "PMK": PMK,
            "DMDK": DMDK,
            "MUSLIM PARTIES (SPECIFY)": "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
            "OTHERS (SPECIFY)": "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
            "INDEPENDENT (SPECIFY)": "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
            "NOTA": "https://upload.wikimedia.org/wikipedia/commons/e/e4/NOTA_Option_Logo.png"
        };

        const logo = logos[normalizedParty];
        if (logo) {
            console.log("Logo found:", logo);  // Debugging log
            return logo;
        } else {
            console.log("No logo found, using placeholder for:", normalizedParty);  // Debugging log
            return `https://via.placeholder.com/40x40/cccccc/666666?text=${normalizedParty.substring(0, 3)}`;
        }
    };

    const getQuestionTitle = (questionKey) => {
        const titles = {
            "ques1": "Question 1 - Top 3 Parties",
            "ques2": "Question 2 - Top 3 Parties",
            "ques3": "Question 3 - Top 3 Parties",
            "ques4": "Question 4 - Performance Rating",
            "ques5": "Question 5 - Performance Rating",
            "ques6": "Question 6 - Performance Rating"
        };
        return titles[questionKey] || questionKey;
    };

    const PoliticalTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div style={{
                    backgroundColor: 'white',
                    padding: '15px',
                    border: '1px solid #ccc',
                    borderRadius: '8px',
                    boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img
                            src={data.logo}
                            alt={label}
                            style={{ width: '30px', height: '30px', borderRadius: '4px' }}
                        />
                        <div>
                            <p style={{ margin: 0, fontWeight: 'bold', fontSize: '14px' }}>{label}</p>
                            <p style={{ margin: 0, color: payload[0].color, fontSize: '12px' }}>
                                Votes: {data.votes} ({data.percentage}%)
                            </p>
                        </div>
                    </div>
                </div>
            );
        }
        return null;
    };

    const PieTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div style={{
                    backgroundColor: 'white',
                    padding: '10px',
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                    <p style={{ margin: 0, fontWeight: 'bold' }}>{payload[0].name}</p>
                    <p style={{ margin: 0, color: payload[0].color }}>
                        Count: {payload[0].value}
                    </p>
                </div>
            );
        }
        return null;
    };

    const CustomBarShape = (props) => {
        const { fill, x, y, width, height, payload } = props;
        const logoSize = 35;
        const logoX = x + width / 2 - logoSize / 2;
        const logoY = y - logoSize - 5;

        console.log('Logo Path:', payload.logo);

        return (
            <g>
                <rect x={x} y={y} width={width} height={height} fill={fill} rx={4} ry={4} />
                <image
                    href={payload.logo}
                    x={logoX}
                    y={logoY}
                    width={logoSize}
                    height={logoSize}
                />
            </g>
        );
    };

    const renderBarChart = (questionKey, questionData, isFiltered) => {
        // Prepare chart data based on whether it is filtered or not
        const chartData = isFiltered
            ? preparePoliticalChartData(questionData) // Filtered data
            : preparePoliticalChartData(voteCounts[questionKey]); // Non-filtered data

        if (chartData.length === 0) {
            return (
                <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    height: '350px' 
                }}>
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
                        No data available for this question
                    </Typography>
                </Box>
            );
        }

        const dataKey = showPercentage[questionKey] ? 'percentage' : 'votes';
        const yAxisLabel = showPercentage[questionKey] ? 'Percentage (%)' : 'Votes';

        return (
            <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                    <FormControlLabel
                        control={
                            <Switch
                                checked={showPercentage[questionKey]}
                                onChange={(e) => setShowPercentage(prev => ({
                                    ...prev,
                                    [questionKey]: e.target.checked
                                }))}
                                size="small"
                            />
                        }
                        label={showPercentage[questionKey] ? "Show Percentage" : "Show Count"}
                        sx={{ fontSize: '0.875rem' }}
                    />
                </Box>
                <Box sx={{ flex: 1, minHeight: '350px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart 
                            data={chartData} 
                            margin={{ top: 40, right: 20, left: 10, bottom: 60 }}
                            maxBarSize={60}
                        >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                                dataKey="party"
                                tick={{ fontSize: 9 }}
                                interval={0}
                                angle={-45}
                                textAnchor="end"
                                height={80}
                            />
                            <YAxis label={{ value: yAxisLabel, angle: -90, position: 'insideLeft' }} />
                            <Tooltip content={PoliticalTooltip} />
                            <Bar
                                dataKey={dataKey}
                                shape={CustomBarShape}
                                maxBarSize={60}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </Box>
            </Box>
        );
    };

    const renderPieChart = (questionKey, questionData, isFiltered) => {
        const chartData = isFiltered
            ? preparePieChartData(questionData)
            : preparePieChartData(voteCounts[questionKey]);

        console.log(`Pie chart data for ${questionKey}:`, chartData);

        if (!chartData || chartData.length === 0) {
            return (
                <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    height: '300px' 
                }}>
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
                        No data available for this question
                    </Typography>
                </Box>
            );
        }

        const hasValidData = chartData.some(item => item.value > 0);
        if (!hasValidData) {
            return (
                <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    height: '300px' 
                }}>
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
                        No votes recorded for this question
                    </Typography>
                </Box>
            );
        }

        return (
            <Box sx={{ height: '300px', width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="45%"
                            outerRadius={70}
                            innerRadius={0}
                            fill="#8884d8"
                            dataKey="value"
                            nameKey="name"
                            label={({ name, percent }) => percent > 0 ? `${name} ${(percent * 100).toFixed(0)}%` : ''}
                            labelStyle={{ fontSize: '11px', fontWeight: 'bold' }}
                        >
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                        </Pie>
                        <Tooltip content={PieTooltip} />
                        <Legend
                            verticalAlign="bottom"
                            height={40}
                            iconType="rect"
                            wrapperStyle={{ 
                                paddingTop: '15px', 
                                fontSize: '11px',
                                textAlign: 'center'
                            }}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </Box>
        );
    };

    // Determine if data is filtered or not
    const renderChart = (questionKey, questionData) => {
        const isFiltered = selectedConstituency && selectedBooth; // Check if filters are applied
        const isPoliticalQuestion = ["ques1", "ques2", "ques3"].includes(questionKey);

        return isPoliticalQuestion
            ? renderBarChart(questionKey, questionData, isFiltered)
            : renderPieChart(questionKey, questionData, isFiltered);
    };

    // Ensure the questions are sorted
    const getSortedQuestions = () => {
        return Object.entries(voteCounts).sort(([a], [b]) => a.localeCompare(b));
    };

    // CounterBox component
    const CounterBox = ({ title, count, icon, color }) => (
        <Paper
            elevation={3}
            sx={{
                p: 3,
                borderRadius: 2,
                background: `linear-gradient(135deg, ${color}22, ${color}11)`,
                border: `2px solid ${color}33`,
                textAlign: 'center',
                transition: 'transform 0.2s ease-in-out',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: `0 8px 25px ${color}33`
                }
            }}
        >
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Typography variant="h6" sx={{ color: color, fontWeight: 'bold', mb: 1 }}>
                    {icon}
                </Typography>
                <Typography
                    variant="h3"
                    sx={{
                        fontWeight: 'bold',
                        color: color,
                        mb: 1,
                        fontFamily: 'monospace'
                    }}
                >
                    {count.toLocaleString()}
                </Typography>
                <Typography variant="subtitle1" sx={{ color: 'text.secondary', fontWeight: 'medium' }}>
                    {title}
                </Typography>
            </Box>
        </Paper>
    );

    return (
        <>
            <Navbar currentUser={currentUser} onLogout={onLogout} />
            <Box
                sx={{
                    minHeight: "100vh",
                    width: "100%",
                    background: "linear-gradient(135deg, #a8edea, #fed6e3)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    py: 4,
                }}
            >
                <Container maxWidth="xl" sx={{ flexGrow: 1 }}>
                    <Typography
                        variant="h4"
                        component="h1"
                        gutterBottom
                        sx={{
                            textAlign: 'center',
                            mb: 4,
                            fontWeight: 'bold',
                            color: '#2c3e50'
                        }}
                    >
                        Survey Statistics
                    </Typography>

                    <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%', mb: 4, flexDirection: { xs: 'column', sm: 'row' } }}>
                        {/* For the first input (Constituency) */}
                        <Box sx={{ width: { xs: '100%', sm: '30%' }, mr: 2, mb: { xs: 2, sm: 0 } }}>
                            <FormControl fullWidth>
                                <InputLabel>Constituency</InputLabel>
                                <Select
                                    value={selectedConstituency}
                                    onChange={handleConstituencyChange}
                                    label="Constituency"
                                    fullWidth
                                    sx={{
                                        height: '56px', // Adjust height to match button height
                                    }}
                                >
                                    {constituencies.map((constituency, index) => (
                                        <MenuItem key={index} value={constituency}>
                                            {constituency}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Box>

                        {/* For the second input (Booth) */}
                        <Box sx={{ width: { xs: '100%', sm: '30%' }, mr: 2, mb: { xs: 2, sm: 0 } }}>
                            <FormControl fullWidth>
                                <InputLabel>Booth</InputLabel>
                                <Select
                                    value={selectedBooth}
                                    onChange={handleBoothChange}
                                    label="Booth"
                                    fullWidth
                                    sx={{
                                        height: '56px', // Adjust height to match button height
                                    }}
                                >
                                    {booths.map((booth, index) => (
                                        <MenuItem key={index} value={booth}>
                                            {booth}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Box>

                        {/* Clear Button */}
                        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                            <Button
                                variant="outlined"
                                onClick={() => {
                                    setSelectedConstituency(""); // Reset constituency
                                    setSelectedBooth(""); // Reset booth
                                }}
                                sx={{
                                    height: '56px', // Ensure button height matches input fields
                                }}
                            >
                                Clear
                            </Button>
                        </Box>
                    </Box>

                    <Grid container spacing={3} sx={{ mb: 4 }}>
                        <Grid size={{xs: 12, sm: 4}}>
                            <CounterBox
                                title="Total Constituencies"
                                count={animatedConstituenciesCount}
                                icon="🏛️"
                                color="#e74c3c"
                            />
                        </Grid>
                        <Grid size={{xs: 12, sm: 4}}>
                            <CounterBox
                                title="Total Booths"
                                count={animatedBoothsCount}
                                icon="🗳️"
                                color="#3498db"
                            />
                        </Grid>
                        <Grid size={{xs: 12, sm: 4}}>
                            <CounterBox
                                title="Total Voters"
                                count={animatedVotersCount}
                                icon="👥"
                                color="#2ecc71"
                            />
                        </Grid>
                    </Grid>

                    {/* Bar Charts Row - Single Container */}
                    <Paper
                        elevation={3}
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(240,248,255,0.95) 100%)',
                            backdropFilter: 'blur(10px)',
                            border: '1px solid rgba(255,255,255,0.3)',
                            mb: 4
                        }}
                    >
                        <Typography
                            variant="h5"
                            sx={{
                                textAlign: 'center',
                                mb: 3,
                                fontWeight: 'bold',
                                color: '#2c3e50'
                            }}
                        >
                            Political Party Preferences
                        </Typography>
                        
                        <Grid container spacing={3}>
                            {["ques1", "ques2", "ques3"].map((questionKey) => (
                                <Grid size={{xs: 12, md: 4}} key={questionKey}>
                                    <Box sx={{ height: '500px', display: 'flex', flexDirection: 'column' }}>
                                        <Typography
                                            variant="h6"
                                            component="h2"
                                            gutterBottom
                                            sx={{
                                                textAlign: 'center',
                                                color: '#34495e',
                                                fontWeight: 'medium',
                                                fontSize: '1rem',
                                                mb: 2,
                                                minHeight: '24px'
                                            }}
                                        >
                                            {getQuestionTitle(questionKey)}
                                        </Typography>
                                        <Box sx={{ flex: 1 }}>
                                            {renderChart(questionKey, voteCounts[questionKey])}
                                        </Box>
                                    </Box>
                                </Grid>
                            ))}
                        </Grid>
                    </Paper>

                    {/* Pie Charts Row - Single Container */}
                    <Paper
                        elevation={3}
                        sx={{
                            p: 3,
                            borderRadius: 2,
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.95) 100%)',
                            backdropFilter: 'blur(10px)',
                            border: '1px solid rgba(255,255,255,0.3)',
                            mb: 4
                        }}
                    >
                        <Typography
                            variant="h5"
                            sx={{
                                textAlign: 'center',
                                mb: 3,
                                fontWeight: 'bold',
                                color: '#2c3e50'
                            }}
                        >
                            Performance Ratings
                        </Typography>
                        
                        <Grid container spacing={3}>
                            {["ques4", "ques5", "ques6"].map((questionKey) => (
                                <Grid size={{xs: 12, md: 4}} key={questionKey}>
                                    <Box sx={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
                                        <Typography
                                            variant="h6"
                                            component="h2"
                                            gutterBottom
                                            sx={{
                                                textAlign: 'center',
                                                color: '#34495e',
                                                fontWeight: 'medium',
                                                fontSize: '1rem',
                                                mb: 2,
                                                minHeight: '24px'
                                            }}
                                        >
                                            {getQuestionTitle(questionKey)}
                                        </Typography>
                                        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            {renderChart(questionKey, voteCounts[questionKey])}
                                        </Box>
                                    </Box>
                                </Grid>
                            ))}
                        </Grid>
                    </Paper>

                    {/* Snackbar to display messages */}
                    <Snackbar
                        open={snackbarOpen}
                        autoHideDuration={3000}
                        onClose={handleSnackbarClose}
                    >
                        <SnackbarContent
                            message={snackbarMessage}
                            style={{
                                backgroundColor:
                                    snackbarSeverity === 'success' ? 'green' :
                                        snackbarSeverity === 'error' ? 'red' : 'blue',
                            }}
                        />
                    </Snackbar>
                </Container>
            </Box>
        </>
    );
}