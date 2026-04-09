import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './App.css';

// Senior Practice: Use Environment Variables
const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:8000";

// --- REUSABLE COMPONENTS ---
const StatCard = ({ label, value }) => (
  <div className="stat-item">
    <h3>{value || 0}</h3>
    <p>{label}</p>
  </div>
);

function App() {
  // --- STATE MANAGEMENT ---
  const [students, setStudents] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useState({ city: "", id: "" });
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [formData, setFormData] = useState({ name: "", age: "", email: "", city: "", score: "" });
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);

  // --- API SERVICE LOGIC ---

  // Dynamic Color Logic
  const getScoreStyle = (score) => {
    if (score >= 80) return { backgroundColor: '#d4edda', color: '#155724', border: '1px solid #c3e6cb' };
    if (score >= 50) return { backgroundColor: '#fff3cd', color: '#856404', border: '1px solid #ffeeba' };
    return { backgroundColor: '#f8d7da', color: '#721c24', border: '1px solid #f5c6cb' };
  };
  // Memoized fetch to prevent unnecessary re-renders
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [studentRes, summaryRes] = await Promise.all([
        axios.get(`${API_URL}/students`),
        axios.get(`${API_URL}/students/summary`)
      ]);
      setStudents(studentRes.data);
      setSummary(summaryRes.data);
    } catch (err) {
      console.error("Critical Error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearch = async (type) => {
    try {
      let url = type === 'city'
        ? `${API_URL}/students/search/city?city=${searchParams.city}`
        : `${API_URL}/students/${searchParams.id}`;

      const res = await axios.get(url);
      setStudents(type === 'city' ? res.data : [res.data]);
    } catch (err) {
      alert("Search failed: Record not found");
      fetchData(); // Reset to full list
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await axios.put(`${API_URL}/students/${currentId}`, formData);
      } else {
        await axios.post(`${API_URL}/students`, formData);
      }
      resetForm();
      fetchData();
    } catch (err) {
      alert(err.response?.data?.detail || "Action failed. Check console for details.");
    }
  };

  const deleteStudent = async (id) => {
    if (!window.confirm("Action cannot be undone. Proceed?")) return;
    try {
      await axios.delete(`${API_URL}/students/${id}`);
      fetchData();
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  // --- UI HELPERS ---
  const resetForm = () => {
    setIsEditing(false);
    setCurrentId(null);
    setFormData({ name: "", age: "", email: "", city: "", score: "" });
  };

  const startEdit = (student) => {
    setIsEditing(true);
    setCurrentId(student.id);
    setFormData({ ...student, city: student.city || "", score: student.score || "" });
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Student Management Dashboard</h1>
      </header>

      {/* Accordion Wrapper */}
      <div className="card accordion-wrapper" style={{ padding: 0, background: 'transparent', boxShadow: 'none' }}>
        <div className="accordion-header" onClick={() => setIsSummaryOpen(!isSummaryOpen)}>
          <span>📊 Real-time Analytics</span>
          <span>{isSummaryOpen ? '▲ Hide' : '▼ Expand'}</span>
        </div>
        <div className={`accordion-content ${isSummaryOpen ? 'open' : ''}`}>
          <div className="stats-grid">
            <StatCard label="Total Students" value={summary.total_students} />
            <StatCard label="Class Average" value={summary.average_score} />
            <StatCard label="Peak Performance" value={summary.highest_score} />
            <StatCard label="Lowest Score" value={summary.lowest_score} />
          </div>
        </div>
      </div>

      {/* Feature Carousel */}
      {students.length > 0 && (
        <section className="carousel-container">
          <div className="carousel-title">✨ Academic Spotlight</div>
          <div className="carousel-slide" key={carouselIndex}>
            <div className="spotlight-card">
              <h4>{students[carouselIndex].name}</h4>
              <div className="spotlight-info">
                <span>📍 {students[carouselIndex].city || 'Domestic'}</span>
                <span style={{ margin: '0 15px', color: '#ddd' }}>|</span>
                <span>📧 {students[carouselIndex].email}</span>
              </div>
              <div className="score-badge">Performance Index: {students[carouselIndex].score || '0'}</div>
            </div>
          </div>
          <div className="carousel-nav">
            <button className="btn-pill" onClick={() => setCarouselIndex(i => (i === 0 ? students.length - 1 : i - 1))}>Prev</button>
            <button className="btn-pill" onClick={() => setCarouselIndex(i => (i + 1) % students.length)}>Next</button>
          </div>
        </section>
      )}

      {/* Global Search Interface */}
      <div className="card search-bar">
        <div className="search-group">
          <input className="input-field" placeholder="ID Lookup..." value={searchParams.id} onChange={e => setSearchParams({ ...searchParams, id: e.target.value })} />
          <button className="btn btn-primary" onClick={() => handleSearch('id')}>Find</button>
        </div>
        <div className="divider"></div>
        <div className="search-group">
          <input className="input-field" placeholder="City Filter..." value={searchParams.city} onChange={e => setSearchParams({ ...searchParams, city: e.target.value })} />
          <button className="btn btn-success" onClick={() => handleSearch('city')}>Filter</button>
        </div>
        <button className="btn btn-secondary" onClick={() => { setSearchParams({ city: "", id: "" }); fetchData(); }}>Reset</button>
      </div>

      {/* Registration & Edit Form */}
      <div className="card">
        <h3 style={{ marginBottom: '20px', color: isEditing ? '#f6c23e' : '#4e73df' }}>
          {isEditing ? " Modifying Academic Record" : " Student Registration"}
        </h3>
        <form onSubmit={handleSubmit} className="form-grid">
          <input className="input-field" placeholder="Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
          <input className="input-field" placeholder="Age" type="number" value={formData.age} onChange={e => setFormData({ ...formData, age: e.target.value })} required />
          <input className="input-field" placeholder="Email" type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
          <input className="input-field" placeholder="City" value={formData.city} onChange={e => setFormData({ ...formData, city: e.target.value })} />
          <input className="input-field" placeholder="GPA/Score" type="number" step="0.1" value={formData.score} onChange={e => setFormData({ ...formData, score: e.target.value })} />
          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="submit" className={`btn ${isEditing ? 'btn-warning' : 'btn-primary'}`}>
              {isEditing ? "Commit Changes" : "Register"}
            </button>
            {isEditing && <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>}
          </div>
        </form>
      </div>

      {/* Data Presentation Layer */}
      <div className="card table-container">
        {loading ? <div className="spinner"></div> : (
          <table className="student-table">
            <thead>
              <tr>
                <th>Reference</th><th>Student Name</th><th>Contact</th><th>Region</th><th>GPA</th><th>Management</th>
              </tr>
            </thead>
            <tbody>
              {students.map(s => (
                <tr key={s.id}>
                  <td><strong>#00{s.id}</strong></td>
                  <td>{s.name}</td>
                  <td>{s.email}</td>
                  <td>{s.city || '—'}</td>
                  <td>
                    <span className="score-badge" style={getScoreStyle(s.score)}>
                      {s.score || '0'}%
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-edit" onClick={() => startEdit(s)}>Edit</button>
                    <button className="btn btn-danger" onClick={() => deleteStudent(s.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default App;