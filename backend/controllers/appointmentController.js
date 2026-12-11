const Appointment = require("../models/Appointment");

// Book appointment
exports.bookAppointment = async (req, res) => {
    try {
        const {
            patientName,
            doctorName,
            date,
            time,
            reason
        } = req.body;

        if (!patientName || !doctorName || !date || !time) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        const appointment = new Appointment({
            patientName,
            doctorName,
            date,
            time,
            reason
        });

        await appointment.save();

        res.status(201).json({
            message: "Appointment booked successfully",
            appointment
        });

    } catch (error) {
        console.error("Appointment error:", error);

        res.status(500).json({
            message: "Appointment booking failed"
        });
    }
};

// Get appointments
exports.getAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find();

        res.status(200).json(appointments);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch appointments"
        });
    }
};