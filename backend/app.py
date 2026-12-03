from flask import Flask, request
from flask_cors import CORS
import secrets
app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

salas = {}

@app.route("/api/salas", methods=["POST"])
def create_salas():
    data = request.get_json()
    anfitrion = data.get("anfitrion")
    codigo = secrets.token_hex(2) # 4DQ2
    salas[codigo] = {
        "codigo": codigo,
        "anfitrion": anfitrion,
        "jugadores": [anfitrion]
    }
    return salas[codigo], 201



@app.route("/api/salas/<codigo>/jugadores", methods=["POST"])
def join_sala(codigo):
    sala = salas.get(codigo)
    if not sala:
        return {"message": "Sala no encontrada"}, 404
    data = request.get_json()
    salas[codigo]["jugadores"].append(data.get("name"))
    return salas[codigo], 200

@app.route("/api/salas/<codigo>", methods=["GET"])
def get_sala(codigo):
    sala = salas.get(codigo)
    if not sala:
        return {"message": "Sala no encontrada"}, 404
    return sala, 200


if __name__ == "__main__":
    app.run(debug=True)