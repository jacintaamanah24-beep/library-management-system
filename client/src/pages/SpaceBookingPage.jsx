
import { useState } from 'react';

function SpaceBookingPage() {
  const [space, setSpace] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    setMessage('');
    setMessageType('');

    if (endTime <= startTime) {
      setMessage('End time must be later than start time.');
      setMessageType('error');
      return;
    }

    setMessage(
      `Booking request submitted for ${space} on ${date}, from ${startTime} to ${endTime}.`
    );
    setMessageType('success');

    setSpace('');
    setDate('');
    setStartTime('');
    setEndTime('');
  };

  const clearMessage = () => {
    setMessage('');
    setMessageType('');
  };

  return (
    <div className="booking-container">
      <h1>Book a Study Space</h1>
      <p>Select your preferred study space and booking time.</p>

      <form onSubmit={handleSubmit}>
        <label>Study Space</label>
        <select
          value={space}
          onChange={(e) => {
            setSpace(e.target.value);
            clearMessage();
          }}
          required
        >
          <option value="">Select a study space</option>
          <option value="Silent Study Room">Silent Study Room</option>
          <option value="Group Study Room">Group Study Room</option>
          <option value="Computer Lab">Computer Lab</option>
          <option value="Reading Hall">Reading Hall</option>
        </select>

        <label>Booking Date</label>
        <input
          type="date"
          value={date}
          min={new Date().toLocaleDateString('en-CA')}
          onChange={(e) => {
            setDate(e.target.value);
            clearMessage();
          }}
          required
        />

        <label>Start Time</label>
        <input
          type="time"
          value={startTime}
          onChange={(e) => {
            setStartTime(e.target.value);
            clearMessage();
          }}
          required
        />

        <label>End Time</label>
        <input
          type="time"
          value={endTime}
          onChange={(e) => {
            setEndTime(e.target.value);
            clearMessage();
          }}
          required
        />

        <button type="submit">Submit Booking</button>
      </form>

      {message && (
        <p className={messageType === 'error' ? 'error-message' : 'success-message'}>
          {message}
        </p>
      )}
    </div>
  );
}

export default SpaceBookingPage;
