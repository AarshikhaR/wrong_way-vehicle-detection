import axios from "axios";

export const AddAuthority = (data) => {
  const token = sessionStorage.getItem("token");
  return axios.post("http://127.0.0.1:8000/user/", data, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: ` Token ${token}`,
    },
  });
};

export const UpdateAuthority = (data, id) => {
  const token = sessionStorage.getItem("token");
  return axios.put(`http://127.0.0.1:8000/user/${id}/`, data, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: ` Token ${token}`,
    },
  });
};
export const DeleteAuthority = (id) => {
  const token = sessionStorage.getItem("token");
  return axios.delete(`http://127.0.0.1:8000/user/${id}/`, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: ` Token ${token}`,
    },
  });
};

export const GetAuthority = () => {
  const token = sessionStorage.getItem("token");
  return axios.get("http://127.0.0.1:8000/user/", {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: ` Token ${token}`,
    },
  });
};

export const GetWrongWayHistory = (data) => {
  return axios.get("http://127.0.0.1:8000/reg/", data);
};

export const GetUserList = () => {
  return axios.get("http://127.0.0.1:8000/user/");
};

export const TokenLogin = async (data) => {
  return axios.post("http://127.0.0.1:8000/token", data);
};

export const usercheck = async (data) => {
  return axios.post("http://127.0.0.1:8000/login/check", data);
};

export const sendOtp = async (data) => {
  return axios.post("http://127.0.0.1:8000/email/otp", data);
};

export const resetPassword = (data) => {
  return axios.put("http://127.0.0.1:8000/reset-password", data);
};

export const getimg = () => {
  return axios.get(`http://127.0.0.1:8000/images`);
};

export const GetAuthorityVideos = (authorityId) => {
  return axios.get(`http://127.0.0.1:8000/videos/${authorityId}/`);
};

export const GetCapturedImages = (videoId) => {
  return axios.get(`http://127.0.0.1:8000/captured-images/${videoId}/`);
};

export const UploadVideo = (formData) => {
  const token = sessionStorage.getItem("token");

  return axios.post("http://localhost:8000/upload/", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: ` Token ${token}`,
    },
  });
};

export const GetmyVideos = () => {
  const token = sessionStorage.getItem("token");

  return axios.get(`http://127.0.0.1:8000/my-videos/`, {
    headers: {
      Authorization: ` Token ${token}`,
    },
  });
};

export const GetmyCapturedImages = (videoId) => {
  const token = sessionStorage.getItem("token");
  return axios.get(`http://127.0.0.1:8000/my-captured-images/`, {
    headers: {
      Authorization: ` Token ${token}`,
    },
    params: { video_id: videoId },
  });
};
