import { useEffect, useState } from 'react';
import { createGlobalStyle, ThemeProvider } from 'styled-components';
import { Button, Checkbox, TextInput, Window, WindowContent, WindowHeader, styleReset } from 'react95';
import { ProgressBar } from 'react95';
import { io } from 'socket.io-client';

import original from 'react95/dist/themes/original';
import ms_sans_serif from 'react95/dist/fonts/ms_sans_serif.woff2';
import ms_sans_serif_bold from 'react95/dist/fonts/ms_sans_serif_bold.woff2';

const socket = io('http://localhost:5000', {
  autoConnect: true,
  transports: ['websocket']
})


const GlobalStyles = createGlobalStyle`
  ${styleReset}

  @font-face {
    font-family: 'ms_sans_serif';
    src: url('${ms_sans_serif}') format('woff2');
    font-weight: 400;
    font-style: normal;
  }

  @font-face {
    font-family: 'ms_sans_serif';
    src: url('${ms_sans_serif_bold}') format('woff2');
    font-weight: bold;
    font-style: normal;
  }

  body {
    font-family: 'ms_sans_serif';
    background: rgb(198, 198, 198);
    margin: 0;
  }

  #root {
    width: 100%;
    max-width: none;
    min-height: 100vh;
    border: none;
    padding: 20px;
    box-sizing: border-box;
  }

`;

function App() {

  const sesionStorage = localStorage.getItem("sesion");
  const sesion = sesionStorage ? JSON.parse(sesionStorage) : null;

  const [name, setName] = useState(sesion?.name ?? null);
  const [sala, setSala] = useState(null)
  const [currentEmojis, setCurrentEmojis] = useState([])
  const [characters, setCharacters] = useState(null)
  const [salaCodigo, setSalaCodigo] = useState(sesion?.sala ?? window.location.href.split("/")[window.location.href.split("/").length - 1] ?? '')
  const [percent, setPercent] = useState(100)
  const [useSimpsons, setUseSimpsons] = useState(false)
  const [useRick, setUseRick] = useState(false)

  // useEffect(() => {
  //   if (!sala) return;

  //   const timer = setTimeout(async () => {
  //     const response = await fetch('http://localhost:5000/api/salas/' + sala.codigo)
  //     const responseBody = await response.json()
  //     setSala(responseBody)
  //     setCharacters(responseBody.jugadores)
  //     console.log("el limite de tiempo es", new Date(responseBody.time_limit) - new Date());
  //     setPercent(((new Date(responseBody.time_limit) - new Date())/1000 / 60) * 100)
  //   }, 1000);

  //   return () => clearTimeout(timer);
  // }, [sala])

  socket.on("sala:estado", (estado) => { 
    setSala(estado)
    setCharacters(estado.jugadores)
  })

  useEffect(() => {
    const timer = setInterval(() => {
    setPercent(_p => (Math.max(0, (_p - 100/60))))}, 1000)
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const sesion = JSON.parse(localStorage.getItem("sesion"));
    if (sesion) {
      joinSala();
    } 
  }, []);

  useEffect(() => {
    if (sala) { 
      localStorage.setItem("sesion", JSON.stringify({ name, sala: sala.codigo }))
    }
  }, [sala, name]);


  async function askVote() {
    socket.emit("acierto:pedir")
  }

  async function submitVote() {
    socket.emit("acierto:aprobar")
  }

  async function cederAnfitrion() {
    socket.emit("sala:cederAnfitrion")
  }

  async function createSala() {
    const response = await fetch('http://localhost:5000/api/salas', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ anfitrion: name, characters: { simpsons: useSimpsons, rick: useRick } })
    })

    const responseBody = await response.json()
    console.log(responseBody)
    setSala(responseBody)
    setCharacters(responseBody.jugadores)
    console.log(responseBody.jugadores)
    const a = socket.emit("sala:entrar", { codigo: responseBody.codigo, name })
    console.log(a);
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
    socket.emit("sala:entrar", { codigo: salaCodigo, name })
    console.log("AAAAA",)
  }

  async function sendPavo() {
    socket.emit("sala:pressEmoji", { emoji: "🦃", name, codigo: sala.codigo })
    setTimeout(() => setTimeout(() => setCurrentEmojis([]), 3000))
  }

  async function newRound() {
    console.log("salaCodigo es", sala.codigo);
    await fetch(`http://localhost:5000/api/next-round/${sala.codigo}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name })
    })
  }

  socket.on("sala:emoji", ({ emoji, name }) => { 
    setCurrentEmojis([...currentEmojis, {emoji, name}])}

  )

  if (sala) {
    const jugadorEnVotacion = sala.jugadores.filter(x => x.pidiendo == true)[0];
    return (
      <div>
        <p>Hola <b>{name}</b>  Estás en la sala {sala.codigo}</p>
        <p>RONDA {sala.ronda}</p>
        <Button onClick={() => navigator.clipboard.writeText("http://localhost:5173/"+sala.codigo)}>Copiar enlace</Button>
        <p>PUNTAJES: {sala.jugadores.map(j => <p>{j.name} - {j.puntaje}</p>)}</p>

      <button onClick={sendPavo}>🦃</button>
        <ProgressBar value={percent} />

        {currentEmojis.map((e) => <div>{e.emoji} - {e.name}</div>)}

        <p>con los jugadores {sala.jugadores.map((x) => `${x.name}, `)}</p>

        {!!(sala.anfitrion == name) && (
          <>
            <Button onClick={newRound}>Nueva ronda</Button>
            <Button onClick={cederAnfitrion}>Ceder anfitrión</Button>
          </>
        )}

{!(sala.jugadores.filter(x => x.name == name)[0].ya_pidio) && <div style={{ margin: 32 }}>
        <Button onClick={askVote}>Creo que le achunté</Button>
</div>}

{!!(sala.jugadores.filter(x => x.pidiendo == true).length) && <div>
  <p>Votación de {jugadorEnVotacion.name}</p>
   {!!(jugadorEnVotacion.name != name) && <Button onClick={submitVote}>Sí, le achuntó</Button> }
</div>

}

        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
          {characters.filter(jugador => jugador.name != name).map(char =>
            <Window key={char.name} style={{ width: 220 }}>
              <WindowHeader>{char.name}</WindowHeader>
              <WindowContent>
                <img
                  src={char.personaje.image}
                  style={{ width: '100%', height: 200, objectFit: 'contain' }}
                />
                <p>{char.personaje.name}</p>
              </WindowContent>
            </Window>
          )}
        </div>
      </div>
    )
  }

  return (
    <>
      <TextInput
        placeholder="Tu nombre"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

          <Checkbox
            checked={!!useSimpsons}
            onChange={() => setUseSimpsons(!useSimpsons)}
            value='simpsons'
            label='Simpsons'
            name='simpsons'
          />

          <Checkbox
            checked={!!useRick}
            onChange={() => setUseRick(!useRick)}
            value='rick'
            label='Rick and Morty'
            name='rick'
          />

      <Button onClick={createSala}>Create Sala</Button>


      <TextInput
        placeholder="Sala a la que quieres unirte"
        maxLength={4}
        value={salaCodigo}
        onChange={(e) => setSalaCodigo(e.target.value)}
      />

      <Button onClick={joinSala}>Unirse a sala</Button>
    </>
  )
}

export default function App95() {
  return (
    <ThemeProvider theme={original}>
      <GlobalStyles />
      <App />

      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        background: '#c0c0c0',
        borderTop: '2px solid white',
        padding: 4,
        display: 'flex',
        gap: 4
      }}>
        <Button><b>🪟 Inicio</b></Button>
        <Button active>🎮 Guesser 95</Button>
      </div>
    </ThemeProvider>
  )
}