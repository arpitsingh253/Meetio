
import * as React from 'react';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import TextField from '@mui/material/TextField';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Typography from '@mui/material/Typography';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { useState } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import Snackbar from '@mui/material/Snackbar';

function Copyright(props) {
  return (
    <Typography variant="body2" color="text.secondary" align="center" {...props}>
      {'Copyright © '}
      <Link color="inherit" href="https://mui.com/">
        Your Website
      </Link>{' '}
      {new Date().getFullYear()}
      {'.'}
    </Typography>
  );
}

// TODO remove, this demo shouldn't need to reset the theme.

const defaultTheme = createTheme();

export default function Authentication() {
 
    
    const [username,setUsername]=React.useState();
    const [password,setPassword]=React.useState();
    const [name,setName]=React.useState();
    const [error,setError]=React.useState();
    const [messages,setMessages]=React.useState();
    const [formState,setFormState]= React.useState(0);

    const [open ,setOpen]=React.useState(false);

    const {handleRegister,handleLogin} =React.useContext(AuthContext);

    let handleAuth= async()=>{
      try{

        if(formState==0){
          let result=  await handleLogin(username,password)
        }
        if(formState==1){
          let result= await handleRegister(name,username,password);
          console.log(result);
          setUsername("");
          setMessages(result);
          setOpen(true);
          setError("");
          setFormState(0);
          setPassword("")
        }
      }catch(err){

        let message = (err.response?.data?.message||"Server not reachable");
        setError(message);
      }
    }

  return (
    <ThemeProvider theme={defaultTheme}>
      <Grid container component="main" sx={{ 
        minHeight:'100vh',
        display: 'flex',
        justifyContent:'center',
        alignItems:'center',
        background:'linear-gradient(135deg,#0B1020,#211447,#38206B)',
        padding:2

       }}>
        <CssBaseline />
        <Grid
          item
          xs={12}
          sm={8}
          md={5}
          lg={4}
          component={Paper}
          elevation={10}
          sx={{
            borderRadius:4,
            overflow:'hidden',
            backgroundColor:'#FFFFFF',
            maxWidth:'450px',
            width:'100%'
          }}
        >
    
          <Box
            sx={{
              my: 4,
              mx: 4,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <Avatar sx={{ m: 1, bgcolor: '#7657F6', width:55,height:55 }}>
              <LockOutlinedIcon />
            </Avatar>
            <Typography
                        component="h1"
                        variant="h4"
                        sx={{
                            fontWeight: 700,
                            color: '#211447',
                            mb: 1
                        }}
              >
                Meetio
            </Typography>

            <Box sx={{display:'flex',gap:2}}>
                <Button variant={formState==0 ? "contained":"text"} onClick={()=>{setFormState(0)}}>
                    Sign in
                </Button>
                 <Button variant={formState==1 ? "contained":"text"} onClick={()=>{setFormState(1)}}>
                    Sign up
                </Button>
            </Box>
            <Box component="form" noValidate sx={{ mt: 2,width:'100%' }}>
                {formState==1?
                <TextField
                margin="normal"
                required
                fullWidth
                id="username"
                label="Full-name"
                name="name"
                autoFocus
                value={name || ""}
                onChange={(e)=>setName(e.target.value)}
              />:""
                }
              <TextField
                margin="normal"
                required
                fullWidth
                id="username"
                label="Username"
                value={username||""}
                name="username"
                autoFocus={formState===0}
                onChange={(e)=>setUsername(e.target.value)}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                name="password"
                label="Password"
                type="password"
                value={password||""}
                id="password"
                  onChange={(e)=>setPassword(e.target.value)}
              />
              <Typography sx={{color:'red',mt:1}} variant="body2">{error}</Typography>
              <Button
                type="button"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2 ,py:1.5,backgroundColor:'#7657F6',borderRadius:2,fontWeight:600,'&:hover':{backgroundColor:'#6041DB'}}}
                onClick={handleAuth}
              >
                {formState==0? "Login":"Register"}
              </Button>
            </Box>
          
          </Box>
        </Grid>
      </Grid>
 
        <Snackbar open={open}
         autoHideDuration={4000}
         message={messages}
         onClose={()=>setOpen(false)}
         />



    </ThemeProvider>
  );

}
