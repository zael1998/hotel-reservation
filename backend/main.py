from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import sqlite3


app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://legendary-capybara-v6v9459jjvw7364wg-5173.app.github.dev"
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)


class Reservation(BaseModel):
    name: str
    email: str
    nights: int
    roomType: str


class ReservationUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    nights: Optional[int] = None
    roomType: Optional[str] = None


def connect_db():
    conexion = sqlite3.connect("hotel.db")
    conexion.row_factory = sqlite3.Row
    return conexion


def create_table():
    with connect_db() as conexion:
        cursor = conexion.cursor()

        cursor.execute("""
        CREATE TABLE IF NOT EXISTS reservations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            nights INTEGER NOT NULL,
            roomType TEXT NOT NULL
        )
        """)


create_table()


@app.get("/")
def home():
    return {"message": "FastAPI funciona"}


@app.post("/reservations")
def create_reservation(reservation: Reservation):
    with connect_db() as conexion:
        cursor = conexion.cursor()

        cursor.execute("""
        INSERT INTO reservations(name, email, nights, roomType)
        VALUES (?, ?, ?, ?)
        """, (
            reservation.name,
            reservation.email,
            reservation.nights,
            reservation.roomType
        ))

    return {
        "message": "Reservation created successfully"
    }


@app.get("/reservations")
def obtener_reservas():
    with connect_db() as conexion:
        cursor = conexion.cursor()

        cursor.execute("SELECT * FROM reservations")

        reservations = cursor.fetchall()

    return [
        dict(reservation)
        for reservation in reservations
    ]


@app.get("/reservations/{id}")
def obtener_reserva(id: int):
    with connect_db() as conexion:
        cursor = conexion.cursor()

        cursor.execute(
            "SELECT * FROM reservations WHERE id = ?",
            (id,)
        )

        reservation = cursor.fetchone()

    if reservation is None:
        raise HTTPException(
            status_code=404,
            detail="Reservation not found"
        )

    return dict(reservation)


@app.delete("/reservations/{id}")
def eliminar_reserva(id: int):
    with connect_db() as conexion:
        cursor = conexion.cursor()

        cursor.execute(
            "DELETE FROM reservations WHERE id = ?",
            (id,)
        )

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Reservation not found"
            )

    return {
        "message": "Reservation deleted successfully"
    }


@app.patch("/reservations/{id}")
def actualizar_reserva(id: int, changes: ReservationUpdate):
    with connect_db() as conexion:
        cursor = conexion.cursor()

        cursor.execute(
            "SELECT * FROM reservations WHERE id = ?",
            (id,)
        )

        reservation = cursor.fetchone()

        if reservation is None:
            raise HTTPException(
                status_code=404,
                detail="Reservation not found"
            )

        if changes.name is not None:
            cursor.execute(
                "UPDATE reservations SET name = ? WHERE id = ?",
                (changes.name, id)
            )

        if changes.email is not None:
            cursor.execute(
                "UPDATE reservations SET email = ? WHERE id = ?",
                (changes.email, id)
            )

        if changes.nights is not None:
            cursor.execute(
                "UPDATE reservations SET nights = ? WHERE id = ?",
                (changes.nights, id)
            )

        if changes.roomType is not None:
            cursor.execute(
                "UPDATE reservations SET roomType = ? WHERE id = ?",
                (changes.roomType, id)
            )

    return {
        "message": "Reservation updated successfully"
    }