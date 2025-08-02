import { useEffect, useRef, useState } from "react";
import {
  Box,
  Container,
  Typography,
  Button,
  LinearProgress,
  Snackbar,
  Alert,
  Stack,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip
} from "@mui/material";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import Navbar from "../components/Navbar";
import axios from "axios";

export default function Dashboard({ currentUser, onLogout }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState({ open: false, message: "", severity: "success" });
  const [data, setData] = useState([]);
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;
  const fileInputRef = useRef();

  useEffect(() => {
    getFileData();
  }, []);

  const handleFileUpload = async () => {
    if (!file) {
      setToast({ open: true, message: "Please select a file", severity: "warning" });
      return;
    }
    const formData = new FormData();
    formData.append("file", file);
    setUploading(true);
    try {
      const response = await axios.post("http://localhost:8080/api2/file/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setToast({ open: true, message: response?.data || "File uploaded successfully!", severity: "success" });
      setFile(null);
      fileInputRef.current.value = "";
      getFileData();
    } catch (error) {
      const message = error.response?.data || "Upload failed!";
      setToast({ open: true, message, severity: "error" });
    } finally {
      setUploading(false);
    }
  };

  const getFileData = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api2/file/getFileData");
      setData(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleToastClose = () => {
    setToast((prev) => ({ ...prev, open: false }));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      setFile(droppedFile);
      fileInputRef.current.value = "";
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleCancel = () => {
    setFile(null);
    fileInputRef.current.value = "";
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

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
        <Container maxWidth="lg" sx={{ flexGrow: 1 }}>
          <Paper
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={() => !uploading && fileInputRef.current.click()}
            sx={{
              border: "2px dashed #00b96b",
              borderRadius: 2,
              backgroundColor: "#f8fdf9",
              py: 6,
              px: 2,
              textAlign: "center",
              mb: 4,
              cursor: uploading ? "not-allowed" : "pointer",
            }}
          >
            <InsertDriveFileIcon sx={{ fontSize: 50, color: "#00b96b" }} />
            <Typography variant="h6" mt={2}>
              Drop your Excel file here
            </Typography>
            <Typography variant="body2" mb={3}>
              or click to browse files
            </Typography>
            <Stack direction="row" justifyContent="center" spacing={2}>
              <Button
                variant="contained"
                color="success"
                onClick={(e) => {
                  e.stopPropagation();
                  handleFileUpload();
                }}
                disabled={!file || uploading}
              >
                Upload
              </Button>
              <Button
                variant="outlined"
                color="error"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCancel();
                }}
                disabled={!file || uploading}
              >
                Cancel
              </Button>
            </Stack>
            <input
              type="file"
              accept=".xls,.xlsx"
              hidden
              ref={fileInputRef}
              onChange={(e) => {
                const selected = e.target.files[0];
                setFile(selected || null);
              }}
            />
            {uploading && <LinearProgress sx={{ mt: 3 }} />}
          </Paper>

          <Paper
            sx={{
              p: 2,
              backgroundColor: "rgba(54, 211, 153, 0.3)",
              backdropFilter: "blur(15px)",
              borderRadius: "8px",
              border: "1px solid rgba(54, 211, 153, 0.5)",
            }}
          >
            <Typography variant="h6" mb={2} sx={{ textAlign: "center" }}>
              Voter Data
            </Typography>
            <TableContainer
              sx={{
                backdropFilter: "blur(15px)",
                borderRadius: "8px",
              }}
            >
              <Table size="small">
                <TableHead>
                  <TableRow
                    sx={{
                      backgroundColor: "#36d399",
                      borderRadius: "8px 8px 0 0",
                    }}
                  >
                    <TableCell sx={{ color: "#fff", fontWeight: 600, borderBottom: "2px solid #fff" }}>Constituency</TableCell>
                    <TableCell sx={{ color: "#fff", fontWeight: 600, borderBottom: "2px solid #fff" }}>Name</TableCell>
                    <TableCell sx={{ color: "#fff", fontWeight: 600, borderBottom: "2px solid #fff" }}>Age</TableCell>
                    <TableCell sx={{ color: "#fff", fontWeight: 600, borderBottom: "2px solid #fff" }}>Gender</TableCell>
                    <TableCell sx={{ color: "#fff", fontWeight: 600, borderBottom: "2px solid #fff" }}>Voter ID</TableCell>
                    <TableCell sx={{ color: "#fff", fontWeight: 600, borderBottom: "2px solid #fff" }}>House No</TableCell>
                    <TableCell sx={{ color: "#fff", fontWeight: 600, borderBottom: "2px solid #fff" }}>Relation Type</TableCell>
                    <TableCell sx={{ color: "#fff", fontWeight: 600, borderBottom: "2px solid #fff" }}>Relation Name</TableCell>
                    <TableCell sx={{ color: "#fff", fontWeight: 600, borderBottom: "2px solid #fff" }}>Booth</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, index) => (
                    <TableRow
                      key={index}
                      sx={{
                        backgroundColor: index % 2 === 0 ? "rgba(255, 255, 255, 0.7)" : "rgba(255, 255, 255, 0.8)",
                        "&:hover": { backgroundColor: "#f1fdf7", cursor: "pointer" },
                        borderRadius: "4px",
                      }}
                    >
                      <TableCell sx={{ border: "1px solid rgba(255, 255, 255, 0.2)" }}>
                        <Chip label={row.assemblyConstituency} size="small" sx={{ backgroundColor: "#e0f7fa", color: "#00838f" }} />
                      </TableCell>
                      <TableCell sx={{ border: "1px solid rgba(255, 255, 255, 0.2)" }}>{row.name}</TableCell>
                      <TableCell sx={{ border: "1px solid rgba(255, 255, 255, 0.2)" }} className="notranslate" >{row.age}</TableCell>
                      <TableCell sx={{ border: "1px solid rgba(255, 255, 255, 0.2)" }}>
                        <Chip
                          label={row.gender}
                          size="small"
                          sx={{
                            backgroundColor: row.gender.toLowerCase() === "male" ? "#36d399" : "#3da9fc",
                            color: "#fff",
                            fontWeight: 500,
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ border: "1px solid rgba(255, 255, 255, 0.2)" }} className="notranslate" >{row.voterID}</TableCell>
                      <TableCell sx={{ border: "1px solid rgba(255, 255, 255, 0.2)" }} className="notranslate" >{row.houseNumber}</TableCell>
                      <TableCell sx={{ border: "1px solid rgba(255, 255, 255, 0.2)" }}>{row.relationType}</TableCell>
                      <TableCell sx={{ border: "1px solid rgba(255, 255, 255, 0.2)" }}>{row.relationName}</TableCell>
                      <TableCell sx={{ border: "1px solid rgba(255, 255, 255, 0.2)" }}>{row.booth}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={data.length}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              rowsPerPageOptions={[10]}
            />
          </Paper>
        </Container>

        <Snackbar
          open={toast.open}
          autoHideDuration={4000}
          onClose={handleToastClose}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert onClose={handleToastClose} severity={toast.severity} sx={{ width: "100%" }}>
            {toast.message}
          </Alert>
        </Snackbar>
      </Box>
    </>
  );
};