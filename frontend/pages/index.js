import { useState } from 'react';
import axios from 'axios';

export default function Home() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_URL = 'http://localhost:8000';

  const handleImageSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedImage(file);
      setPreview(URL.createObjectURL(file));
      setResult(null);
      setError(null);
    }
  };

  const handleDetect = async () => {
    if (!selectedImage) {
      setError("Please select an image first");
      return;
    }

    setLoading(true);
    setError(null);
    
    const formData = new FormData();
    formData.append('image', selectedImage);

    try {
      const response = await axios.post(`${API_URL}/detect`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000
      });
      setResult(response.data);
    } catch (err) {
      console.error('Error:', err);
      setError(`Failed to connect to backend. Make sure server is running on ${API_URL}`);
    } finally {
      setLoading(false);
    }
  };

  const resetDetection = () => {
    setSelectedImage(null);
    setPreview(null);
    setResult(null);
    setError(null);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '48px', color: 'white', marginBottom: '10px' }}>🚦 Traffic Detection System</h1>
        <p style={{ fontSize: '18px', color: '#f0f0f0' }}>Upload an image to detect vehicles and analyze traffic density</p>
      </div>

      <div style={{ maxWidth: '900px', margin: '0 auto', backgroundColor: 'white', borderRadius: '20px', padding: '30px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
        {!preview ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', border: '3px dashed #ccc', borderRadius: '15px', backgroundColor: '#f9f9f9' }}>
            <input type="file" accept="image/*" onChange={handleImageSelect} style={{ display: 'none' }} id="imageInput" />
            <label htmlFor="imageInput" style={{ display: 'inline-block', padding: '15px 30px', backgroundColor: '#667eea', color: 'white', borderRadius: '10px', cursor: 'pointer', fontSize: '18px' }}>
              📸 Click to Upload Image
            </label>
            <p style={{ marginTop: '15px', color: '#666' }}>Supports: JPG, PNG, JPEG</p>
          </div>
        ) : (
          <div style={{ textAlign: 'center' }}>
            <img src={preview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '400px', borderRadius: '10px', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }} />
            <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', marginTop: '20px' }}>
              <button onClick={handleDetect} disabled={loading} style={{ padding: '12px 30px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer' }}>
                {loading ? '🔍 Detecting...' : '🚗 Detect Traffic'}
              </button>
              <button onClick={resetDetection} style={{ padding: '12px 30px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer' }}>
                🔄 New Image
              </button>
            </div>
          </div>
        )}

        {error && (
          <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f8d7da', color: '#721c24', borderRadius: '8px' }}>
            ⚠️ {error}
          </div>
        )}

        {loading && (
          <div style={{ marginTop: '20px', padding: '20px', textAlign: 'center', backgroundColor: '#e3f2fd', borderRadius: '8px' }}>
            <p>Analyzing traffic patterns... 🚗</p>
          </div>
        )}

        {result && !loading && (
          <div style={{ marginTop: '30px', paddingTop: '20px', borderTop: '2px solid #eee' }}>
            <h2 style={{ fontSize: '24px', marginBottom: '20px' }}>📊 Traffic Analysis Report</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
              <div style={{ padding: '20px', borderRadius: '10px', textAlign: 'center', backgroundColor: '#f8f9fa' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#1976d2' }}>{result.vehicle_count}</div>
                <div style={{ fontSize: '14px', color: '#666' }}>Total Vehicles</div>
              </div>
              
              <div style={{ padding: '20px', borderRadius: '10px', textAlign: 'center', backgroundColor: '#e3f2fd' }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{result.traffic_density}</div>
                <div style={{ fontSize: '14px', color: '#666' }}>Traffic Density</div>
              </div>
            </div>

            <h3 style={{ fontSize: '20px', marginBottom: '15px' }}>🚘 Detected Vehicles</h3>
            {result.vehicles.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px' }}>
                {result.vehicles.map((vehicle, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                    <span style={{ fontSize: '30px', marginRight: '10px' }}>
                      {vehicle.type === 'car' ? '🚗' : vehicle.type === 'truck' ? '🚚' : vehicle.type === 'bus' ? '🚌' : '🚙'}
                    </span>
                    <div>
                      <div style={{ fontWeight: 'bold', textTransform: 'capitalize' }}>{vehicle.type}</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>Confidence: {(vehicle.confidence * 100).toFixed(1)}%</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: '#999', padding: '20px' }}>No vehicles detected in this image</p>
            )}
          </div>
        )}
      </div>
      
      <div style={{ textAlign: 'center', marginTop: '40px', color: 'white', opacity: 0.9 }}>
        <p>🚀 Powered by YOLOv8 | Real-time Vehicle Detection</p>
      </div>
    </div>
  );
}
