import React, { useEffect, useState } from "react";
import { GetAuthority, GetAuthorityVideos, GetCapturedImages } from "../api/api";
import { ToastContainer } from "react-toastify";

function AuthorityList() {
    const [data, setData] = useState([]);
    const [videos, setVideos] = useState([]); 
    const [capturedImages, setCapturedImages] = useState([]); 
    const [selectedAuthorityId, setSelectedAuthorityId] = useState(null);
    const [selectedVideoId, setSelectedVideoId] = useState(null);

    useEffect(() => {
        fetchAuthorities();
    }, []);

    const fetchAuthorities = () => {
        GetAuthority()
            .then((res) => setData(res.data))
            .catch((err) => console.error("Error fetching authorities:", err));
    };

    const fetchVideos = (authorityId) => {
        setSelectedAuthorityId(authorityId);
        setVideos([]); 
        GetAuthorityVideos(authorityId)
            .then((res) => setVideos(res.data))
            .catch((err) => console.error("Error fetching videos:", err));
    };

    const fetchCapturedImages = (videoId) => {
        setSelectedVideoId(videoId);
        setCapturedImages([]); 
    
        GetCapturedImages(videoId)
            .then((res) => {
                const updatedImages = res.data.map((item) => ({
                    ...item, 
                    imageUrl: `http://127.0.0.1:8000${item.image}`, 
                }));
                setCapturedImages(updatedImages); 
            })
            .catch((err) => console.error("Error fetching images:", err));
    };
    
    return (
        <>
            <ToastContainer />
            <div className="container py-4">
                <h1 className="fw-bold text-dark text-center mb-4"
                    style={{ fontFamily: "'Poppins', sans-serif", letterSpacing: "1px" }}>
                    ALL Authorities & Uploaded Videos
                </h1>
                
                <div className="row g-4">
                    
                    <div className="col-md-6">
                        <div className="rounded shadow-sm p-4 border">
                            <h5 className="mb-3 fw-semibold">Authorities</h5>
                            <div className="table-responsive">
                                <table className="table table-hover">
                                    <thead className="table-light">
                                        <tr>
                                            <th>#</th>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Location</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.length > 0 ? (
                                            data.map((item, index) => (
                                                <tr key={item.id} onClick={() => fetchVideos(item.id)} style={{ cursor: "pointer" }}>
                                                    <td>{index + 1}</td>
                                                    <td>{item.username}</td>
                                                    <td>{item.email}</td>
                                                    <td>{item.location}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4" className="text-center text-muted">No authorities found.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    
                    <div className="col-md-6">
                        <div className="rounded shadow-sm p-4 border">
                            <h5 className="mb-3 fw-semibold">Videos</h5>
                            <div className="table-responsive">
                                <table className="table table-bordered text-center">
                                    <thead className="table-light">
                                        <tr>
                                            <th>SI No</th>
                                            <th>Location</th>
                                            <th>Video</th>
                                            <th>Images</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {videos.length > 0 ? (
                                            videos.map((video, idx) => (
                                                <tr key={video.id}>
                                                    <td>{idx + 1}</td>
                                                    <td>{video.location}</td>
                                                    <td>
                                                        <a href={`http://127.0.0.1:8000`+video.video} className="btn btn-sm btn-outline-primary" target="_blank" rel="noopener noreferrer">
                                                            Watch Video
                                                        </a>
                                                    </td>
                                                    <td>
                                                        <button className="btn btn-primary btn-sm" data-bs-toggle="modal" data-bs-target="#imageModal" onClick={() => fetchCapturedImages(video.id)}>
                                                            View Images
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4" className="text-muted">
                                                    {selectedAuthorityId ? "No videos found." : "Select an authority to view videos."}
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="modal fade" id="imageModal" aria-hidden="true">
                    <div className="modal-dialog modal-lg">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title fw-semibold">Captured Images</h5>
                                <button type="button" className="btn-close" data-bs-dismiss="modal"></button>
                            </div>
                            <div className="modal-body">
                                {capturedImages.length > 0 ? (
                                    <div className="row g-3">
                                        {capturedImages.map((img, index) => (
                                            <div key={index} className="col-md-4 text-center">
                                                <img  src={img.image}  alt="Captured" className="img-fluid rounded shadow-sm" style={{ width: "100%", height: "auto",objectFit: "contain", borderRadius: "10px", filter: "contrast(1.1) brightness(1.05)",}} />
                                                <p className="small text-muted mt-2">{new Date(img.captured_at).toLocaleString()}</p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-muted text-center">No images available</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default AuthorityList;
