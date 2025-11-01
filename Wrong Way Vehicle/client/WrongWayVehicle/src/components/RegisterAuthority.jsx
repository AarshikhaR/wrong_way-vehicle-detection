import React, { useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AddAuthority } from '../api/api';

function RegisterAuthority() {
    const [formdata, setformdata] = useState({
        username: '',
        email: '',
        password: '',
        location: '',
        status: 1
    });

    const [loading, setLoading] = useState(false);

    const handleRegister = (event) => {
        event.preventDefault();
        setLoading(true);

        const data = {
            username: formdata.username,
            password: formdata.password,
            email: formdata.email,
            location: formdata.location,
            status: 1
        };

        AddAuthority(data)
            .then(() => {
                toast.success("Authority registered successfully!");
                setformdata({ username: '', password: '', email: '', location: '' });
            })
            .catch(() => {
                toast.error("Failed to register authority. Please try again.");
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return (
        <div className="register-container p-5">
            <ToastContainer />
            <div className="form-card">
                <div className='text-center'><h4 className="form-title ">Authority Registration</h4></div>
                <form onSubmit={handleRegister}>
                    <div className="form-group">
                        <label htmlFor="username" className="form-label">Name</label>
                        <input type="text" className="form-control" id="username" value={formdata.username} onChange={(e) => setformdata({ ...formdata, username: e.target.value })} required />
                    </div>

                    <div className="form-group">
                        <label htmlFor="email" className="form-label">Email Address</label>
                        <input type="email" className="form-control" id="email" value={formdata.email} onChange={(e) => setformdata({ ...formdata, email: e.target.value })} required />
                    </div>

                    <div className="form-group">
                        <label htmlFor="location" className="form-label">Location</label>
                        <input type="text" className="form-control"  id="location" value={formdata.location} onChange={(e) => setformdata({ ...formdata, location: e.target.value })} required/>
                    </div>

                    <div className="form-group">
                        <label htmlFor="password" className="form-label">Password</label>
                        <input type="password" className="form-control" id="password" value={formdata.password} onChange={(e) => setformdata({ ...formdata, password: e.target.value })} required/>
                    </div>

                    <button type="submit" className="btn-submit mt-4" disabled={loading}>
                        {loading ? "Registering..." : "Register"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default RegisterAuthority;
