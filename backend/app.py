from flask import Flask, request
from flask_cors import CORS
import secrets
import random
import requests

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

salas = {}


charactersRequest = requests.get("https://thesimpsonsapi.com/api/characters")
charactersJson = charactersRequest.json()['results']
characters = list(map(lambda x: { "name": x["name"], "image": "https://cdn.thesimpsonsapi.com/500"+x["portrait_path"] }, charactersJson))

print("personajes son", characters)

@app.route("/api/salas", methods=["POST"])
def create_salas():
    data = request.get_json()
    anfitrion = data.get("anfitrion")
    codigo = secrets.token_hex(2) # 4DQ2
    salas[codigo] = {
        "codigo": codigo,
        "anfitrion": anfitrion,
        "ronda": 1,
        "jugadores": [{"name": anfitrion, "personaje": random.choice(characters) }]
    }
    return salas[codigo], 201


@app.route("/api/salas/<codigo>/jugadores", methods=["POST"])
def join_sala(codigo):
    sala = salas.get(codigo)
    if not sala:
        return {"message": "Sala no encontrada"}, 404
    data = request.get_json()
    salas[codigo]["jugadores"].append({"name":data.get("name"), "personaje": random.choice(characters)})
    return salas[codigo], 200

@app.route("/api/salas/<codigo>", methods=["GET"])
def get_sala(codigo):
    sala = salas.get(codigo)
    if not sala:
        return {"message": "Sala no encontrada"}, 404
    return sala, 200

@app.route("/api/next-round/<codigo>", methods=["POST"])
def next_round(codigo):
    sala = salas.get(codigo)
    if not sala:
        return {"message": "Sala no encontrada"}, 404
    salas[codigo]["ronda"] += 1
    print("salas codigo jugadores", salas[codigo]["jugadores"])
    salas[codigo]["jugadores"] = list(map(lambda x: { "name": x["name"], "personaje": random.choice(characters) }, salas[codigo]["jugadores"]))
    return sala, 200

if __name__ == "__main__":
    app.run(debug=True)