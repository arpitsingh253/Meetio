
import './App.css';
import { Route,BrowserRouter as Router ,Routes} from 'react-router-dom';
import LandingPage from './pages/landing'; 
import Authentication from './pages/authentication';
 function App(){
    return(
        <div className="App">
            <Router>


            <Routes>
               <Route path='/auth' element={<Authentication/>} /> 
              <Route path='/' element={<LandingPage/>} />
            </Routes>
        </Router>
        </div>
        
    )
 }
 export default App;