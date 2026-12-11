import { useState } from "react";
import "./App.css";

const doctors = [
  {
    id: 1,
    name: "Dr. Ananya Sharma",
    specialization: "Cardiologist",
    experience: "8 years",
    fee: "₹500"
  },
  {
    id: 2,
    name: "Dr. Rahul Kumar",
    specialization: "Dermatologist",
    experience: "6 years",
    fee: "₹400"
  },
  {
    id: 3,
    name: "Dr. Priya Rao",
    specialization: "Pediatrician",
    experience: "10 years",
    fee: "₹600"
  },
  {
    id: 4,
    name: "Dr. Arjun Patel",
    specialization: "General Physician",
    experience: "7 years",
    fee: "₹300"
  }
];

function App() {
  const [page, setPage] = useState("home");
  const [isLogin, setIsLogin] = useState(true);

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: ""
  });

  const [appointment, setAppointment] = useState({
    doctor: "",
    date: "",
    time: "",
    reason: ""
  });

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);

  // Login and Registration
  const handleAuth = async (e) => {
    e.preventDefault();

    const endpoint = isLogin ? "login" : "register";

    try {
      const response = await fetch(
        `http://localhost:5000/api/auth/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Authentication failed");
        return;
      }

      if (isLogin) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        setUser(data.user);
        setPage("home");
        alert("Welcome to DocApp, " + data.user.name);
      } else {
        alert("Registration successful! Please login.");

        setIsLogin(true);
        setForm({
          name: "",
          email: "",
          phone: "",
          password: ""
        });
      }
    } catch (error) {
      console.error(error);
      alert("Cannot connect to backend. Check your server.");
    }
  };

  // Book Appointment
  const handleBooking = async (e) => {
    e.preventDefault();

    if (!user || user.role !== "patient") {
      alert("Please login with a patient account.");
      setPage("auth");
      setIsLogin(true);
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/appointments/book",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`
          },
          body: JSON.stringify({
            patientName: user.name,
            email: user.email,
            doctorName: appointment.doctor,
            date: appointment.date,
            time: appointment.time,
            reason: appointment.reason
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Appointment booking failed");
        return;
      }

      alert("Appointment booked successfully!");

      setAppointment({
        doctor: "",
        date: "",
        time: "",
        reason: ""
      });

      setPage("appointments");
      loadAppointments();
    } catch (error) {
      console.error(error);
      alert("Cannot connect to appointment API.");
    }
  };

  // Get Patient Appointments
  const loadAppointments = async () => {
    if (!user) return;

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/appointments"
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to load appointments");
        return;
      }

      const patientAppointments = data.filter(
        (item) => item.patientName === user.name
      );

      setAppointments(patientAppointments);
    } catch (error) {
      console.error(error);
      alert("Unable to fetch appointments.");
    } finally {
      setLoading(false);
    }
  };

  // Open My Appointments
  const openMyAppointments = () => {
    if (!user) {
      alert("Please login first.");
      setPage("auth");
      setIsLogin(true);
      return;
    }

    setPage("appointments");
    loadAppointments();
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setAppointments([]);
    setPage("home");

    alert("Logged out successfully.");
  };

  // Select Doctor
  const selectDoctor = (doctor) => {
    if (!user) {
      alert("Please login before booking.");
      setPage("auth");
      setIsLogin(true);
      return;
    }

    if (user.role !== "patient") {
      alert("Only patients can book appointments.");
      return;
    }

    setAppointment({
      doctor: doctor.name,
      date: "",
      time: "",
      reason: ""
    });

    setPage("booking");
  };

  return (
    <div className="app">

      {/* Navigation */}
      <nav className="navbar">
        <h2 className="logo" onClick={() => setPage("home")}>
          DocApp
        </h2>

        <div className="nav-links">
          <button onClick={() => setPage("home")}>
            Home
          </button>

          <button onClick={() => setPage("doctors")}>
            Doctors
          </button>

          {user && (
            <button onClick={openMyAppointments}>
              My Appointments
            </button>
          )}

          {user ? (
            <button className="login-btn" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <button
              className="login-btn"
              onClick={() => {
                setPage("auth");
                setIsLogin(true);
              }}
            >
              Login
            </button>
          )}
        </div>
      </nav>

      {/* Home Page */}
      {page === "home" && (
        <section className="hero">
          <div className="hero-content">
            <h1>
              Your Health, <span>Our Priority</span>
            </h1>

            <p>
              Book appointments with trusted doctors.
              Simple, convenient and reliable healthcare.
            </p>

            <button
              className="primary-btn"
              onClick={() => setPage("doctors")}
            >
              Explore Doctors
            </button>
          </div>

          <div className="hero-image">
            🩺
          </div>

          <div className="features">
            <div>👨‍⚕️ Trusted Doctors</div>
            <div>📅 Easy Booking</div>
            <div>❤️ Better Healthcare</div>
          </div>
        </section>
      )}

      {/* Login and Registration */}
      {page === "auth" && (
        <section className="auth-section">
          <form className="auth-card" onSubmit={handleAuth}>
            <h2>
              {isLogin ? "Patient Login" : "Create Patient Account"}
            </h2>

            {!isLogin && (
              <>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  required
                />

                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={form.phone}
                  onChange={(e) =>
                    setForm({ ...form, phone: e.target.value })
                  }
                  required
                />
              </>
            )}

            <input
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
              required
            />

            <button className="primary-btn" type="submit">
              {isLogin ? "Login" : "Register"}
            </button>

            <p>
              {isLogin
                ? "Don't have an account?"
                : "Already have an account?"}

              <span
                className="switch-link"
                onClick={() => setIsLogin(!isLogin)}
              >
                {isLogin ? " Register" : " Login"}
              </span>
            </p>
          </form>
        </section>
      )}

      {/* Doctor Details */}
      {page === "doctors" && (
        <section className="content-section">
          <h1>Our Doctors</h1>
          <p className="section-subtitle">
            Choose a doctor for your consultation.
          </p>

          <div className="doctor-grid">
            {doctors.map((doctor) => (
              <div className="doctor-card" key={doctor.id}>
                <div className="doctor-icon">👨‍⚕️</div>

                <h3>{doctor.name}</h3>
                <p>{doctor.specialization}</p>
                <p>Experience: {doctor.experience}</p>
                <p>Consultation Fee: {doctor.fee}</p>

                <button
                  className="primary-btn"
                  onClick={() => selectDoctor(doctor)}
                >
                  Book Appointment
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Appointment Booking */}
      {page === "booking" && (
        <section className="auth-section">
          <form className="auth-card" onSubmit={handleBooking}>
            <h2>Book Your Appointment</h2>

            <label>Patient Name</label>
            <input
              type="text"
              value={user?.name || ""}
              disabled
            />

            <label>Select Doctor</label>
            <select
              value={appointment.doctor}
              onChange={(e) =>
                setAppointment({
                  ...appointment,
                  doctor: e.target.value
                })
              }
              required
            >
              <option value="">Choose Doctor</option>

              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.name}>
                  {doctor.name} - {doctor.specialization}
                </option>
              ))}
            </select>

            <label>Appointment Date</label>
            <input
              type="date"
              min={new Date().toISOString().split("T")[0]}
              value={appointment.date}
              onChange={(e) =>
                setAppointment({
                  ...appointment,
                  date: e.target.value
                })
              }
              required
            />

            <label>Appointment Time</label>
            <input
              type="time"
              value={appointment.time}
              onChange={(e) =>
                setAppointment({
                  ...appointment,
                  time: e.target.value
                })
              }
              required
            />

            <label>Reason for Appointment</label>
            <textarea
              placeholder="Describe your health concern"
              value={appointment.reason}
              onChange={(e) =>
                setAppointment({
                  ...appointment,
                  reason: e.target.value
                })
              }
            />

            <button className="primary-btn" type="submit">
              Confirm Appointment
            </button>
          </form>
        </section>
      )}

      {/* My Appointments */}
      {page === "appointments" && (
        <section className="content-section">
          <h1>My Appointments</h1>

          <button
            className="refresh-btn"
            onClick={loadAppointments}
          >
            Refresh Appointments
          </button>

          {loading ? (
            <p>Loading appointments...</p>
          ) : appointments.length === 0 ? (
            <div className="empty-state">
              <h3>No Appointments Yet</h3>
              <p>Your booked appointments will appear here.</p>

              <button
                className="primary-btn"
                onClick={() => setPage("doctors")}
              >
                Book an Appointment
              </button>
            </div>
          ) : (
            <div className="appointment-list">
              {appointments.map((item) => (
                <div
                  className="appointment-card"
                  key={item._id}
                >
                  <h3>{item.doctorName}</h3>
                  <p><strong>Date:</strong> {item.date}</p>
                  <p><strong>Time:</strong> {item.time}</p>
                  <p><strong>Reason:</strong> {item.reason || "Not provided"}</p>
                  <p>
                    <strong>Status:</strong> {item.status}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Footer */}
      <footer>
        <p>© 2026 DocApp. Your Health, Our Priority.</p>
      </footer>

    </div>
  );
}

export default App;

