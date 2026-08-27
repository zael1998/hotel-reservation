function ReservationSummary({ reservation }) {
  return (
    <div className="reservation-summary">
      <h2>Reservation Summary</h2>

      <p>Name: {reservation.name}</p>
      <p>Email: {reservation.email}</p>
      <p>Nights: {reservation.nights}</p>
      <p>Room: {reservation.roomType}</p>
      <p>Notes: {reservation.notes}</p>
      <p>Total price: {reservation.totalPrice} €</p>
    </div>
  );
}

export default ReservationSummary;