# Guesser 2026

Proyecto en desarrollo con un frontend en React y Vite y una API en Flask.
Actualmente permite crear una sala indicando el nombre del anfitrión y mostrar su código.

## Estructura

- `backend/`: API de Flask.
- `frontend/guesser/`: aplicación de React.

## Ejecutar en desarrollo

Requisitos: Python 3, Node.js compatible con la versión de Vite del proyecto y npm.

Desde la raíz del repositorio, inicia el backend:

```sh
python3 -m venv backend/.venv
source backend/.venv/bin/activate
python -m pip install -r backend/requirements.txt
python backend/app.py
```

La API se ejecuta en `http://localhost:5000`. Las salas se guardan en memoria y se pierden al reiniciar el servidor.

En otra terminal, inicia el frontend:

```sh
cd frontend/guesser
npm ci
npm run dev
```

Abre la dirección que indique Vite en la terminal. El frontend utiliza `http://localhost:5000/api/salas` para crear salas.

## Compilar el frontend

```sh
cd frontend/guesser
npm run build
```

El resultado se genera en `frontend/guesser/dist/`.
