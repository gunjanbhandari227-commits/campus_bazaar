import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [user, setUser] = useState(null)
  const [listings, setListings] = useState([])

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('')
  const [condition, setCondition] = useState('')
  const [ageInYears, setAgeInYears] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const url =
      mode === 'login'
        ? 'http://localhost:5001/auth/login'
        : 'http://localhost:5001/auth/signup'

    const body =
      mode === 'login'
        ? { email, password }
        : { name, email, password }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.message)
        return
      }

      setUser(data.user)
      setPassword('')
    } catch (err) {
      setError('Could not connect to backend')
    }
  }

  const loadListings = async () => {
    try {
      const response = await fetch('http://localhost:5001/listings')
      const data = await response.json()
      setListings(data.listings)
    } catch (err) {
      console.log('Could not load listings')
    }
  }

  useEffect(() => {
    const checkLogin = async () => {
      try {
        const response = await fetch('http://localhost:5001/auth/me', {
          credentials: 'include',
        })

        if (!response.ok) {
          return
        }

        const data = await response.json()
        setUser(data.user)
      } catch (err) {
        console.log('Not logged in')
      }
    }

    checkLogin()
    loadListings()
  }, [])

  const handleLogout = async () => {
    await fetch('http://localhost:5001/auth/logout', {
      method: 'POST',
      credentials: 'include',
    })

    setUser(null)
    setMode('login')
  }

  const handleCreateListing = async (e) => {
    e.preventDefault()

    try {
      const response = await fetch('http://localhost:5001/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title,
          description,
          price: Number(price),
          category,
          condition,
          ageInYears: Number(ageInYears) || 0,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.message)
        return
      }

      setTitle('')
      setDescription('')
      setPrice('')
      setCategory('')
      setCondition('')
      setAgeInYears('')

      loadListings()
    } catch (err) {
      alert('Could not create listing')
    }
  }

  if (user) {
    return (
      <div>
        <h1>CampusBazaar - A student marketplace</h1>
        <h2>Welcome, {user.name}</h2>
        <p>
          Buy and sell used books, cycles, calculators, hostel items, and
          electronics.
        </p>

        <h2>Sell an item</h2>
        <form onSubmit={handleCreateListing}>
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <input
            type="number"
            placeholder="Price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          <input
            type="text"
            placeholder="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
          <input
            type="text"
            placeholder="Condition"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
          />
          <input
            type="number"
            placeholder="Age in years"
            value={ageInYears}
            onChange={(e) => setAgeInYears(e.target.value)}
          />
          <button type="submit">Create listing</button>
        </form>

        <h2>Listings</h2>
        {listings.map((listing) => (
          <div key={listing._id} className="listing-card">
            <h3>{listing.title}</h3>
            <p>{listing.description}</p>
            <p>Price: Rs {listing.price}</p>
            <p>Category: {listing.category}</p>
            <p>Condition: {listing.condition}</p>
            <p>Seller: {listing.seller.name}</p>
            <p>Status: {listing.status}</p>
          </div>
        ))}

        <button onClick={handleLogout}>Logout</button>
      </div>
    )
  }

  return (
    <div>
      <h1>CampusBazaar</h1>

      <form onSubmit={handleSubmit}>
        {mode === 'signup' && (
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        )}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p>{error}</p>}

        <button type="submit">
          {mode === 'login' ? 'Login' : 'Sign up'}
        </button>
      </form>

      <button
        onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
      >
        {mode === 'login'
          ? 'New user? Sign up'
          : 'Already have account? Login'}
      </button>
    </div>
  )
}

export default App