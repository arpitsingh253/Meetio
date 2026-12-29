import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import "../App.css";
import router from '../../../backend/src/routes/user.routes';

export default function LandingPage() {
    const router =useNavigate();
    return(
        <div className="landingPageContainer">
           <nav>
            <div className="navHeader">
                <h2>Meetio</h2>
            </div>
            <div className="navList">
              <p onClick={()=>{
               router("/ahfl");
              }}>Login as Guest</p>
              <p onClick={()=>{
                router("/auth")}}>Register</p>
              
             <div role='button' onClick={()=>{
                router("/auth")
             }}><p>Login</p></div>
            </div>
            
           </nav>
           <div className="landingMainContainer">
              <div>
                <h1><span style={{color:"#FF9839"}}>Connect</span> to your love one</h1>
                <p>Cover a distance by Meetio</p>
                <div role='button'>
                    <Link to={"/home"}>Get Started</Link>
                </div>
              </div>
              <div>
                <img src="/mobile.png"></img>
              </div>
           </div>
        </div>
    )
}