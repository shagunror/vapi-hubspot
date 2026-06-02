const express = require("express");
const { google } = require("googleapis");

const app = express();

app.use(express.json());

const auth = new google.auth.GoogleAuth({
  keyFile: "credentials.json",
  scopes: ["https://www.googleapis.com/auth/calendar"]
});

const calendar = google.calendar({
  version: "v3",
  auth
});

const CALENDAR_ID = "315897766f8626e2b2ce435b6391cf096cb846a109020b0363ee78e56f6b0585@group.calendar.google.com";

app.post("/bookAppointment", async (req, res) => {
  try {

    const { name, date, time } = req.body;

    const startDateTime = new Date(`${date}T${time}:00`);
    const endDateTime = new Date(
      startDateTime.getTime() + 30 * 60000
    );

    const freeBusy = await calendar.freebusy.query({
      requestBody: {
        timeMin: startDateTime.toISOString(),
        timeMax: endDateTime.toISOString(),
        items: [
          { id: CALENDAR_ID }
        ]
      }
    });

    const busy =
      freeBusy.data.calendars[CALENDAR_ID].busy;

    if (busy.length > 0) {
      return res.json({
        success: false,
        message: "Slot unavailable"
      });
    }

    await calendar.events.insert({
      calendarId: CALENDAR_ID,
      requestBody: {
        summary: `Appointment - ${name}`,
        start: {
          dateTime: startDateTime.toISOString()
        },
        end: {
          dateTime: endDateTime.toISOString()
        }
      }
    });

    res.json({
      success: true,
      message: "Appointment booked"
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      success: false,
      error: err.message
    });

  }
});

app.listen(3000, () => {
  console.log("Calendar server running");
});