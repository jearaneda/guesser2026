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
        "anfitrion": anfitrion
    }
    print(salas)
    return codigo, 201

if __name__ == "__main__":
    app.run(debug=True)