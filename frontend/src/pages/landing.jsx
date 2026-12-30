import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import "../App.css";


export default function LandingPage() {
    const router =useNavigate();
    return(
        <div className="landingPageContainer">
           <nav>
            <div className="navHeader">
                <img src='/MeetioLogo.png' alt='Meetio logo'/>
                <h2>Meetio</h2>
            </div>
            <div className="navList">
              <button className="guestBtn" onClick={()=>{
               router("/"+Math.random().toString(36).slice(2,8));
              }}>Login as Guest</button>

              <button className="registerBtn" onClick={()=>{
                router("/auth")}}>Register</button>
              
             <button className="loginBtn" role='button' onClick={()=>{
                router("/auth")
             }}>Login</button>
            </div>
            
           </nav>
           <div className="landingMainContainer">
              <div>
                <h1><span style={{color:"#FF9839"}}>Connect</span> to your loved ones</h1>
                <p>Cover a distance with Meetio</p>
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