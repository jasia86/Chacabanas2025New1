import React from 'react'
import LoginForm from '../components/authentication/LoginForm'

const Login = () => {
    return (
        <div className="container-fluid">
            <div className="row justify-content-center align-items-center min-vh-100">
                <div className="col-md-6 col-lg-4">
                    <div className="card shadow">
                        <div className="card-body p-5">
                            <div className="text-center mb-4">
                                <img src="/images/logo-full.png" alt="Chacabana" className="mb-3" style={{ maxWidth: '200px' }} />
                            </div>
                            <LoginForm
                                registerPath="/authentication/register/minimal"
                                resetPath="/authentication/reset/minimal"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Login
