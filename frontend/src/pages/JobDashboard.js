import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Button, Form, Table, Container, Modal } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFile,
  faUpload,
  faPen,
  faTrash,
  faEye,
  faDownload,
  faArrowLeft,
} from "@fortawesome/free-solid-svg-icons";
import "./JobDashboard.css";

const JobDashboard = () => {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [editJob, setEditJob] = useState(null);
  const [formData, setFormData] = useState({
    jobTitle: "",
    companyName: "",
    status: "Applied",
    notes: "",
    interviewDate: "",
  });
  const [showModal, setShowModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [fileUrl, setFileUrl] = useState("");
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState(null);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    fetchJobs();
    fetchResumes();
  }, []);

  const fetchJobs = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/jobs/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setJobs(res.data);
    } catch (error) {
      console.error("Error fetching jobs", error);
    }
  };

  const fetchResumes = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/api/upload/resumes", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setResumes(data);
    } catch (err) {
      console.error("Error fetching resumes:", err);
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    setFile(droppedFile);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file first!");
      return;
    }
    const formData = new FormData();
    formData.append("file", file);

    try {
      setUploading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Authentication token missing. Please log in again.");
        setUploading(false);
        return;
      }
      const res = await axios.post(
        "http://localhost:5000/api/upload/upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setFileUrl(res.data.fileUrl);
      alert("File uploaded successfully!");
      fetchResumes();
    } catch (error) {
      console.error("Upload error:", error);
      alert("File upload failed! Please check your authentication.");
    } finally {
      setUploading(false);
    }
  };

  const handleAddJob = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      await axios.post("http://localhost:5000/api/jobs/add", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Job added successfully!");
      setShowAddModal(false);
      setFormData({
        jobTitle: "",
        companyName: "",
        status: "Applied",
        notes: "",
        interviewDate: "",
      });
      fetchJobs();
    } catch (error) {
      console.error("Error adding job", error);
    }
  };

  const handleEditClick = (job) => {
    setEditJob(job._id);
    setFormData({
      jobTitle: job.jobTitle,
      companyName: job.companyName,
      status: job.status,
      notes: job.notes,
      interviewDate: job.interviewDate ? job.interviewDate.split("T")[0] : "",
    });
    setShowModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:5000/api/jobs/${editJob}`,
        {
          jobTitle: formData.jobTitle,
          companyName: formData.companyName,
          status: formData.status,
          notes: formData.notes,
          interviewDate: formData.interviewDate,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert("Job updated successfully!");
      setShowModal(false);
      fetchJobs();
    } catch (error) {
      console.error("Error updating job", error);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:5000/api/jobs/${jobId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Job deleted successfully!");
      fetchJobs();
    } catch (error) {
      console.error("Error deleting job", error);
    }
  };

  const handleDeleteResume = async (resumeId) => {
    if (!window.confirm("Are you sure you want to delete this resume?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:5000/api/upload/resumes/${resumeId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Resume deleted successfully!");
      fetchResumes();
    } catch (error) {
      console.error("Error deleting resume:", error);
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.companyName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "All" || job.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <Container className="dashboard-container">
      {/* Floating Back to Dashboard button */}
      <Button
        className="back-to-dashboard-btn"
        onClick={() => navigate("/dashboard")} // Adjust your route here
        aria-label="Back to Dashboard"
        title="Back to Dashboard"
      >
        <FontAwesomeIcon icon={faArrowLeft} size="lg" />
      </Button>

      <h2 className="dashboard-title">Job Application Tracker</h2>

      <div className="dashboard-grid">
        {/* Resume Upload Card */}
        <div className="dashboard-card resume-card">
          <div
            className="drop-zone"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <h5>Upload your resume</h5>
            <p>Drag and drop your resume here</p>
            <input
              type="file"
              id="fileInput"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
            <div className="button-group">
              <label htmlFor="fileInput" className="custom-upload-button">
                <FontAwesomeIcon icon={faFile} className="icon" />
                Browse files
              </label>
              <Button
                variant="primary"
                className="ms-2"
                onClick={handleUpload}
                disabled={uploading}
              >
                <FontAwesomeIcon icon={faUpload} className="icon" />
                {uploading ? "Uploading..." : "Upload File"}
              </Button>
            </div>
            {file && <p>Selected file: {file.name}</p>}
            {fileUrl && (
              <div className="mt-2">
                <p>File uploaded successfully!</p>
                <a href={fileUrl} target="_blank" rel="noopener noreferrer">
                  View File
                </a>
              </div>
            )}
          </div>

          <h3 className="mt-4">Uploaded Resumes</h3>
          <Table striped bordered hover className="resume-table">
            <thead>
              <tr>
                <th>File Name</th>
                <th>Date</th>
                <th>View CV</th>
                <th>View Details</th>
                <th>Download</th>
                <th>Delete</th>
              </tr>
            </thead>
            <tbody>
              {resumes.length > 0 ? (
                resumes.map((resume) => (
                  <tr key={resume._id}>
                    <td>
                      <a
                        href={resume.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "#7ea3ff", textDecoration: "none" }}
                      >
                        <FontAwesomeIcon icon={faFile} className="me-2" />
                        {/* Show actual uploaded file name */}
                        {resume.originalname || resume.fileName || "Resume"}
                      </a>
                    </td>
                    <td>{new Date(resume.createdAt).toLocaleDateString()}</td>
                    <td>
                      <Button
                        variant="outline-light"
                        size="sm"
                        onClick={() => {
                          setSelectedResume(resume);
                          setShowResumeModal(true);
                        }}
                      >
                        <FontAwesomeIcon icon={faEye} className="me-1" />
                        View CV
                      </Button>
                    </td>
                    <td>
                      <Button
                        variant="outline-light"
                        size="sm"
                        onClick={() => {
                          setSelectedResume(resume);
                          setShowDetailsModal(true);
                        }}
                      >
                        View Details
                      </Button>
                    </td>
                    <td>
                      <a
                        href={resume.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline-light btn-sm"
                        download
                      >
                        <FontAwesomeIcon icon={faDownload} className="me-1" />
                        Download
                      </a>
                    </td>
                    <td>
                      <Button
                        variant="link"
                        size="sm"
                        onClick={() => handleDeleteResume(resume._id)}
                        style={{ color: "#e85d75" }}
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center">
                    No resumes uploaded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>

        {/* Job Tracker Card */}
        <div className="dashboard-card jobs-card">
          <div className="d-flex justify-content-between mb-3">
            <h3>My Job Applications</h3>
            <Button variant="success" onClick={() => setShowAddModal(true)}>
              <FontAwesomeIcon icon={faFile} className="icon" />
              + Add Job
            </Button>
          </div>
          <div className="search-filter-wrapper mb-3">
            <Form.Control
              type="text"
              placeholder="Search by job title or company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-50 me-2"
            />
            <Form.Select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="All">All</option>
              <option value="Applied">Applied</option>
              <option value="Interview">Interview</option>
              <option value="Rejected">Rejected</option>
              <option value="Offer">Offer</option>
              <option value="Saved">Saved</option>
            </Form.Select>
          </div>
          <Table striped bordered hover className="job-table">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Company</th>
                <th>Status</th>
                <th>Interview Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredJobs.length > 0 ? (
                filteredJobs.map((job) => (
                  <tr key={job._id}>
                    <td>{job.jobTitle}</td>
                    <td>{job.companyName}</td>
                    <td>{job.status}</td>
                    <td>
                      {job.interviewDate
                        ? new Date(job.interviewDate).toDateString()
                        : "N/A"}
                    </td>
                    <td>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleEditClick(job)}
                        className="me-2"
                      >
                        <FontAwesomeIcon icon={faPen} className="icon" />
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDeleteJob(job._id)}
                      >
                        <FontAwesomeIcon icon={faTrash} className="icon" />
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center">
                    No job applications yet.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </div>

      {/* Add Job Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add Job Application</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleAddJob}>
            <Form.Group className="mb-3">
              <Form.Label>Job Title</Form.Label>
              <Form.Control
                type="text"
                name="jobTitle"
                value={formData.jobTitle}
                onChange={(e) =>
                  setFormData({ ...formData, jobTitle: e.target.value })
                }
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Company Name</Form.Label>
              <Form.Control
                type="text"
                name="companyName"
                value={formData.companyName}
                onChange={(e) =>
                  setFormData({ ...formData, companyName: e.target.value })
                }
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                name="status"
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
              >
                <option value="Applied">Applied</option>
                <option value="Interview">Interview</option>
                <option value="Rejected">Rejected</option>
                <option value="Offer">Offer</option>
                <option value="Saved">Saved</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Notes</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="notes"
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Interview Date</Form.Label>
              <Form.Control
                type="date"
                name="interviewDate"
                value={formData.interviewDate}
                onChange={(e) =>
                  setFormData({ ...formData, interviewDate: e.target.value })
                }
              />
            </Form.Group>
            <Button variant="primary" type="submit">
              Add Job
            </Button>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Edit Job Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Job Application</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleEditSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Job Title</Form.Label>
              <Form.Control
                type="text"
                name="jobTitle"
                value={formData.jobTitle}
                onChange={(e) =>
                  setFormData({ ...formData, jobTitle: e.target.value })
                }
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Company Name</Form.Label>
              <Form.Control
                type="text"
                name="companyName"
                value={formData.companyName}
                onChange={(e) =>
                  setFormData({ ...formData, companyName: e.target.value })
                }
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                name="status"
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
              >
                <option value="Applied">Applied</option>
                <option value="Interview">Interview</option>
                <option value="Rejected">Rejected</option>
                <option value="Offer">Offer</option>
                <option value="Saved">Saved</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Notes</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="notes"
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Interview Date</Form.Label>
              <Form.Control
                type="date"
                name="interviewDate"
                value={formData.interviewDate}
                onChange={(e) =>
                  setFormData({ ...formData, interviewDate: e.target.value })
                }
              />
            </Form.Group>
            <Button variant="primary" type="submit">
              Save Changes
            </Button>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Resume View Modal */}
      <Modal show={showResumeModal} onHide={() => setShowResumeModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Resume Preview</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedResume && (
            <iframe
              src={selectedResume.fileUrl}
              title="Resume Preview"
              width="100%"
              height="500px"
              style={{ border: "none" }}
            />
          )}
        </Modal.Body>
      </Modal>

      {/* Resume Details Modal */}
      <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Resume Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedResume ? (
            <>
              <p>
                <strong>File Name:</strong>{" "}
                {selectedResume.originalname || selectedResume.fileName}
              </p>
              {/* Replace these with actual extracted details from your backend */}
              <p>
                <strong>Full Name:</strong>{" "}
                {selectedResume.extracted?.fullName || "-"}
              </p>
              <p>
                <strong>Email:</strong> {selectedResume.extracted?.email || "-"}
              </p>
              <p>
                <strong>Phone:</strong> {selectedResume.extracted?.phone || "-"}
              </p>
            </>
          ) : (
            <p>No details available.</p>
          )}
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default JobDashboard;
