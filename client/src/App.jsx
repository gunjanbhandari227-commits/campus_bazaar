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

  const [search, setSearch]= useState('')
  const [filterCategory , setFilterCategory]= useState('')
  const [maxPrice, setMaxPrice]= useState('')

  const [wishlist, setWishlist]= useState([])

  const [imageFile, setImageFile]= useState(null)

  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages]= useState(1)

  const [sellerRatings, setSellerRatings]= useState({})

  const [chatListing , setChatListing]= useState(null)
  const [chatMessages, setChatMessages]=useState([])
  const [chatText, setChatText]= useState('')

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
      loadWishlist()
      setPassword('')
    } catch (err) {
      setError('Could not connect to backend')
    }
  }

  const loadListings = async () => {
    try {
      const params= new URLSearchParams()
      params.append('page', page)
      if(search) params.append('search', search)
      if(filterCategory) params.append('category', filterCategory)
      if(maxPrice) params.append('maxPrice', maxPrice)
      const response = await fetch(`http://localhost:5001/listings?${params.toString()}`)
      const data = await response.json()
      setListings(data.listings)
      loadSellerRatings(data.listings)
      setTotalPages(data.totalPages)
    } catch (err) {
      console.log('Could not load listings')
    }
  }
  const loadWishlist= async ()=>{
    try{
      const response= await fetch('http://localhost:5001/wishlist',{
        credentials: 'include',
      })
      if(!response.ok){
        return
      }
      const data = await response.json()
      setWishlist(data.wishlist)
    }catch(err){
      console.log('Could not load wishlist')
    }
    
  }

  const loadSellerRatings= async(listingsData)=>{
    const ratings={}
    for(const listing of listingsData){
      const sellerId= listing.seller._id

      if(!ratings[sellerId]){
        try{
          const response = await fetch(`http://localhost:5001/ratings/${sellerId}`)
          const data = await response.json()
          ratings[sellerId]= data
        }catch(err){
          ratings[sellerId]= {average: 0, count:0}
        }
      }
    }
    setSellerRatings(ratings)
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
    loadWishlist()
  }, [])

  useEffect(()=>{
    loadListings()
  },[page])

  const handleLogout = async () => {
    await fetch('http://localhost:5001/auth/logout', {
      method: 'POST',
      credentials: 'include',
    })

    setUser(null)
    setWishlist([])
    setMode('login')
  }

  const handleCreateListing = async (e) => {
    e.preventDefault()

    const formData= new FormData()
    formData.append('title', title)
    formData.append('description', description)
    formData.append('price', price)
    formData.append('category', category)
    formData.append('condition', condition)
    formData.append('ageInYears', ageInYears)

    if(imageFile){
      formData.append('image', imageFile)
    }

    try {
      const response = await fetch('http://localhost:5001/listings', {
        method: 'POST',
        credentials: 'include',
        body: formData,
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
      setImageFile(null)

      loadListings()
    } catch (err) {
      alert('Could not create listing')
    }
  }

  const handleDeleteListing = async (id)=>{
    try{
      const response = await fetch(`http://localhost:5001/listings/${id}`,{
        method: 'DELETE',
        credentials: 'include',
      })

      const data= await response.json()

      if(!response.ok){
        alert(data.message)
        return
      }
      loadListings()
    }catch(err){
      alert('Could not delete listing')
    }
  }
  const handleSendMessage = async (e)=>{
    e.preventDefault()
    if(!chatText.trim()) return

    try{
      const response = await fetch(
        `http://localhost:5001/chat/${chatListing._id}`,
        {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          credentials: 'include',
          body: JSON.stringify({
            text: chatText,
            receiverId: chatListing.seller._id,
          }),
        }
      )
      const data = await response.json()
      if(!response.ok){
        alert(data.message)
        return
      }
      setChatText('')
      openChat(chatListing)
    }catch(err){
      alert('Could not send message')
    }
  }

  const handleStatusChange = async (id,status)=>{
    try{
      const response = await fetch(
        `http://localhost:5001/listings/${id}/status`,
        {
          method: 'PATCH',
          headers: {'Content-Type': 'application/json'},
          credentials: 'include',
          body: JSON.stringify({status}),
        }
      )
      const data = await response.json()
      if(!response.ok){
        alert(data.message)
        return
      }
      loadListings()
    }catch(err){
      alert('Could not update status')
    }
  }

  const handleSaveToWishlist= async(id)=>{
    try{
      const response = await fetch (`http://localhost:5001/wishlist/${id}`,{
        method: 'POST',
        credentials: 'include'
      })
      const data= await response.json()

      if(!response.ok){
        alert(data.message)
        return
      }
      loadWishlist()

    }catch(err){
      alert('Could not save to wishlist')
    }
  }

  const handleRemoveFromWishlist= async(id)=>{
    try{
      const response= await fetch(`http://localhost:5001/wishlist/${id}`,{
        method: 'DELETE',
        credentials: 'include',
      })
      const data= await response.json()
      if(!response.ok){
        alert(data.message)
      }
      loadWishlist()
    }catch(err){
      alert('Could not remove from wishlist')
    }
  }

  const handleRateSeller= async(sellerId, stars)=>{
    try{
      const response = await fetch(`http://localhost:5001/ratings/${sellerId}`,{
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        credentials: 'include',
        body: JSON.stringify({stars}),
      })

      const data= await response.json()

      if(!response.ok){
        alert(data.message)
        return
      }
      alert('Rating saved')
      loadListings()
    }catch(err){
      alert('Could not save rating')
    }
  }

  const openChat = async (listing)=>{
    setChatListing(listing)
    try{
      const response = await fetch(`http://localhost:5001/chat/${listing._id}/${listing.seller._id}`,{
        credentials: 'include'}
      )
      const data = await response.json()
      setChatMessages(data.messages)
    }catch(err){
      alert('Could not load chat')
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
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Select category</option>
            <option value="Books">Books</option>
            <option value="Electronics">Electronics</option>
            <option value="Cycles">Cycles</option>
            <option value="Hostel Items">Hostel Items</option>
            <option value="Furniture">Furniture</option>
            <option value="Sports">Sports</option>
            <option value="Notes">Notes</option>
            <option value="Other">Other</option>
          </select>
          <input
            type="text"
            placeholder="Condition"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
          />
          <input
           type="file"
           accept="image/*"
           onChange={(e)=> setImageFile(e.target.files[0])}
          />
          <input
            type="number"
            placeholder="Age in years"
            value={ageInYears}
            onChange={(e) => setAgeInYears(e.target.value)}
          />
          <button type="submit">Create listing</button>
        </form>

        <h2>Search listings</h2>
        <input
        type= "text"
        placeholder="Search by title"
        value={search}
        onChange={(e)=> setSearch(e.target.value)}
        />

        <select
        value={filterCategory}
        onChange={(e)=> setFilterCategory(e.target.value)}
        >
        <option value="">All categories</option>
        <option value="Books">Books</option>
        <option value="Electronics">Electronics</option>
        <option value="Cycles">Cycles</option>
        <option value="Hostel Items">Hostel Items</option>
        <option value="Furniture">Furniture</option>
        <option value="Sports">Sports</option>
        <option value="Notes">Notes</option>
        <option value="Other">Other</option>
        </select>

        <input
        type="number"
        placeholder="Max price"
        value={maxPrice}
        onChange={(e)=> setMaxPrice(e.target.value)}
        />

        <button onClick={()=> {setPage(1); loadListings()}}>Search</button>

        <h2>Listings</h2>
        {listings.map((listing) => (
          <div key={listing._id} className="listing-card">
            <h3>{listing.title}</h3>
            {listing.image && (
              <img src={listing.image} alt={listing.title} width="200"/>
            )}
            <p>{listing.description}</p>
            <p>Price: Rs {listing.price}</p>
            <p>Category: {listing.category}</p>
            <p>Condition: {listing.condition}</p>
            <p>
              Seller: {listing.seller.name}
              {sellerRatings[listing.seller._id] &&
               sellerRatings[listing.seller._id].count>0
               ? `(${(sellerRatings[listing.seller._id].average||0).toFixed(1)} star, ${sellerRatings[listing.seller._id].count}ratings)`
               : '(no ratings yet)'}
            </p>
            <p>Status: {listing.status}</p>
            {listing.seller._id!== user.id &&(
              <button onClick={()=> handleSaveToWishlist(listing._id)}>
                Save to wishlist
              </button>
            )}
            {listing.seller._id !== user.id && (
              <button onClick={()=> openChat(listing)}>Chat</button>
            )}
            {listing.seller._id !== user.id && (
              <div>
                <span> Rate seller: </span>
                {[1,2,3,4,5].map((star) => (
                  <button key={star} onClick={()=> handleRateSeller(listing.seller._id,star)}
                  >
                    {star}
                  </button>
                ))}
              </div>
            )}
            {listing.seller._id === user.id && (
              <div> 
              <button onClick={()=> handleStatusChange(listing._id,'available')}>
                Available
              </button>
              <button onClick={()=> handleStatusChange(listing._id, 'reserved')}>
                Reserved
              </button>
              <button onClick={()=> handleStatusChange(listing._id,'sold')}>
                Sold
              </button>
              <button onClick={()=> handleDeleteListing(listing._id)}>
                Delete
              </button>
              </div>
            )}
          </div>
        ))}
        <div>
          <button 
           onClick={()=> setPage(page-1)}
           disabled={page===1}
           >
            Previous
          </button>

          <span> Page {page} of {totalPages} </span>

          <button
           onClick={()=> setPage(page+1)}
           disabled={page===totalPages}
           >
            Next
           </button>
        </div>
        <h2>My Wishlist</h2>
        {wishlist.length === 0 && <p> Your wishlist is empty </p>}
        {wishlist.map((listing)=>(
          <div key={listing._id} className= 'listing-card'>
            <h3> {listing.title}</h3>
            {listing.image && (
              <img src={listing.image} alt={listing.title} width="200"/>
            )}
            <p>Price: Rs {listing.price}</p>
            <p>Category: {listing.category}</p>
            <p>Seller: {listing.seller.name}</p>
            <p>Status:{listing.status}</p>
            <button onClick={()=> handleRemoveFromWishlist(listing._id)}>
              Remove
            </button>
          </div>
        ))}

        {chatListing && (
          <div className="listing-card">
            <h2> Chat about {chatListing.title}</h2>

            {chatMessages.length === 0 && <p>No messages yet. Say hello! </p>}

            {chatMessages.map((message)=>(
              <p key= {message._id}>
                <strong>{message.sender.name}:</strong>
                {message.text}
              </p>
            ))}
            <form onSubmit={handleSendMessage}>
              <input
              type="text"
              placeholder="Type a message"
              value={chatText}
              onChange={(e)=> setChatText(e.target.value)}
              />
              <button type="submit"> Send </button>
            </form>
            <button onClick={()=> setChatListing(null)}> Close chat </button>
          </div>
        )}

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