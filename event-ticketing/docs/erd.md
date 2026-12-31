# Event Ticket Booking System — Entity-Relationship Diagram (ERD)

> **Key design principle:** Physical venue seats (`Seat`) are reusable across multiple events. Seat availability (`AVAILABLE`, `HELD`, `BOOKED`), price, and hold expiration (`heldUntil`) live on `EventSeat` (one row per `(eventId, seatId)`).

```mermaid
erDiagram
    User ||--o{ Organization : owns
    User ||--o{ Booking : places
    Organization ||--o{ Venue : manages
    Organization ||--o{ Event : hosts
    Venue ||--o{ Section : contains
    Venue ||--o{ Event : hosts
    Section ||--o{ Seat : contains
    Event ||--o{ EventSeat : has
    Seat ||--o{ EventSeat : maps_to
    Event ||--o{ Booking : receives
    Booking ||--|{ BookingItem : includes
    EventSeat ||--o{ BookingItem : reserved_in
    Booking ||--o{ Payment : paid_by
    Booking ||--o{ Ticket : issues
    EventSeat ||--o{ Ticket : assigned_to
```
