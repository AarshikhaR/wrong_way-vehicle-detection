import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { GetmyVideos, UploadVideo } from "../api/api";
import { toast, ToastContainer } from "react-toastify";

function AuthorityDashboard() {
  const [videoFile, setVideoFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  const [location, setLocation] = useState("");
  const [processing, setProcessing] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const [videoId, setVideoId] = useState(null);
  const [images, setImages] = useState([]);
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [activeSection, setActiveSection] = useState("home");
  const [videos, setVideos] = useState([]);
  const [capturedImages, setCapturedImages] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [showModal, setShowModal] = useState(false);

  

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setVideoFile(file);
      setVideoPreview(URL.createObjectURL(file));
    }
  };

  const handleUpload = (event, isCamera = false) => {
    event.preventDefault();

    if (!location) {
      toast.warning("Please enter a location.");
      return;
    }

    const formData = new FormData();
    if (isCamera) {
      formData.append("video", "0");
    } else {
      if (!videoFile) {
        toast.warning("Please select a video file.");
        return;
      }
      formData.append("video", videoFile);
    }
    formData.append("location", location);

    setProcessing(true);
    setImages([]);

    const token = sessionStorage.getItem("token");

    if (!token) {
      toast.warning("No authentication token found. Please log in again.");
      setProcessing(false);
      return;
    }

    UploadVideo(formData)
      .then((response) => {
        toast.success("Video uploaded");
        const uploadedVideoId = response.data.video_id;

        if (uploadedVideoId) {
          setVideoId(uploadedVideoId);
        }
      })
      .catch(() => {
        toast.warning("Upload failed. Please try again.");
      })
      .finally(() => {
        setProcessing(false);
      });
  };

  const startCamera = async () => {
    if (!location) {
      toast.warning("Please enter a location.");
      return;
    }

    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      } else {
        console.error("Video reference is not set.");
      }

      handleUpload({ preventDefault: () => {} }, true);
    } catch (error) {
      console.error("Camera error:", error);
      toast.warning("Failed to access camera.");
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    const fetchImage = () => {
      setImageUrl(`http://127.0.0.1:8000/media/live.jpg?t=${Date.now()}`);
    };
    fetchImage();
    const interval = setInterval(fetchImage, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchVideos = () => {
      setVideos([]);
      
      GetmyVideos()
        .then((res) => {
          setVideos(res.data);
        })
    };

    fetchVideos();
    const interval = setInterval(fetchVideos, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleVideoClick = (video) => {
    setSelectedVideo(video);
    setCapturedImages(
      video.captured_images.map((img) => ({
        ...img,
        imageUrl: `http://127.0.0.1:8000${img.image}`,
      }))
    );
    setShowModal(true);
  };

  const logout = () => {
    sessionStorage.removeItem("token");
    navigate("/");
  };

  return (
    <>
      <div className="authority-dashboard bg-dark text-white min-vh-100">
        <ToastContainer />
        <nav className="custom-navbar sticky-top">
          <h2 className={`dashboard-title ${activeSection === "home" ? "active" : "" }`} onClick={() => setActiveSection("home")}>
            <i className="fa fa-shield-alt fa-bounce text-danger"></i> Authority
            Dashboard
          </h2>

          <div className="nav-right">
            <a href="#" className={`nav-link-custom ${ activeSection === "home" ? "active" : "" }`} onClick={() => setActiveSection("home")} >
              <i className="fa fa-home me-2"></i> Home
            </a>
            <a href="#" className={`nav-link-custom ${ activeSection === "history" ? "active" : "" }`} onClick={() => setActiveSection("history")} >
              <i className="fa fa-history me-2"></i> History
            </a>
            <button className="logout-btn" onClick={logout}>
              <i className="fa fa-sign-out-alt me-2"></i> Logout
            </button>
          </div>
        </nav>

        <div className="container py-5 mt-5">
          {activeSection === "home" && (
            <>
              <div className="row">
                <div className="col-md-6 mb-4 mt-5">
                  <div className="bg-light text-dark p-4 rounded shadow">
                    <h5 className="mb-4 fw-bold text-center">
                      <i className="fa fa-upload text-danger me-2"></i> Upload
                      Video
                    </h5>
                    <form onSubmit={handleUpload}>
                      <input type="file" className="form-control mb-3" accept="video/*" onChange={handleFileChange} />
                      <input type="text" placeholder="Enter Location" value={location} onChange={(e) => setLocation(e.target.value)} className="form-control mb-3"/>
                      <div className="d-flex justify-content-between">
                        <button className="btn btn-danger fw-bold">
                          <i className="fa fa-eye  me-1"></i>Detect
                        </button>
                        {/* <button type="button" className="btn btn-warning fw-bold" onClick={startCamera}> <i className="fa-solid fa-video  me-1"></i>Camera
                        </button> */}
                      </div>
                    </form>
                  </div>
                </div>

                {/* <div className="col-md-6 mb-4">
                  {isCameraActive && (
                    <div className="bg-light text-dark p-4 rounded shadow">
                      <h5 className="mb-3 fw-bold text-center">
                        <i className="fa fa-video text-primary me-2"></i> Camera
                        Preview
                      </h5>

                      <video ref={videoRef} autoPlay className="w-100 rounded shadow-sm mb-3" style={{ height: "300px", objectFit: "cover" }}/>

                      <button className="btn btn-danger w-100" onClick={stopCamera}>
                        <i className="fa-sharp-duotone fa-regular fa-circle-stop fa-beat-fade fa-sm" style={{ "--fa-primary-color": "#ffffff", "--fa-secondary-color": "#ffffff", }}></i>
                        Stop Camera
                      </button>
                    </div>
                  )}
                </div> */}
                <div className="col-md-6 mb-4 ">
                  <h5 className="mb-3 fw-bold text-center">Live Image</h5>
                  <div className="border rounded overflow-hidden shadow-sm"style={{ width: "500px", height: "300px" }}>
                    <img src={ imageUrl || "https://vator.tv/wp-content/uploads/2024/11/default-image.jpg"} alt="Live" className="w-100" style={{ height: "400px", objectFit: "cover" }}/>
                  </div>
                </div>
              </div>

              
            </>
          )}

          {activeSection === "history" && (
            <>
              <h5 className="mt-4">Uploaded Videos</h5>
              <table className="table table-bordered table-hover text-center">
                <thead className="table-dark">
                  <tr>
                    <th>SI NO</th>
                    <th>Location</th>
                    <th>Uploaded At</th>
                    <th>Video</th>
                    <th>Image</th>
                  </tr>
                </thead>
                <tbody>
                  {videos.length > 0 ? (
                    videos.map((video, index) => (
                      <tr key={video.id} style={{ cursor: "pointer" }}>
                        <td>{index + 1}</td>

                        <td>{video.location}</td>
                        <td>{new Date(video.uploaded_at).toLocaleString()}</td>
                        <td>
                          <a href={video.video} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                            Watch
                          </a>
                        </td>
                        <td>
                          <button className="btn btn-danger" onClick={() => handleVideoClick(video)}>  {" "}
                            Show{" "}
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-danger">
                        No videos available
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {showModal && (
                <div className="custom-modal">
                  <div className="modal-content">
                    <div className="modal-header">
                      <h5 className="modal-title">Captured Images</h5>
                      <button type="button" className="btn btn-danger btn-close" onClick={() => setShowModal(false)}></button>

                    </div>

                    <h3 className="text-dark">Captured Images for Video</h3>

                    {capturedImages.length > 0 ? (
                      <table className="table table-bordered text-center">
                        <thead className="table-dark">
                          <tr>
                            <th>SI NO</th>
                            <th>Image</th>
                            <th>Captured At</th>
                          </tr>
                        </thead>
                        <tbody>
                          {capturedImages.map((img, index) => (
                            <tr key={index}>
                              <td>{index + 1}</td>
                              <td>
                                <img src={img.image} alt="Captured" className="img-thumbnail" style={{ width: "100px", height: "80px" }}/>
                              </td>
                              <td>
                                {new Date(img.captured_at).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <p className="text-danger text-center">
                        No captured images available
                      </p>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default AuthorityDashboard;
