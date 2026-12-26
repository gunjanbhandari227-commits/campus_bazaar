import {useEffect, useState} from 'react'
import './App.css'

function App(){
  const [mode , setMode]= useState('login')
  const [name, setName]= useState('')
  const [email,setEmail]= useState('')
  const [password, setPassword]= useState('')
  const [error, setError]= useState('')
  const [user, setUser] = useState(null)

  const handleSubmit= async(e)=>{
    e.preventDefault()
    setError('')

    const url= mode ==='login'
             ? 'http://localhost:5001/auth/login'
             : 'http://localhost:5001/auth/signup'
    const body= mode=== 'login'
            ? {email, password}
            : {name, email, password}
    try{
      const response = await fetch(url,{
        method: 'POST',
        headers: {'Content-Type' : 'application/json'},
        credentials: 'include' ,
        body : JSON.stringify(body),
      })

      const data= await response.json()

      if(!response.ok){
        setError(data.message)
        return
      }
      setUser(data.user)
      setPassword('')
    }catch(err){
      setError('could not connect to backend')
    }

  }
  useEffect(()=>{
    const checkLogin = async()=>{
      try{
        const response= await fetch('http://localhost:5001/auth/me',{
          credentials: 'include'
        })

        if(!response.ok){
          return
        }
        const data= await response.json()
        setUser(data.user)

      }catch(err){
        console.log('Not logged in')
      }
    }
    checkLogin()
  },[])

  const handleLogout= async()=>{
    await fetch('http://localhost:5001/auth/logout',{
      method: 'POST',
      credentials: 'include',
    })

    setUser(null)
    setMode('login')
  }

  if(user){
    return (
      <div>
        <h1>CampusBazaar - A student marketplace</h1>
        <h2>Welcome, {user.name} </h2>
        <p> Buy and sell used books, cycles, calculators, hoste items, and electronics.</p>
        <button onClick={handleLogout}>Logout</button>
      </div>
    )

  }

  return (
    <>
      <h1> CampusBazaar </h1>
      <form onSubmit={handleSubmit}>
        {mode=== 'signup' && (
            <input
            type="text"
            placeholder= "Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            />
        )}

          <input
          type= "email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          />
          
          <input
          type= "password"
          placeholder= "Password"
          value= {password}
          onChange={(e)=> setPassword(e.target.value)}
          />

          {error && <p> {error} </p>}

          <button type= "submit">
          {mode === 'login' ? 'Login' : 'Sign up'}
          </button>
      </form>

       <button onClick={()=> setMode(mode=== 'login' ? 'signup' : 'login')}>
        {mode==='login' ? 'New user? Sign up' : 'Already have account? Login'}
       </button>
    </>
  )
}

export default App
