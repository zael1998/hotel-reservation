import { useState, useEffect } from "react";
import { validateEmail } from "./utils";
import ReservationSummary from "./ReservationSummary";

function Form() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [nights, setNights] = useState("");
  const [roomType, setRoomType] = useState("");
  const [notes, setNotes] = useState("");

  const [emailTouched, setEmailTouched] = useState(false);
  const [nightsTouched, setNightsTouched] = useState(false);

  const [reservation, setReservation] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const API_URL =
    "https://legendary-capybara-v6v9459jjvw7364wg-8000.app.github.dev";

  const roomPrices = {
    individual: 50,
    double: 80,
    suite: 120,
  };

  function getIsFormValid() {
    return (
      name.trim().length > 0 &&
      validateEmail(email) &&
      Number(nights) >= 1 &&
      roomType !== ""
    );
  }

  function getTotalPrice() {
    if (!roomType || !nights) {
      return 0;
    }

    return roomPrices[roomType] * Number(nights);
  }

  function clearForm() {
    setName("");
    setEmail("");
    setNights("");
    setRoomType("");
    setNotes("");
    setEmailTouched(false);
    setNightsTouched(false);
    setReservation(null);
    setEditingId(null);
  }

  async function loadReservations() {
    const response = await fetch(`${API_URL}/reservations`);

    const data = await response.json();

    setReservations(data);
  }

  useEffect(() => {
    loadReservations();
  }, []);

  async function deleteReservation(id) {
    await fetch(`${API_URL}/reservations/${id}`, {
      method: "DELETE",
    });

    await loadReservations();
  }

  async function patchReservation(id, updatedReservation) {
    await fetch(`${API_URL}/reservations/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updatedReservation),
    });

    await loadReservations();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const newReservation = {
      name,
      email,
      nights: Number(nights),
      roomType,
    };

    if (editingId !== null) {
      await patchReservation(editingId, newReservation);

      setEditingId(null);
    } else {
      const response = await fetch(`${API_URL}/reservations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newReservation),
      });

      const data = await response.json();

      console.log(data);

      await loadReservations();
    }

    setReservation({
      ...newReservation,
      notes,
      totalPrice: getTotalPrice(),
    });
  }

  return (
    <>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Name</label>

          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>

        <div>
          <label>Email</label>

          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            onBlur={() => setEmailTouched(true)}
          />

          {emailTouched && !validateEmail(email) && (
            <p>Please enter a valid email</p>
          )}
        </div>

        <div>
          <label>Nights</label>

          <input
            type="number"
            value={nights}
            onChange={(event) => setNights(event.target.value)}
            onBlur={() => setNightsTouched(true)}
          />

          {nightsTouched && Number(nights) < 1 && (
            <p>Please enter at least one night</p>
          )}
        </div>

        <div>
          <label>Room type</label>

          <select
            value={roomType}
            onChange={(event) => setRoomType(event.target.value)}
          >
            <option value="">Select a room</option>
            <option value="individual">Individual</option>
            <option value="double">Double</option>
            <option value="suite">Suite</option>
          </select>
        </div>

        <div>
          <label>Notes</label>

          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </div>

        <button type="submit" disabled={!getIsFormValid()}>
          {editingId !== null ? "Update" : "Submit"}
        </button>

        <button type="button" onClick={clearForm}>
          Clear
        </button>
      </form>

      {reservation && (
        <ReservationSummary reservation={reservation} />
      )}

      <div className="reservations-list">
        <h2>Reservations</h2>

        {reservations.map((reservation) => (
          <div
            className="reservation-card"
            key={reservation.id}
          >
            <p>Name: {reservation.name}</p>
            <p>Email: {reservation.email}</p>
            <p>Nights: {reservation.nights}</p>
            <p>Room Type: {reservation.roomType}</p>

            <button
              type="button"
              onClick={() => deleteReservation(reservation.id)}
            >
              Delete
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingId(reservation.id);
                setName(reservation.name);
                setEmail(reservation.email);
                setNights(reservation.nights);
                setRoomType(reservation.roomType);
              }}
            >
              Edit
            </button>
          </div>
        ))}
      </div>
    </>
  );
}

export default Form;