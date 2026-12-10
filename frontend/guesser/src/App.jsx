import { useEffect, useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)
  const [name, setName] = useState('')
  const [sala, setSala] = useState(null)
  const [characters, setCharacters] = useState(null)
  const [salaCodigo, setSalaCodigo] = useState('')

    useEffect(() => {
    if (!sala) return; 
    const timer = setTimeout(async () => {
      const response = await fetch('http://localhost:5000/api/salas/' + sala.codigo)
      const responseBody = await response.json()
      setSala(responseBody)
      setCharacters(responseBody.jugadores)
    }, 5000);
    return () => clearTimeout(timer);
  }, [sala])

  async function createSala() {
    const response = await fetch('http://localhost:5000/api/salas', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ anfitrion: name })
    })
    const responseBody = await response.json()
    console.log(responseBody)
    setSala(responseBody)
    setCharacters(responseBody.jugadores)
    console.log(responseBody.jugadores)
    return responseBody
  }

  async function joinSala() {
    const response = await fetch(`http://localhost:5000/api/salas/${salaCodigo}/jugadores`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name })
    })
    const responseBody = await response.json()
    setSala(responseBody)
    setCharacters(responseBody.jugadores)
    console.log(characters)
  }


    async function newRound() {
    await fetch(`http://localhost:5000/api/next-round/${salaCodigo}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name })
    })
  }


  if (sala) {
    return <div><p>Hola <b>{name}</b> Estás en la sala {sala.codigo}</p>
    <p>con los jugadores {sala.jugadores.map((x) => `${x.name}, `)}</p>

    {!!(sala.anfitrion == name) && <button onClick={newRound}>Nueva ronda</button>}


    {/* <p>Personaje: {character.name}</p>
    <img src={character.image}/> */}

    {characters.filter(jugador => jugador.name != name).map(char => 
    <div key={char.personaje.name}>
      <p>El jugador {char.name} es {char.personaje.name}</p>
      <img src={char.personaje.image}/>
    </div>
    )}
    </div>
  }

  return (
    <>

    <input type="text" placeholder="Tu nombre" value={name} onChange={(e) => setName(e.target.value)}/>
    <button onClick={createSala}>Create Sala</button>



    <input type="text" placeholder="Sala a la que quieres unirte" maxLength={4} value={salaCodigo} onChange={(e) => setSalaCodigo(e.target.value)}/>
    <button onClick={joinSala}>Unirse a sala</button>
  
      <section id="center">
        <div className="hero">
          <img src={heroImg} className="base" width="170" height="179" alt="" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>
        <div>
          <h1>Get started</h1>
          <p>
            Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
          </p>
        </div>
        <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>
      </section>

      <div className="ticks"></div>

      <section id="next-steps">
        <div id="docs">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon"></use>
          </svg>
          <h2>Documentation</h2>
          <p>Your questions, answered</p>
          <ul>
            <li>
              <a href="https://vite.dev/" target="_blank">
                <img className="logo" src={viteLogo} alt="" />
                Explore Vite
              </a>
            </li>
            <li>
              <a href="https://react.dev/" target="_blank">
                <img className="button-icon" src={reactLogo} alt="" />
                Learn more
              </a>
            </li>
          </ul>
        </div>
        <div id="social">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#social-icon"></use>
          </svg>
          <h2>Connect with us</h2>
          <p>Join the Vite community</p>
          <ul>
            <li>
              <a href="https://github.com/vitejs/vite" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#github-icon"></use>
                </svg>
                GitHub
              </a>
            </li>
            <li>
              <a href="https://chat.vite.dev/" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#discord-icon"></use>
                </svg>
                Discord
              </a>
            </li>
            <li>
              <a href="https://x.com/vite_js" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#x-icon"></use>
                </svg>
                X.com
              </a>
            </li>
            <li>
              <a href="https://bsky.app/profile/vite.dev" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#bluesky-icon"></use>
                </svg>
                Bluesky
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App
