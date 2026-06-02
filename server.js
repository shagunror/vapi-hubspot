const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Replace with a NEW HubSpot token
const HUBSPOT_TOKEN = process.env.HUBSPOT_TOKEN;

app.post("/createLead", async (req, res) => {
try {
const { name, phone, requirement } = req.body;

```
const response = await axios.post(
  "https://api.hubapi.com/crm/v3/objects/contacts",
  {
    properties: {
      firstname: name || "",
      phone: phone || "",
      notes_last_contacted: requirement || ""
    }
  },
  {
    headers: {
      Authorization: "Bearer " + HUBSPOT_TOKEN,
      "Content-Type": "application/json"
    }
  }
);

res.json({
  success: true,
  contactId: response.data.id
});
```

} catch (error) {
console.error(error.response?.data || error.message);

```
res.status(500).json({
  success: false,
  error: error.response?.data || error.message
});
```

}
});

app.get("/", (req, res) => {
res.send("HubSpot Lead Server Running");
});

app.listen(3000, () => {
console.log("Server running on port 3000");
});
