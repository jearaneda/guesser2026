from flask import Flask, request
from flask_cors import CORS
import secrets
import random
import requests
from datetime import datetime, timedelta, timezone

from flask_socketio import ( SocketIO, join_room )

app = Flask(__name__, static_folder="dist", static_url_path="/")
CORS(app, resources={r"/api/*": {"origins": "*"}})

salas = {}

socketio = SocketIO(
    app, cors_allowed_origins="*",
    async_mode="threading"
)


conexiones = {}

simpsonsCharactersRequest = requests.get("https://thesimpsonsapi.com/api/characters")
charactersJson = simpsonsCharactersRequest.json()['results']
simpsonsCharacters = list(map(lambda x: { "name": x["name"], "image": "https://cdn.thesimpsonsapi.com/500"+x["portrait_path"] }, charactersJson))

rickCharactersRequest = requests.get("https://rickandmortyapi.com/api/character")
rickCharactersJson = rickCharactersRequest.json()['results']
rickCharacters = list(map(lambda x: { "name": x["name"], "image": x["image"] }, rickCharactersJson))


personajes = [simpsonsCharacters, rickCharacters]

print(rickCharacters)
print(simpsonsCharacters)

def avanzar_ronda(codigo):
    salas[codigo]["ronda"] += 1
    salas[codigo]["time_limit"] = datetime.now(timezone.utc) + timedelta(minutes=1)
    salas[codigo]["jugadores"] = list(map(lambda x: { **x, "personaje": random.choice(salas[codigo]["personajes"]), "ya_pidio": False }, salas[codigo]["jugadores"]))



@app.get("/")
@app.get("/<codigo>")
def inicio(codigo=None):
    return app.send_static_file("index.html")

@app.route("/api/salas", methods=["POST"])
def create_salas():
    data = request.get_json()
    anfitrion = data.get("anfitrion")
    codigo = secrets.token_hex(2) # 4DQ2
    elegibles = []
    if data.get("characters")["simpsons"] == True:
        elegibles.extend(simpsonsCharacters)
    
    if data.get("characters")["rick"] == True:
        elegibles.extend(rickCharacters)
    
    print("personaje al crear sala es", random.choice(elegibles))
    salas[codigo] = {
        "time_limit": datetime.now(timezone.utc) + timedelta(minutes=1),
        "codigo": codigo,
        "anfitrion": anfitrion,
        "ronda": 1,
        "personajes": elegibles,
        "jugadores": [{"name": anfitrion, "personaje": random.choice(elegibles), "puntaje": 0, "pidiendo": False, "ya_pidio": False, "votos": [] }]
    }
    return salas[codigo], 201


@app.route("/api/salas/<codigo>/jugadores", methods=["POST"])
def join_sala(codigo):
    sala = salas.get(codigo)
    if not sala:
        return {"message": "Sala no encontrada"}, 404
    data = request.get_json()
    for jugador in salas[codigo]["jugadores"]:
        if jugador["name"] == data.get("name"):
            return salas[codigo], 200
    salas[codigo]["jugadores"].append({"name":data.get("name"), "personaje": random.choice(sala["personajes"]), "puntaje": 0, "pidiendo": False, "ya_pidio": False, "votos": [] })
    return salas[codigo], 200

@app.route("/api/salas/<codigo>", methods=["GET"])
def get_sala(codigo):
    sala = salas.get(codigo)
    if not sala:
        return {"message": "Sala no encontrada"}, 404
    if datetime.now(timezone.utc) > sala["time_limit"]:
        avanzar_ronda(codigo)
    return sala, 200

@app.route("/api/next-round/<codigo>", methods=["POST"])
def next_round(codigo):
    sala = salas.get(codigo)
    if not sala:
        return {"message": "Sala no encontrada"}, 404
    avanzar_ronda(codigo)
    publicar_sala(codigo)
    return sala, 200

@socketio.on("sala:entrar")
def entrar_sala(data):
    codigo, name = data.get("codigo"), data.get("name")
    sala = salas.get(codigo)
    conexiones[request.sid] = { "codigo": codigo, "name": name }
    join_room(codigo)
    publicar_sala(codigo)
    return { "ok": True }

def publicar_sala(codigo):
    sala = salas.get(codigo)
    estado = {
        **sala,
        "time_limit": sala["time_limit"].isoformat()
    }
    socketio.emit("sala:estado", estado, to=codigo)

@socketio.on("sala:pressEmoji")
def send_emoji(data):
    emoji, name, codigo = data.get("emoji"), data.get("name"), data.get("codigo")
    print("emitire", emoji, name, codigo)
    socketio.emit("sala:emoji", {"emoji": emoji, "name": name}, to=codigo)

@socketio.on("sala:cederAnfitrion")
def ceder_anfitrion():
    conexion = conexiones[request.sid]
    sala = salas[conexion["codigo"]]
    for jugador in sala["jugadores"]:
        if jugador["name"] != conexion["name"]:
            sala["anfitrion"] = jugador["name"]
            publicar_sala(conexion["codigo"])
            return 

@socketio.on("acierto:pedir")
def pedir_acierto():
    conexion = conexiones[request.sid]
    sala = salas[conexion["codigo"]]
    for jugador in sala["jugadores"]:
        if jugador["name"] == conexion["name"]:
            if jugador["ya_pidio"] == True:
                return
            jugador["pidiendo"] = True
            jugador["ya_pidio"] = True
            jugador["votos"] = []
            publicar_sala(conexion["codigo"])

@socketio.on("acierto:aprobar")
def aprobar_acierto():
    conexion = conexiones[request.sid]
    sala = salas[conexion["codigo"]]
    for jugador in sala["jugadores"]:
        if jugador["pidiendo"] == True:
            jugador["votos"].append(conexion["name"])
            if len(jugador["votos"]) >= (len(sala["jugadores"]) // 2):
                jugador["puntaje"] += 1
                jugador["pidiendo"] = False
            next_round(conexion["codigo"])
            publicar_sala(conexion["codigo"])


if __name__ == "__main__":
    app.run(debug=True)